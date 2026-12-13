# TASK-0a 설계 사본

워커가 읽는 ADR 사본이다. 워커는 Product 저장소를 읽지 못한다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0058-release-records-and-carried-merges.md | caddc5e02164b7e5b8e5703ce45970eacbc7b1ee |
| epics/auto-deploy-s6-i2-redo/test-plan.md | 6cf577a6010b1fdbcc18c87ffa34e0ee6457c872 |
| epics/auto-deploy-s6-i2-redo/prd.md | 4380a3a9e283e009be4843f46eeae3794bd8118e |

## 1. 결정 문장(ADR-0058 2절 머리 원문)

> ADR-0043 의 실행기 차례·포트·종료 코드를 그대로 둔다. 운영 반영이 끝나면(어느 꼴로 끝나든) 실행기가 이번 반영에 실린 에픽 병합을 git 에서 찾아 에픽마다 기록 하나와 리포트 줄 묶음을 내고, 기록을 hypothesis 2절 매개변수 이름 그대로 GA4 Measurement Protocol 이벤트로 보낸다. 사전 점검은 배포 자격의 Workers 쓰기·D1 쓰기 권한을 더 본다. 관문을 켠 길(`release:promote`)과 끈 길(`release:run`)이 같은 끝맺음 함수를 쓴다.

2.1 이음매(원문):

> - 이음매는 ADR-0043 2.1 의 명령 줄 그대로이고 인자 둘이 는다: `--epic <key>`(이 실행을 부른 에픽. 없으면 git 에서 찾은 것만 쓴다), `--env production|test`(기본 production). 관문 길의 `release:promote` 도 같은 두 인자를 받는다.
> - `--record` 파일에 `epics` 칸이 는다(6절). 앞 칸(`deployed`·`migration`·`report`)은 그대로라 하네스가 지금 읽는 꼴이 깨지지 않는다.

## 2. 공개 API 시그니처(ADR-0058 6절 원문 전부)

> ADR-0043 6절의 심볼은 아래에 적은 것만 바뀌고 나머지는 그대로다(`ReleaseStep`·`RELEASE_STEP_LABELS_KO`·`SMOKE_CHECK_LABELS_KO`·`evaluateSmoke`·`runMigrateStep`·`migrationSequence`·`onTime`·`renderReleaseReport`·`checkAgentsRules` 등). 새 심볼과 바뀐 심볼은 운영 번들에 들지 않는다. 시각 칸은 UTC `Z` 꼴 ISO 문자열이다.

