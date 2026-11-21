/**
 * 배포 실행기 시험 세계 (ADR-0043 6절 「시험 진입점」). 인수 시험이 모두 이 파일로 `runRelease` 의
 * 바깥 세계(wrangler·브라우저·시계)를 메모리 대역으로 바꾼다. 네트워크·wrangler·Cloudflare 를 쓰지 않는다.
 *
 * 시계는 포트를 부를 때마다 1초, `sleep(ms)` 을 부를 때마다 `ms` 만큼 앞으로 간다. 그래서 단계 시각이 늘 커진다.
 */

import type { Clock } from "../server/time.ts";
import type { ReleaseDeps, ReleaseInput } from "../scripts/release/run.ts";
import type {
  DeploymentInfo,
  ReleaseConfig,
  ReleaseStage,
  ReleaseTarget,
} from "../scripts/release/types.ts";
import { createFakeSmokeDriver, createFakeWatchProbe } from "./release-fakes.ts";

export interface ReleaseWorldOptions {
  /** 배포 전 운영 활성 배포의 커밋. 기본 `before`. */
  activeCommit?: string;
  /** 운영 D1 에 아직 적용하지 않은 이관. 기본 `[]`. */
  pending?: readonly string[];
  /** `recordRewindPoint` 가 throw 한다. */
  failRewindPoint?: boolean;
  /** 운영 D1 에서 이 이관이 적용에 실패한다. */
  failMigration?: string | null;
  /** 미리보기 관측값. 기본 200·200·200·true. */
  smoke?: Partial<{
    home: number | null;
    result: number | null;
    checkout: number | null;
    purchaseButtonVisible: boolean;
  }>;
  /** 운영 반영 뒤 감시 요청의 응답. `round` 는 그 경로 요청의 0부터 센 번호다. 기본 늘 200. */
  prodStatus?: (path: string, round: number) => number | null;
  /** 기본은 `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID` 가 든 환경이다. */
  env?: Record<string, string | undefined>;
  /** 기본 false. */
  whoami?: boolean;
  /** 기본 null. */
  configAccountId?: string | null;
}

export interface FakeReleaseTarget extends ReleaseTarget {
  calls(): ReadonlyArray<{ method: keyof ReleaseTarget; stage: ReleaseStage | null; at: string }>;
  previewDeploys(): number;
  /** 운영 D1 되감기 횟수. `ReleaseTarget` 에 되감기가 없어 늘 0 이다. */
  rewinds(): number;
}

export interface ReleaseTestWorld {
  target: FakeReleaseTarget;
  clock: Clock;
  deps: ReleaseDeps;
  input(overrides?: Partial<ReleaseInput>): ReleaseInput;
}

const START_MS = Date.UTC(2026, 10, 19, 0, 0, 0);
const PORT_CALL_MS = 1000;

const TEST_CONFIG: ReleaseConfig = {
  productionOrigin: "https://crossfate.app",
  previewOrigin: "https://crossfate-preview.test",
  previewEnv: "preview",
  d1: { production: "crossfate-db", preview: "crossfate-preview-db" },
};

export function createReleaseTestWorld(options: ReleaseWorldOptions = {}): ReleaseTestWorld {
  let nowMs = START_MS;
  const clock: Clock = { now: () => new Date(nowMs) };
  const tick = (ms: number = PORT_CALL_MS): void => {
    nowMs += ms;
  };

  const callLog: Array<{ method: keyof ReleaseTarget; stage: ReleaseStage | null; at: string }> = [];
  const record = (method: keyof ReleaseTarget, stage: ReleaseStage | null = null): void => {
    tick();
    callLog.push({ method, stage, at: clock.now().toISOString() });
  };

  const pendingByStage: Record<ReleaseStage, string[]> = {
    production: [...(options.pending ?? [])],
    preview: [...(options.pending ?? [])],
  };

  const history = new Map<string, DeploymentInfo>();
  let versionCounter = 0;
  const first: DeploymentInfo = { versionId: "v-before", commit: options.activeCommit ?? "before" };
  history.set(first.versionId, first);
  let active: DeploymentInfo = first;
  let previewDeployCount = 0;
  let bookmarkCounter = 0;

  const target: FakeReleaseTarget = {
    whoami() {
      record("whoami");
      return Promise.resolve(options.whoami ?? false);
    },
    deployPreview(commit) {
      record("deployPreview", "preview");
      previewDeployCount += 1;
      return Promise.resolve({
        versionId: `preview-${previewDeployCount}-${commit}`,
        url: TEST_CONFIG.previewOrigin,
      });
    },
    listPendingMigrations(stage) {
      record("listPendingMigrations", stage);
      return Promise.resolve([...pendingByStage[stage]]);
    },
    applyMigrations(stage) {
      record("applyMigrations", stage);
      const list = pendingByStage[stage];
      while (list.length > 0) {
        const name = list[0] as string;
        if (stage === "production" && options.failMigration === name) {
          return Promise.resolve({ ok: false, error: `이관 ${name} 적용에 실패했다` });
        }
        list.shift();
      }
      return Promise.resolve({ ok: true, error: null });
    },
    recordRewindPoint() {
      record("recordRewindPoint", "production");
      if (options.failRewindPoint) return Promise.reject(new Error("되감기 지점을 읽지 못했다"));
      bookmarkCounter += 1;
      return Promise.resolve(`bookmark-${bookmarkCounter}`);
    },
    activeDeployment() {
      record("activeDeployment", "production");
      return Promise.resolve({ ...active });
    },
    promote(commit) {
      record("promote", "production");
      versionCounter += 1;
      const next: DeploymentInfo = { versionId: `v-${versionCounter}`, commit };
      history.set(next.versionId, next);
      active = next;
      return Promise.resolve({ ...next });
    },
    activate(versionId) {
      record("activate", "production");
      const found = history.get(versionId);
      if (!found) return Promise.reject(new Error(`알 수 없는 버전이다: ${versionId}`));
      active = found;
      return Promise.resolve();
    },
    calls: () => callLog.map((entry) => ({ ...entry })),
    previewDeploys: () => previewDeployCount,
    rewinds: () => 0,
  };

  const smokeOptions = options.smoke ?? {};
  const smoke = createFakeSmokeDriver(
    {
      home: smokeOptions.home === undefined ? 200 : smokeOptions.home,
      result: smokeOptions.result === undefined ? 200 : smokeOptions.result,
      checkout: smokeOptions.checkout === undefined ? 200 : smokeOptions.checkout,
      purchaseButtonVisible: smokeOptions.purchaseButtonVisible ?? true,
    },
    tick,
  );
  const probe = createFakeWatchProbe(options.prodStatus, tick);

  const deps: ReleaseDeps = {
    target,
    smoke,
    probe,
    clock,
    sleep(ms) {
      tick(ms);
      return Promise.resolve();
    },
    env: options.env ?? { CLOUDFLARE_API_TOKEN: "test-token", CLOUDFLARE_ACCOUNT_ID: "test-account" },
    config: TEST_CONFIG,
    configAccountId: options.configAccountId ?? null,
    build() {
      tick();
      return Promise.resolve();
    },
    log() {},
  };

  return {
    target,
    clock,
    deps,
    input(overrides = {}) {
      return {
        mergeCommit: "merge",
        mergeCommitAt: new Date(START_MS),
        declaredMigrations: [],
        ...overrides,
      };
    },
  };
}
