/**
 * 배포 실행기 시험 세계 (ADR-0043 6절 「시험 진입점」). 인수 시험이 모두 이 파일로 `runRelease` 의
 * 바깥 세계(wrangler·브라우저·시계)를 메모리 대역으로 바꾼다. 네트워크·wrangler·Cloudflare 를 쓰지 않는다.
 *
 * 시계는 포트를 부를 때마다 1초, `sleep(ms)` 을 부를 때마다 `ms` 만큼 앞으로 간다. 그래서 단계 시각이 늘 커진다.
 */

import type { Clock } from "../server/time.ts";
import type { EpicMerge, GitLog } from "../scripts/release/git-log.ts";
import type { ReleaseInput } from "../scripts/release/run.ts";
import type { MigrationJournalEntry, StageDeps } from "../scripts/release/stages.ts";
import type {
  DeploymentInfo,
  ReleaseConfig,
  ReleaseStage,
  ReleaseTarget,
} from "../scripts/release/types.ts";
import {
  createFakeMeasurementCollector,
  createFakeSmokeDriver,
  createFakeWatchProbe,
  type FakeMeasurementCollector,
} from "./release-fakes.ts";

export type { FakeMeasurementCollector } from "./release-fakes.ts";

export interface ReleaseWorldOptions {
  /**
   * 배포 전 활성 커밋 뒤의 에픽 병합이다. 오래된 것부터 적는다. 기본은 `listEpicMerges` 의 `to` 하나다
   * (`epic` `auto-deploy-s6-i2-redo`, `mergeCommitAt` 은 그 커밋으로 만든 입력 값).
   */
  merges?: ReadonlyArray<{ epic: string; mergeCommit: string; mergeCommitAt: string; notBefore?: string | null }>;
  /** 이관 이름 → SQL. 없는 이름은 `CREATE TABLE …` 더하기 꼴이다. */
  migrationSql?: Readonly<Record<string, string>>;
  /** 배포 자격의 쓰기 권한. 기본 둘 다 true 다. */
  permissions?: Partial<{ workersWrite: boolean; d1Write: boolean }>;
  /** 미리보기 D1 id. 기본은 자리 표시가 아닌 값이다. */
  previewDatabaseId?: string | null;
  /** `.env.production` 대역. 기본 `{ NEXT_PUBLIC_SITE_URL: 'https://crossfate.app' }`. */
  envFile?: Record<string, string>;
  /** `promote` 가 버전 꼬리표를 다는가. 기본 true. */
  tagApplied?: boolean;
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
  /** `deps.sender` 는 `collector` 다. */
  deps: StageDeps;
  collector: FakeMeasurementCollector;
  /** `deps.build` 를 부른 횟수. */
  builds(): number;
  /** 기본값: `mergeCommit` `merge`, `declaredMigrations` `[]`, `epic` `auto-deploy-s6-i2-redo`, `env` `test`. */
  input(overrides?: Partial<ReleaseInput>): ReleaseInput;
}

/** 모든 세계가 같은 고정 시작 시각을 쓴다. 버리는 세계와 새 세계의 시작 시각이 같다. */
const START_MS = Date.UTC(2026, 10, 19, 0, 0, 0);
const PORT_CALL_MS = 1000;
/** 배포 전 운영 활성 배포가 만들어진 시각이다. 시작 시각보다 하루 앞이다. */
const FIRST_DEPLOYED_MS = START_MS - 86_400_000;

const DEFAULT_EPIC = "auto-deploy-s6-i2-redo";
/** 자리 표시 꼴(빈 값·TODO·`<…>`·REPLACE)이 아닌 미리보기 D1 id 다. */
const DEFAULT_PREVIEW_DATABASE_ID = "3f0c9a52-7d1e-4b6a-9c2f-5e8d1a7b4c60";
/** 저장소 `apps/web/.env.production` 처럼 사이트 주소와 측정 ID 를 둔다. 셸 env 를 비워 부르는 시험도 빌드 값이 찬다. */
const DEFAULT_ENV_FILE: Readonly<Record<string, string>> = {
  NEXT_PUBLIC_SITE_URL: "https://crossfate.app",
  GA4_MEASUREMENT_ID: "G-RELEASETEST",
};