```text
apps/web/scripts/release/types.ts   // 바뀜
  export interface DeploymentInfo { versionId: string; commit: string | null; createdAt: string }   // createdAt 더함
  export interface PermissionCheck { workersWrite: boolean; d1Write: boolean; method: 'token_policy' | 'probe' | 'unknown' }
  export interface ReleaseTarget {
    // ADR-0043 의 메서드 그대로에 둘을 더한다. 여전히 되감기 메서드가 없다
    checkPermissions(): Promise<PermissionCheck>          // throw 하지 않는다. 판정이 서지 않으면 false
    deploymentHistory(): Promise<DeploymentInfo[]>        // 운영 Worker 배포 목록, 최근 것부터
  }
  export type MeasurementEnv = 'production' | 'test'

apps/web/scripts/release/doctor.ts   // 바뀜
  export type CredentialName = 'wrangler 인증' | '계정 id' | 'Workers 쓰기 권한' | 'D1 쓰기 권한' | '미리보기 설정'
  export interface DoctorResult { ok: boolean; missing: CredentialName[]; warnings: string[] }   // missing 은 2.6 표 순서
  export function checkDeployCredentials(
    env: Readonly<Record<string, string | undefined>>,
    deps: { whoami(): Promise<boolean>; configAccountId: string | null; checkPermissions(): Promise<PermissionCheck>; config: ReleaseConfig; previewDatabaseId: string | null }
  ): Promise<DoctorResult>
  export function formatDoctor(result: DoctorResult): string[]   // 'deploy_doctor ok' 또는 'deploy_doctor missing=<이름>' 줄들, 그 뒤 'deploy_doctor warn=<이름>' 줄들
  export function isPlaceholder(value: string | null | undefined): boolean   // 빈 값·'TODO'·'<…>'·'REPLACE' 꼴

apps/web/scripts/release/git-log.ts   // 새 파일
  export interface EpicMerge { epic: string; mergeCommit: string; mergeCommitAt: string; notBefore: string | null }
  export interface GitLog { listEpicMerges(from: string | null, to: string): Promise<EpicMerge[]> }   // 오래된 것부터. 2.2·2.3
  export const RELEASE_CONDITION_PATH = '.planning/epics/<key>/release-condition.json'
  export function parseEpicFromMergeSubject(subject: string): string | null   // 'epic/<key>' 를 담으면 key
  export function parseReleaseCondition(text: string): string | null          // not_before 가 YYYY-MM-DD 면 그 값
  export function createGitLog(options: { runner: CommandRunner; cwd: string }): GitLog

apps/web/scripts/release/migration-kind.ts   // 새 파일
  export function isDestructiveMigration(sql: string): boolean   // 2.4. 주석·문자열 밖만 본다

apps/web/scripts/release/measurement.ts   // 새 파일
  export const MEASUREMENT_CLIENT_ID = 'release-runner.crossfate'
  export const MEASUREMENT_SECRET_ENV = 'GA4_MP_API_SECRET'
  export type MeasurementValue = string | number   // 없는 값은 'none'
  export interface ReleaseDeployedEvent { name: 'release_deployed'; params: {
    epic: string; merge_commit: string; merge_commit_at: string; live_at: string; elapsed_seconds: number | 'none'
    on_time: 'yes' | 'no'; approvals: number; outcome: 'live' | 'self_rollback' | 'failed'
    carried: 'yes' | 'no'; date_conditioned: 'yes' | 'no'; not_before: string; failed_step: string; env: MeasurementEnv
    session_id: number; engagement_time_msec: 1 } }
  export interface ReleaseMigrationEvent { name: 'release_migration_applied'; params: {
    epic: string; bookmark: string; bookmark_at: string; applied_at: string; live_at: string
    declared: number; applied: number; pending: number; rewound: 'no'; sequence: MigrationSequence
    failed_migration: string; destructive: 'yes' | 'no'; env: MeasurementEnv; session_id: number; engagement_time_msec: 1 } }
  export type MeasurementEvent = ReleaseDeployedEvent | ReleaseMigrationEvent
  export const HYPOTHESIS_PARAMS: { release_deployed: readonly string[]; release_migration_applied: readonly string[] }
    // release_deployed: epic, merge_commit_at, live_at, elapsed_seconds, on_time, approvals, outcome
    // release_migration_applied: epic, bookmark, bookmark_at, applied_at, live_at, declared, applied, rewound
  export function toOutcome(outcome: ReleaseOutcome): 'live' | 'self_rollback' | 'failed'
  export interface MeasurementSender { send(events: readonly MeasurementEvent[]): Promise<{ sent: boolean; reason: string | null }> }   // throw 하지 않는다
  export function buildMeasurementPayload(events: readonly MeasurementEvent[]): { client_id: string; events: Array<{ name: string; params: Record<string, MeasurementValue>; timestamp_micros: number }> }
  export function createGa4MeasurementSender(options: { env: Readonly<Record<string, string | undefined>>; measurementEnvName: string; fetch: typeof fetch }): MeasurementSender
    // env 가 production 이 아닌 이벤트는 거르고 보낸다. 비밀이나 측정 ID 가 없으면 보내지 않고 reason 을 준다

apps/web/scripts/release/finish.ts   // 새 파일
  export interface EpicReleaseEntry { epic: string; merge: EpicMerge; carried: boolean; deployed: ReleaseDeployedEvent; report: string[] }
  export interface FinishInput { input: ReleaseInput; result: Omit<ReleaseResult, 'epics' | 'measurement'>; previousCommit: string | null; destructive: string[]; rootCheck: { status: number | null; textFound: boolean } | null; tagMissing: boolean }
  export function finishRelease(finish: FinishInput, deps: { git: GitLog; sender: MeasurementSender; clock: Clock; env: Readonly<Record<string, string | undefined>>; log(line: string): void }): Promise<{ epics: EpicReleaseEntry[]; migration: ReleaseMigrationEvent | null; measurement: { sent: boolean; reason: string | null } }>
  export function renderEpicReport(entry: Omit<EpicReleaseEntry, 'report'>, result: Omit<ReleaseResult, 'epics' | 'measurement'>, extras: { destructive: string[]; rootCheck: { status: number | null; textFound: boolean } | null; tagMissing: boolean; measurement: { sent: boolean; reason: string | null } }): string[]
    // ADR-0043 2.7 줄 + '- 함께 실림: <예|아니오>(<실어 낸 병합 커밋>)', '- 날짜 조건 병합: <예(YYYY-MM-DD)|아니오>',
    //   '- 지우거나 고치는 이관: <있음(<이름,…>)|없음>', '- 운영 / 확인: <상태>, 문구 <있음|없음>', '- 버전 꼬리표: <sha|없음>',
    //   '- 측정 기록 보냄: <예|아니오(<사유>)>'

apps/web/scripts/release/watch.ts   // 바뀜
  export const WATCH_MIN_ERRORS = 2
  export const WATCH_REQUEST_TIMEOUT_MS = 10_000
  // breached 는 requests >= WATCH_MIN_REQUESTS 이고 serverErrors >= WATCH_MIN_ERRORS 이고 ratio > WATCH_MAX_5XX_RATIO
  // WATCH_PATHS: ['/', <공개 유형 해설 경로>, <D1 을 읽는 결과 경로>] (2.7)

apps/web/scripts/release/browser-smoke-driver.ts   // 새 파일(preview-smoke.ts 에서 옮김)
  export function createBrowserSmokeDriver(): SmokeDriver   // Playwright 는 이 함수 안에서 동적 import

apps/web/scripts/release/redact.ts   // 바뀜
  export const SECRET_ENV_NAMES: readonly string[]   // ['CLOUDFLARE_API_TOKEN', 'GA4_MP_API_SECRET']

apps/web/scripts/release/run.ts   // 바뀜
  export interface ReleaseInput { mergeCommit: string; mergeCommitAt: Date; declaredMigrations: readonly string[]; humanApprovals?: number; epic?: string; env?: MeasurementEnv }   // env 기본 'production'
  export interface ReleaseDeps {
    // ADR-0043 의 칸 그대로에 넷을 더한다
    git: GitLog; sender: MeasurementSender; readMigrationSql(name: string): Promise<string>; readEnvFile(): Promise<Record<string, string>>
    previewDatabaseId: string | null
  }
  export interface ReleaseResult {
    exitCode: 0 | 1 | 2 | 3 | 4; deployed: ReleaseDeployedRecord; migration: ReleaseMigrationRecord | null; report: string[]   // 그대로
    epics: EpicReleaseEntry[]; migrationEvent: ReleaseMigrationEvent | null; measurement: { sent: boolean; reason: string | null }
  }
  export function runRelease(input: ReleaseInput, deps: ReleaseDeps): Promise<ReleaseResult>   // 끝에 finishRelease 를 한 번 부른다. throw 하지 않는다

apps/web/scripts/release/cloudflare-target.ts   // 바뀜
  // checkPermissions·deploymentHistory 를 구현한다(2.6·2.7). CommandRunner 와 함께 fetch 를 받는다
  export function createCloudflareReleaseTarget(options: { runner: CommandRunner; fetch: typeof fetch; config: ReleaseConfig; env: Readonly<Record<string, string | undefined>>; cwd: string }): ReleaseTarget
  export function permissionsFromPolicies(policies: unknown, accountId: string): { workersWrite: boolean; d1Write: boolean }   // 권한 그룹 이름 표는 TASK-0a 가 맞춘다

apps/web/scripts/release/cli.ts   // 바뀜
  CLI: run     ... [--epic <key>] [--env production|test]
  CLI: promote ... [--epic <key>] [--env production|test]   // 관문 길의 운영 반영 진입점(ADR-0043 N절)도 같은 두 인자
  // --record 파일: { "deployed", "migration", "report"(그대로), "epics": [{ "epic", "carried", "report": string[], "event": ReleaseDeployedEvent }], "migrationEvent": ReleaseMigrationEvent | null, "measurement": { "sent", "reason" } }

// 시험 진입점(인수 시험이 쓴다)
apps/web/test-support/release.ts   // 바뀜
  export interface ReleaseWorldOptions {
    // ADR-0043 의 칸 그대로에 아래를 더한다
    merges?: ReadonlyArray<{ epic: string; mergeCommit: string; mergeCommitAt: string; notBefore?: string | null }>   // 배포 전 활성 커밋 뒤의 에픽 병합. 기본은 input().mergeCommit 하나(epic 'auto-deploy-s6-i2-redo')
    migrationSql?: Readonly<Record<string, string>>   // 이관 이름 → SQL. 기본은 'CREATE TABLE …' 더하기 꼴
    permissions?: Partial<{ workersWrite: boolean; d1Write: boolean }>   // 기본 둘 다 true
    previewDatabaseId?: string | null                 // 기본은 자리 표시가 아닌 값
    envFile?: Record<string, string>                  // 기본 { NEXT_PUBLIC_SITE_URL: 'https://crossfate.app' }
    tagApplied?: boolean                              // promote 가 버전 꼬리표를 다는가. 기본 true
  }
  export interface FakeMeasurementCollector extends MeasurementSender {
    events(): readonly MeasurementEvent[]             // 받은 이벤트 전부(env 와 상관없이 담는다. 네트워크에 나가지 않는다)
    snapshot(window: { start: string; end: string }): { events: Record<string, number> }   // 이벤트 이름별 수. timestamp 가 창 안인 것만
  }
  export interface ReleaseTestWorld { target: FakeReleaseTarget; clock: Clock; deps: ReleaseDeps; collector: FakeMeasurementCollector; input(overrides?: Partial<ReleaseInput>): ReleaseInput }
    // input() 기본값: mergeCommit 'merge', declaredMigrations [], epic 'auto-deploy-s6-i2-redo', env 'test'
    // 세계 하나로 runRelease 를 여러 번 부를 수 있다. 앞 실행의 운영 반영이 다음 실행의 배포 전 활성 배포가 된다
  export function createReleaseTestWorld(options?: ReleaseWorldOptions): ReleaseTestWorld

// 시험(비인수, 필수 게이트). ADR-0043 의 넷에 더한다
apps/web/scripts/release/__tests__/release-i2.test.ts
  it: 'measurement events use hypothesis param names and never carry empty values'
  it: 'measurement sender drops test events and redacts the api secret'
  it: 'destructive migration detection ignores comments and strings'
  it: 'epic merges are parsed from merge subjects and release conditions'
  it: 'watch does not breach on a single transient error'
```

