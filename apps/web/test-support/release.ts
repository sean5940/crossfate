/**
 * 배포 실행기 시험 세계 (ADR-0043 6절 「시험 진입점」). 인수 시험이 모두 이 파일로 `runRelease` 의
 * 바깥 세계(wrangler·브라우저·시계)를 메모리 대역으로 바꾼다. 네트워크·wrangler·Cloudflare 를 쓰지 않는다.
 *
 * 시계는 포트를 부를 때마다 1초, `sleep(ms)` 을 부를 때마다 `ms` 만큼 앞으로 간다. 그래서 단계 시각이 늘 커진다.
 */

import type { Clock } from "../server/time.ts";
import type { ReleaseInput } from "../scripts/release/run.ts";
import type { MigrationJournalEntry, StageDeps } from "../scripts/release/stages.ts";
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
  /** 운영 Worker 의 버전 미리보기 주소 설정. `error` 면 읽기가 throw 한다. 기본 false(꺼짐). */
  previewUrls?: boolean | "error";
  /** 트래픽 없는 운영 버전 올리기가 throw 한다. */
  failUpload?: boolean;
  /** 참을 돌려주는 버전으로는 `activate` 가 throw 한다. */
  failActivate?: (versionId: string) => boolean;
  /** 대역이 던지는 오류 글 끝에 붙는다. 비밀 값이 기록에 새는지 볼 때 쓴다. */
  errorDetail?: string;
  /** 참을 돌려주는 동안 운영 D1 의 남은 이관 읽기가 throw 한다. 부를 때마다 다시 묻는다. */
  failPendingRead?: () => boolean;
}

export interface FakeCall {
  method: keyof ReleaseTarget;
  stage: ReleaseStage | null;
  at: string;
  /** `activate`·`uploadCandidate`·`deployPreview` 에 넘긴 값이다. 나머지는 null. */
  arg: string | null;
}

export interface FakeReleaseTarget extends ReleaseTarget {
  calls(): ReadonlyArray<FakeCall>;
  previewDeploys(): number;
  /** 운영 D1 되감기 횟수. `ReleaseTarget` 에 되감기가 없어 늘 0 이다. */
  rewinds(): number;
  /** `failMigration` 을 거둔다. 고친 뒤 다시 도는 경우를 흉내 낸다. */
  heal(): void;
}

export interface ReleaseTestWorld {
  target: FakeReleaseTarget;
  clock: Clock;
  deps: StageDeps;
  /** `deps.build` 를 부른 횟수. */
  builds(): number;
  input(overrides?: Partial<ReleaseInput>): ReleaseInput;
}

const START_MS = Date.UTC(2026, 10, 19, 0, 0, 0);
const PORT_CALL_MS = 1000;

const TEST_CONFIG: ReleaseConfig = {
  productionOrigin: "https://crossfate.app",
  previewOrigin: "https://crossfate-preview.test",
  previewEnv: "preview",
  productionWorker: "crossfate",
  d1: { production: "crossfate-db", preview: "crossfate-preview-db" },
};

export function createReleaseTestWorld(options: ReleaseWorldOptions = {}): ReleaseTestWorld {
  let nowMs = START_MS;
  const clock: Clock = { now: () => new Date(nowMs) };
  const tick = (ms: number = PORT_CALL_MS): void => {
    nowMs += ms;
  };

  const callLog: FakeCall[] = [];
  const record = (method: keyof ReleaseTarget, stage: ReleaseStage | null = null, arg: string | null = null): void => {
    tick();
    callLog.push({ method, stage, at: clock.now().toISOString(), arg });
  };
  const detail = options.errorDetail === undefined ? "" : ` ${options.errorDetail}`;
  let failMigration = options.failMigration ?? null;
  let buildCount = 0;
  const journal = new Map<string, MigrationJournalEntry>();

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
      record("deployPreview", "preview", commit);
      previewDeployCount += 1;
      return Promise.resolve({
        versionId: `preview-${previewDeployCount}-${commit}`,
        url: TEST_CONFIG.previewOrigin,
      });
    },
    listPendingMigrations(stage) {
      record("listPendingMigrations", stage);
      if (stage === "production" && options.failPendingRead?.()) {
        return Promise.reject(new Error(`운영 D1 이관 목록을 읽지 못했다${detail}`));
      }
      return Promise.resolve([...pendingByStage[stage]]);
    },
    applyMigrations(stage) {
      record("applyMigrations", stage);
      const list = pendingByStage[stage];
      while (list.length > 0) {
        const name = list[0] as string;
        if (stage === "production" && failMigration === name) {
          return Promise.resolve({ ok: false, error: `이관 ${name} 적용에 실패했다${detail}` });
        }
        list.shift();
      }
      return Promise.resolve({ ok: true, error: null });
    },
    recordRewindPoint() {
      record("recordRewindPoint", "production");
      if (options.failRewindPoint) return Promise.reject(new Error(`되감기 지점을 읽지 못했다${detail}`));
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
      record("activate", "production", versionId);
      if (options.failActivate?.(versionId)) {
        return Promise.reject(new Error(`버전 ${versionId} 을 운영에 내지 못했다${detail}`));
      }
      const found = history.get(versionId);
      if (!found) return Promise.reject(new Error(`알 수 없는 버전이다: ${versionId}`));
      active = found;
      return Promise.resolve();
    },
    uploadCandidate(commit) {
      record("uploadCandidate", "production", commit);
      if (options.failUpload) return Promise.reject(new Error(`후보 버전을 올리지 못했다${detail}`));
      versionCounter += 1;
      const next: DeploymentInfo = { versionId: `cand-${versionCounter}`, commit };
      // 트래픽 없는 버전이라 활성 판은 그대로다.
      history.set(next.versionId, next);
      return Promise.resolve({ versionId: next.versionId });
    },
    previewUrlsEnabled() {
      record("previewUrlsEnabled", "production");
      if (options.previewUrls === "error") {
        return Promise.reject(new Error(`버전 미리보기 설정을 읽지 못했다${detail}`));
      }
      return Promise.resolve(options.previewUrls ?? false);
    },
    calls: () => callLog.map((entry) => ({ ...entry })),
    previewDeploys: () => previewDeployCount,
    rewinds: () => 0,
    heal() {
      failMigration = null;
    },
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

  const deps: StageDeps = {
    target,
    smoke,
    probe,
    clock,
    sleep(ms) {
      tick(ms);
      return Promise.resolve();
    },
    // 소유 확인 두 값은 `.env.production` 에 없고 운영 빌드 필수다(ADR-0064 2.4). 시험용 고정 값을 넣는다.
    env: options.env ?? {
      CLOUDFLARE_API_TOKEN: "test-token",
      CLOUDFLARE_ACCOUNT_ID: "test-account",
      GOOGLE_SITE_VERIFICATION: "test-google-token",
      NAVER_SITE_VERIFICATION: "test-naver-token",
    },
    config: TEST_CONFIG,
    configAccountId: options.configAccountId ?? null,
    build() {
      tick();
      buildCount += 1;
      return Promise.resolve();
    },
    log() {},
    journal: {
      read(commit, version) {
        const entry = journal.get(`${commit}/${version}`);
        return Promise.resolve(entry === undefined ? null : { ...entry });
      },
      write(entry) {
        journal.set(`${entry.commit}/${entry.version}`, { ...entry });
        return Promise.resolve();
      },
    },
  };

  return {
    target,
    clock,
    deps,
    builds: () => buildCount,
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