/** 이관 이름에서 표 이름을 지어 데이터를 지우거나 고치지 않는 더하기 SQL 을 만든다. */
function additiveSql(name: string): string {
  const table = name.replace(/\.sql$/, "").replace(/[^A-Za-z0-9_]/g, "_");
  return `CREATE TABLE t_${table} (id TEXT PRIMARY KEY);`;
}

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
  const first: DeploymentInfo = {
    versionId: "v-before",
    commit: options.activeCommit ?? "before",
    createdAt: new Date(FIRST_DEPLOYED_MS).toISOString(),
  };
  history.set(first.versionId, first);
  let active: DeploymentInfo = first;
  /** 운영 활성이 된 차례다. 오래된 것부터 담는다. */
  const activations: DeploymentInfo[] = [first];
  /** 버전 id → 그 버전을 만든 병합 커밋. 꼬리표를 달지 않은 판도 지금 운영에 실린 커밋을 알게 한다. */
  const sources = new Map<string, string>();
  const liveCommit = (): string | null => sources.get(active.versionId) ?? active.commit;
  const tagApplied = options.tagApplied ?? true;
  let previewDeployCount = 0;
  let bookmarkCounter = 0;

  const target: FakeReleaseTarget = {
    checkPermissions() {
      record("checkPermissions");
      return Promise.resolve({
        workersWrite: options.permissions?.workersWrite ?? true,
        d1Write: options.permissions?.d1Write ?? true,
        method: "token_policy" as const,
      });
    },
    deploymentHistory() {
      record("deploymentHistory", "production");
      return Promise.resolve([...activations].reverse().map((item) => ({ ...item })));
    },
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
      const next: DeploymentInfo = {
        versionId: `v-${versionCounter}`,
        commit: tagApplied ? commit : null,
        createdAt: clock.now().toISOString(),
      };
      history.set(next.versionId, next);
      active = next;
      activations.push(next);
      sources.set(next.versionId, commit);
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
      // Cloudflare 는 같은 버전을 다시 내도 새 배포를 만든다. 배포 목록에는 다시 낸 시각을 적는다.
      activations.push({ ...found, createdAt: clock.now().toISOString() });
      return Promise.resolve();
    },
    uploadCandidate(commit) {
      record("uploadCandidate", "production", commit);
      if (options.failUpload) return Promise.reject(new Error(`후보 버전을 올리지 못했다${detail}`));
      versionCounter += 1;
      const next: DeploymentInfo = {
        versionId: `cand-${versionCounter}`,
        commit: tagApplied ? commit : null,
        createdAt: clock.now().toISOString(),
      };
      // 트래픽 없는 버전이라 활성 판은 그대로다.
      history.set(next.versionId, next);
      sources.set(next.versionId, commit);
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
  const collector = createFakeMeasurementCollector(() => clock.now().toISOString());

  // 병합 커밋별로 마지막에 만든 입력의 병합 시각이다. 기본 병합의 `mergeCommitAt` 을 그 값으로 맞춘다.
  const mergeTimes = new Map<string, string>();
  const defaultMerge = (mergeCommit: string): EpicMerge => ({
    epic: DEFAULT_EPIC,
    mergeCommit,
    mergeCommitAt: mergeTimes.get(mergeCommit) ?? new Date(START_MS).toISOString(),
    notBefore: null,
  });
  const git: GitLog = {
    listEpicMerges(from, to) {
      const all: EpicMerge[] =
        options.merges === undefined
          ? [defaultMerge(to)]
          : options.merges.map((merge) => ({ ...merge, notBefore: merge.notBefore ?? null }));
      // `from`(배포 전 활성 커밋)과 지금 운영에 실린 커밋 가운데 뒤의 것 다음부터 `to` 까지다.
      const live = liveCommit();
      const after = Math.max(
        all.findIndex((merge) => merge.mergeCommit === from),
        live === null ? -1 : all.findIndex((merge) => merge.mergeCommit === live),
      );
      const end = all.findIndex((merge) => merge.mergeCommit === to);
      return Promise.resolve(all.slice(after + 1, end < 0 ? all.length : end + 1));
    },
  };

  const deps: StageDeps = {
    git,
    sender: collector,
    readMigrationSql(name) {
      return Promise.resolve(options.migrationSql?.[name] ?? additiveSql(name));
    },
    readEnvFile() {
      return Promise.resolve({ ...(options.envFile ?? DEFAULT_ENV_FILE) });
    },
    previewDatabaseId: options.previewDatabaseId === undefined ? DEFAULT_PREVIEW_DATABASE_ID : options.previewDatabaseId,
    target,
    smoke,
    probe,
    clock,
    sleep(ms) {
      tick(ms);
      return Promise.resolve();
    },
    // `envFile` 과 합쳐 `REQUIRED_BUILD_ENV` 둘이 모두 차게 측정 ID 를 둔다.
    env: options.env ?? {
      CLOUDFLARE_API_TOKEN: "test-token",
      CLOUDFLARE_ACCOUNT_ID: "test-account",
      GA4_MEASUREMENT_ID: "G-RELEASETEST",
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
    collector,
    builds: () => buildCount,
    input(overrides = {}) {
      const made: ReleaseInput = {
        mergeCommit: "merge",
        mergeCommitAt: new Date(START_MS),
        declaredMigrations: [],
        epic: DEFAULT_EPIC,
        env: "test",
        ...overrides,
      };
      mergeTimes.set(made.mergeCommit, made.mergeCommitAt.toISOString());
      return made;
    },
  };
}