## 3. 심볼별 배정(S4a 결정)

TASK-0a 는 모든 심볼을 export 해 컴파일되게 한다. 「실제」 는 TASK-0a 가 값·동작을 채운다는 뜻이다. 「스텁」 은 타입 기본값을 돌려주고 던지지 않는다. 오른쪽 칸의 task 가 스텁을 채운다.

| 파일 | 심볼 | TASK-0a | 채우는 task |
|---|---|---|---|
| `types.ts` | `DeploymentInfo.createdAt`, `PermissionCheck`, `ReleaseTarget.checkPermissions`·`deploymentHistory`, `MeasurementEnv` | 실제(타입) | - |
| `doctor.ts` | `CredentialName` 다섯, `DoctorResult.warnings`, 새 `deps` 칸 | 실제(타입). 동작은 지금 그대로(인증·계정 id 만 보고 `warnings: []`) | TASK-1 |
| `doctor.ts` | `isPlaceholder` | 스텁(false) | TASK-1 |
| `git-log.ts` | `EpicMerge`·`GitLog`·`RELEASE_CONDITION_PATH` | 실제 | - |
| `git-log.ts` | `parseEpicFromMergeSubject`·`parseReleaseCondition`·`createGitLog` | 스텁(null, `listEpicMerges` 는 `[]`) | TASK-1 |
| `migration-kind.ts` | `isDestructiveMigration` | 스텁(false) | TASK-1 |
| `measurement.ts` | `MEASUREMENT_CLIENT_ID`·`MEASUREMENT_SECRET_ENV`·`HYPOTHESIS_PARAMS`·이벤트 타입 | 실제(TC-007·009 가 함께 쓴다) | - |
| `measurement.ts` | `toOutcome`·`buildMeasurementPayload`·`createGa4MeasurementSender` | 스텁(`'failed'`, 빈 몸통, `{ sent: false, reason: '미구현' }`) | TASK-1 |
| `finish.ts` | `EpicReleaseEntry`·`FinishInput` | 실제(타입) | - |
| `finish.ts` | `finishRelease`·`renderEpicReport` | 스텁(`{ epics: [], migration: null, measurement: { sent: false, reason: '미구현' } }`, `[]`) | TASK-1 |
| `watch.ts` | `WATCH_MIN_ERRORS` | 이미 2 로 있다(5절) | - |
| `watch.ts` | `WATCH_REQUEST_TIMEOUT_MS` | 스텁 값 0. 시간 제한 동작과 함께 TASK-1 이 10_000 으로 채운다 | TASK-1 |
| `browser-smoke-driver.ts` | `createBrowserSmokeDriver` | 실제(옮기기만 한다. importer 를 함께 고친다) | - |
| `redact.ts` | `SECRET_ENV_NAMES` | 실제(`['CLOUDFLARE_API_TOKEN', 'GA4_MP_API_SECRET']`) | - |
| `run.ts` | `ReleaseInput.epic`·`env`, `ReleaseDeps` 새 칸 다섯, `ReleaseResult` 새 칸 셋 | 실제(타입). `runRelease` 는 지금 차례 그대로이고 새 칸은 `[]`·null·`{ sent: false, reason: '미구현' }` | TASK-1 |
| `stages.ts` | `PromoteStageInput`·`DevStageInput` 의 `epic?`·`env?` | 실제(타입) | TASK-1(동작), TASK-2(CLI) |
| `cloudflare-target.ts` | `createCloudflareReleaseTarget` 의 `fetch` 옵션, `checkPermissions`·`deploymentHistory`, `permissionsFromPolicies` | 스텁(`{ workersWrite: false, d1Write: false, method: 'unknown' }`, `[]`) | TASK-2 |
| `cli.ts` | `--epic`·`--env`, `--record` 의 `epics`·`migrationEvent`·`measurement` | 손대지 않는다(새 deps 칸만 채워 컴파일되게) | TASK-2 |
| `test-support/release.ts` | `ReleaseWorldOptions` 새 칸 여섯, `FakeMeasurementCollector`, `ReleaseTestWorld.collector`, `input()` 기본값 | 실제(모든 인수 TC 가 쓴다) | - |
| `__tests__/release-i2.test.ts` | `it` 다섯 | 만들지 않는다 | TASK-1(다섯 모두) |

비인수 시험 다섯은 ADR 이 한 파일로 적었다. 같은 파일을 두 task 가 고치지 않게 TASK-1 이 `release-i2.test.ts` 하나에 다섯 `it` 을 모두 둔다(모두 TASK-1 몫 모듈을 본다). `it` 이름은 ADR 그대로다.

시험 세계 실제 동작(TASK-0a):

- `merges` 를 주면 `deps.git.listEpicMerges(from, to)` 가 그 목록 가운데 아직 운영에 실리지 않은 것을 돌려준다. 앞 실행이 운영 반영한 병합 커밋까지는 다음 실행에서 빼서 「앞 실행의 운영 반영이 다음 실행의 배포 전 활성 배포가 된다」 가 선다. 주지 않으면 `input().mergeCommit` 하나(`epic` `auto-deploy-s6-i2-redo`, `mergeCommitAt` 은 그 입력 값)다.
- `deps.sender` 는 `collector` 다. `collector.snapshot` 은 이벤트의 끝난 시각(`live_at` 이 `none` 이면 기록 시각)으로 창을 거른다. 기준 시각을 무엇으로 잡았는지 `impl/TASK-0a.md` 에 적는다.
- `deps.readMigrationSql(name)` 은 `migrationSql[name]` 이고 없으면 `CREATE TABLE …` 더하기 꼴이다.
- `deps.readEnvFile()` 은 `envFile` 이다. 시험 세계 기본 `env` 와 합쳐 `REQUIRED_BUILD_ENV`(`NEXT_PUBLIC_SITE_URL`·`GA4_MEASUREMENT_ID`)가 모두 차게 둔다.
- `FakeReleaseTarget.checkPermissions()` 는 `permissions` 값(기본 둘 다 true, `method` `token_policy`), `deploymentHistory()` 는 지금까지 활성이던 배포를 최근 것부터 낸다. `tagApplied: false` 면 `promote` 뒤 `commit` 이 null 이다.
- 대역 시계: 버리는 world 와 새 world 의 시작 시각이 같거나 새 것이 뒤여야 한다(테스트 계획 TC-001·007 전제). 같은 고정 시작 시각을 쓰면 충족이다.

## 4. CI 체크(ADR-0058 7절 요지)

- 새 CI 체크·job 이 없다. `.github/workflows/ci.yml` 의 CIC-0001(필수)과 CIC-0002(비필수, 인수)를 쓴다.
- CIC-0001 명령(이 순서, 로컬 게이트 `ultra.config.json` `gates` 다섯 줄과 글자까지 같다):
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
- 2번이 인수 시험을 CI 필수 체크에서 뺀다(vitest 꼴의 `--exclude-tags acceptance`).
- CIC-0002: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
- 시험은 네트워크·wrangler·Cloudflare·GA4·브라우저·D1 을 쓰지 않는다. `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID`·`GA4_MEASUREMENT_ID`·`GA4_MP_API_SECRET` 를 job 환경에 넣지 않는다.

## 5. S4a 가 Source 에서 본 것(2026-12-01, epic root 기준)

- 실행기 파일은 `node --experimental-strip-types` 로 직접 돈다(`apps/web/package.json` `release:*`). 상대 import 에 `.ts` 를 붙이고 `enum`·매개변수 속성·`@/` 별칭을 쓰지 않는다(`types.ts` 머리 주석).
- 관문 길의 운영 반영 진입점은 `promote-stage.ts` 의 `runPromoteStage(input: PromoteStageInput, deps: StageDeps): Promise<PromoteStageResult>` 다. `release:promote` → `cli.ts promote` 가 부른다. 미리보기 단계는 `dev-stage.ts` 의 `runDevStage` 다. 두 단계와 `runRelease` 가 `migrateCore`(run.ts)를 함께 쓴다.
- `watch.ts` 에 `WATCH_MIN_ERRORS = 2` 와 그 판정이 이미 있다(2026-11-21 운영 되돌림 뒤 고침). `WATCH_PATHS` 는 `['/', '/guides', '/result/release-watch-probe']` 다. `WATCH_REQUEST_TIMEOUT_MS` 는 없다.
- `preview-smoke.ts` 의 `createBrowserSmokeDriver` 는 이미 playwright 를 함수 안에서 동적 import 한다. importer 는 `cli.ts`·`dev-stage.ts`·`run.ts`·`test-support/release-fakes.ts` 다(`rg createBrowserSmokeDriver apps`).
- `doctor.ts` 는 인증·계정 id 둘만 보고 `DoctorResult` 에 `warnings` 가 없다. 부르는 곳은 `run.ts`·`dev-stage.ts`·`promote-stage.ts`·`cli.ts` 다(`rg checkDeployCredentials apps`).
- `redact.ts` 의 `SECRET_ENV_NAMES` 는 `['CLOUDFLARE_API_TOKEN']` 하나다.
- `run.ts` 는 `.env.production` 을 `readEnvProduction()` 으로 직접 읽는다. `REQUIRED_BUILD_ENV` 는 `['NEXT_PUBLIC_SITE_URL', 'GA4_MEASUREMENT_ID']` 다.
- `DeploymentInfo` 에 `createdAt` 이 없다. `ReleaseTarget` 에 `uploadCandidate`·`previewUrlsEnabled` 가 ADR-0043 뒤에 더해졌다.
- 시험 세계 `test-support/release.ts` 의 `deps` 타입은 `StageDeps` 이고 `productionOrigin` 은 이미 `https://crossfate.app` 이다.
- main 병합 커밋 제목은 `Merge pull request #937 from sean5940/epic/svg-css-8-280ms` 꼴이다(`git log --oneline -5`, merge commit 방식).

## 6. TASK-0a 확인 항목(ADR-0058 N절 원문과 S4a 덧붙임)

답은 `impl/TASK-0a.md` 와 PR 본문에 한 줄씩 적는다. 원격(Cloudflare API·wrangler 원격 명령)을 부르지 않는다. 볼 수 없으면 「확인 못함」 과 까닭을 적는다.

- (가) 관문 길의 운영 반영 진입점 이름과 지금 시그니처(`release:promote` 가 부르는 함수). `finishRelease` 를 그 끝에 이을 자리. S4a 가 본 답: `runPromoteStage`(5절). 같은지 확인만 한다.
- (나) Cloudflare 토큰 정책 API 경로·권한 그룹 이름(「Workers Scripts Write」·「D1 Write」 가정), 계정 소유 토큰 판 경로, 행동 확인에 쓸 미리보기 Worker 설정 API. Cloudflare 공개 문서로 확인한다. 확인한 이름표를 TASK-2 가 `permissionsFromPolicies` 에 쓴다.
- (다) 운영 Worker 배포 목록 명령과 출력 꼴(`deploymentHistory`), 버전 꼬리표가 실제로 붙는지. `npx wrangler deployments list --help`·`npx wrangler versions list --help` 같은 원격 없는 명령과 문서로 본다.
- (라) GitHub 병합 커밋 제목 꼴과 main 병합 방식. S4a 가 본 답은 5절 마지막 줄이다. `git log --merges --first-parent main -20 --format=%s` 로 다른 꼴(`Merge branch 'epic/…'`)이 섞였는지 본다.
- (마) `WATCH_PATHS` 의 결과 경로가 D1 에 닿는지, `crossfate.app` 이 운영 Worker 의 routes 로 묶였는지(`apps/web/wrangler.jsonc` 와 `/result/[id]` 경로 코드).
- (바) `test/acceptance/auto-deploy-s6/` 가 `ReleaseResult`·`formatDoctor` 줄을 통째로 견주는지. S4a 가 본 답: TC-auto-deploy-s6-011 이 `checkDeployCredentials` 결과를 `toEqual({ ok, missing })` 로, TC-auto-deploy-s6-001 이 `release_deployed` 기록 줄이 `log` 의 마지막 줄이라고 견준다. 둘은 TASK-0d 가 고친다.
