# TASK-0a 설계 사본

워커가 읽는 ADR-0043 사본이다. 워커는 Product 저장소를 읽지 못한다. 인용(`> `)과 코드 블록의 「원문」 은 원본 그대로이고 S4a 주는 따로 적는다. 2.2~2.7 은 `context/TASK-1.md`(순수 함수 모듈)와 `context/TASK-2.md`(차례)에, 2.8 은 `context/TASK-1.md` 에, 2.9·2.11 은 `context/TASK-3.md` 에 있다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0043-source-release-runner.md | d18d40c1d3f1a3fc9a134338c7ac3b249a002d37 |
| epics/auto-deploy-s6/test-plan.md | 3950a7b6b911235633ea15d55e287fc483b6a254 |
| epics/auto-deploy-s6/prd.md | d9038d718b9a313855020e4bb1a3fed450680512 |

## 1. 결정 문장(ADR-0043 2절 머리, 원문)

> **결정**: 배포 차례를 Source `apps/web/scripts/release/` 의 배포 실행기(`runRelease`)가 쥐고, 바깥 세계(wrangler·브라우저·시계)는 포트(`ReleaseTarget`·`SmokeDriver`·`WatchProbe`·`Clock`) 뒤에 둔다. S6 는 release.json target 이 cloudflare-workers 인 병합 커밋에서 이 실행기의 진입점 `release:run` 을 부르고 종료 코드와 기록을 배포 리포트에 옮긴다. 시험 배포 대상은 같은 포트를 구현한 메모리 대역이다.

## 2. ADR-0043 2.1 이음매(원문)

> - 이음매는 명령 줄 하나다: `corepack pnpm --filter @crossfate/web release:run -- --merge-commit <sha> --merge-commit-at <ISO 8601> --approvals <수> --declared <이관 이름,…> --record <파일>`(6절). 종료 코드는 0(운영 반영 끝, 감시 통과)·1(중간 멈춤)·2(사전 점검 실패)·3(스스로 되돌림)·4(되돌림 실패)다. `--record` 파일은 기록 둘과 배포 리포트 줄을 담은 JSON 이다.
> - 단계만 따로 부르는 진입점도 같은 코드로 낸다: `release:doctor`(2.3), `release:build`(2.9), `release:migrate`(2.5 만). 하네스가 차례를 그대로 쥐고 이 단계 명령만 부르기로 해도 Source 코드는 같다.
> - 실행기는 stdin 을 읽지 않고 사람 입력을 기다리는 자리가 없다. `--approvals` 를 넘기지 않으면 사람 승인 기록 수는 0 이다.

## 3. ADR-0043 6절 공개 API 시그니처(원문 전문)

모두 새 심볼이다. `Clock` 은 ADR-0001 의 것이다(Source 에서 `rg "interface Clock"` 으로 찾아 import 한다). 운영 번들에 들지 않는다(`apps/web/scripts/`·`test-support/`). 시각 칸은 UTC `Z` 꼴 ISO 문자열이다.

```text
apps/web/release.config.json   // 비밀 아님. 값은 2.11 준비 2 에서 채운다
  { "productionOrigin": string, "previewOrigin": string, "previewEnv": "preview", "d1": { "production": string, "preview": string } }

apps/web/wrangler.jsonc   // env.preview 를 더한다(2.4). 운영 설정은 바꾸지 않는다

apps/web/package.json   // scripts
  "release:build"    // 2.9. 의존 없는 진입 스크립트 → install → cf:build
  "release:run"      // CLI run
  "release:doctor"   // CLI doctor
  "release:migrate"  // CLI migrate

apps/web/scripts/release/types.ts
  export type ReleaseStage = 'preview' | 'production'
  export type ReleaseStep = 'doctor' | 'build' | 'preview_deploy' | 'preview_smoke' | 'rewind_point' | 'migrate' | 'promote' | 'watch' | 'rollback'
  export const RELEASE_STEP_LABELS_KO: Record<ReleaseStep, string>
    // doctor '사전 점검', build '빌드', preview_deploy '미리보기 배포', preview_smoke '미리보기 스모크', rewind_point '되감기 지점 기록',
    // migrate '이관 적용', promote '운영 반영', watch '운영 감시', rollback '코드 되돌림'
  export type ReleaseOutcome = 'live' | 'halted' | 'self_rollback' | 'rollback_failed'
  export const RELEASE_OUTCOME_LABELS_KO: Record<ReleaseOutcome, string>   // '운영 반영 끝', '중간 멈춤', '스스로 되돌림', '되돌림 실패'
  export interface ReleaseConfig { productionOrigin: string; previewOrigin: string; previewEnv: string; d1: { production: string; preview: string } }
  export interface DeploymentInfo { versionId: string; commit: string | null }   // commit 은 버전 꼬리표의 병합 커밋 sha. 꼬리표가 없으면 null
  export interface ReleaseTarget {
    whoami(): Promise<boolean>                                           // wrangler 로그인 상태. throw 하지 않는다
    deployPreview(commit: string): Promise<{ versionId: string; url: string }>   // 미리보기 Worker 에 올린다. 운영에 닿지 않는다
    listPendingMigrations(stage: ReleaseStage): Promise<string[]>        // 미적용 이관 파일 이름, 번호 순
    applyMigrations(stage: ReleaseStage): Promise<{ ok: boolean; error: string | null }>   // 미적용 이관을 번호 순으로 적용. 실패하면 거기서 멈춘다. throw 하지 않는다
    recordRewindPoint(): Promise<string>                                 // 운영 D1 의 Time Travel 북마크. 읽지 못하면 throw
    activeDeployment(): Promise<DeploymentInfo>                          // 운영 활성 배포
    promote(commit: string): Promise<DeploymentInfo>                     // 빌드 산출물을 운영 Worker 에 올리고 활성으로 한다
    activate(versionId: string): Promise<void>                           // 그 버전을 운영 활성으로 한다(코드만). 실패하면 throw
  }   // 되감기 메서드가 없다(2.5)

apps/web/scripts/release/doctor.ts
  export type CredentialName = 'wrangler 인증' | '계정 id'
  export interface DoctorResult { ok: boolean; missing: CredentialName[] }   // missing 은 위 순서
  export function checkDeployCredentials(env: Readonly<Record<string, string | undefined>>, deps: { whoami(): Promise<boolean>; configAccountId: string | null }): Promise<DoctorResult>
  export function formatDoctor(result: DoctorResult): string[]   // ok 면 ['deploy_doctor ok'], 아니면 빠진 항목마다 'deploy_doctor missing=<이름>'

apps/web/scripts/release/preview-smoke.ts
  export type SmokeCheckId = 'home' | 'result' | 'checkout' | 'checkout_purchase_button'
  export const SMOKE_CHECK_LABELS_KO: Record<SmokeCheckId, string>   // '홈', '결과 화면', '결제 화면', '결제 화면 구매 버튼'
  export const CHECKOUT_PURCHASE_BUTTON_KEY: string                  // 결제 화면 구매 버튼의 data-ux-key 값(N절 TASK-0a)
  export interface PageObservation { status: number | null }         // null 은 응답 없음이나 출처 벗어남
  export interface SmokeObservations { home: PageObservation; result: PageObservation; checkout: PageObservation & { purchaseButtonVisible: boolean } }
  export interface SmokeCheck { id: SmokeCheckId; ok: boolean; detail: string }
  export function evaluateSmoke(observations: SmokeObservations): SmokeCheck[]   // 늘 넷, 위 순서. 2.4 판정
  export interface SmokeDriver { observe(baseUrl: string): Promise<SmokeObservations> }   // throw 하지 않는다. 실패는 관측값으로 낸다
  export function createBrowserSmokeDriver(): SmokeDriver            // Playwright. CI 에서 돌지 않는다

apps/web/scripts/release/watch.ts
  export const WATCH_WINDOW_MS = 600_000
  export const WATCH_INTERVAL_MS = 30_000
  export const WATCH_MAX_5XX_RATIO = 0.05
  export const WATCH_MIN_REQUESTS = 6
  export const WATCH_PATHS: readonly string[]                        // '/' 와 공개 경로 둘 이상(N절 TASK-0a)
  export interface WatchSample { at: string; path: string; status: number | null }
  export interface WatchProbe { get(url: string): Promise<number | null> }   // 상태 코드. 응답 없음은 null
  export interface WatchResult { requests: number; serverErrors: number; ratio: number; breached: boolean; breachedAt: string | null; endedAt: string }
  export function serverErrorRatio(samples: readonly WatchSample[]): number   // status 가 null 이거나 500 이상인 비율. 표본 0 이면 0
  export function watchProduction(deps: { probe: WatchProbe; clock: Clock; sleep(ms: number): Promise<void>; origin: string }): Promise<WatchResult>

apps/web/scripts/release/records.ts
  export const ON_TIME_LIMIT_SECONDS = 600
  export interface ReleaseDeployedRecord {
    record: 'release_deployed'; mergeCommit: string; mergeCommitAt: string; previewSmokePassedAt: string | null; prodLiveAt: string | null; finishedAt: string
    humanApprovals: number; outcome: ReleaseOutcome; on_time: 'yes' | 'no'; elapsedSeconds: number | null
    failedStep: string | null; failedCheck: string | null; reason: string | null        // failedStep·failedCheck 는 한국어 표지
    versionId: string | null; previousVersionId: string | null; rolledBackAt: string | null; rewindPoint: string | null
    steps: Array<{ step: ReleaseStep; endedAt: string }>; watch: { requests: number; serverErrors: number } | null
  }
  export type MigrationSequence = 'clean' | 'halted' | 'violation' | 'unbookmarked'
  export interface ReleaseMigrationRecord {
    record: 'release_migration_applied'; mergeCommit: string; rewindPoint: string | null; rewindPointAt: string | null
    pending: string[]; applied: string[]; failed: string | null; appliedAt: string | null
    declaredCount: number; declared: 'yes' | 'no'; sequence: MigrationSequence
  }
  export function onTime(record: Pick<ReleaseDeployedRecord, 'outcome' | 'humanApprovals' | 'mergeCommitAt' | 'prodLiveAt'>): 'yes' | 'no'
  export function migrationSequence(input: { rewindPoint: string | null; pending: readonly string[]; applied: readonly string[]; codeAlreadyLive: boolean }): MigrationSequence   // 2.7 순서
  export function formatRecordLine(record: ReleaseDeployedRecord | ReleaseMigrationRecord): string   // JSON 한 줄
  export function renderReleaseReport(deployed: ReleaseDeployedRecord, migration: ReleaseMigrationRecord | null): string[]   // 2.7 의 줄. '- <표지>: <값>' 꼴

apps/web/scripts/release/redact.ts
  export const SECRET_ENV_NAMES: readonly string[]   // ['CLOUDFLARE_API_TOKEN']
  export function redactSecrets(text: string, env: Readonly<Record<string, string | undefined>>): string   // 비밀 값이 든 자리를 '[redacted]' 로

apps/web/scripts/release/run.ts
  export const REQUIRED_BUILD_ENV: readonly string[]   // 2.9(N절 TASK-0a)
  export interface ReleaseInput { mergeCommit: string; mergeCommitAt: Date; declaredMigrations: readonly string[]; humanApprovals?: number }   // humanApprovals 기본 0
  export interface ReleaseDeps {
    target: ReleaseTarget; smoke: SmokeDriver; probe: WatchProbe; clock: Clock; sleep(ms: number): Promise<void>
    env: Readonly<Record<string, string | undefined>>; config: ReleaseConfig; configAccountId: string | null
    build(): Promise<void>; log(line: string): void
  }
  export interface ReleaseResult { exitCode: 0 | 1 | 2 | 3 | 4; deployed: ReleaseDeployedRecord; migration: ReleaseMigrationRecord | null; report: string[] }
  export function runRelease(input: ReleaseInput, deps: ReleaseDeps): Promise<ReleaseResult>
    // 2.2 차례. throw 하지 않는다. log 로 단계 줄과 기록 줄(release_migration_applied 는 이관 단계 끝에, release_deployed 는 맨 끝에 한 번)을 낸다
  export interface MigrateResult { exitCode: 0 | 1; migration: ReleaseMigrationRecord | null }
  export function runMigrateStep(input: Pick<ReleaseInput, 'mergeCommit' | 'declaredMigrations'>, deps: Pick<ReleaseDeps, 'target' | 'clock' | 'env' | 'log'>): Promise<MigrateResult>
    // 2.5 만. runRelease 가 같은 함수를 쓴다. 미적용 0건이면 exitCode 0·migration null

apps/web/scripts/release/cloudflare-target.ts
  export interface CommandRunner { run(command: string, args: readonly string[], options: { cwd: string; env: Readonly<Record<string, string | undefined>> }): Promise<{ code: number; stdout: string; stderr: string }> }
  export function createCloudflareReleaseTarget(options: { runner: CommandRunner; config: ReleaseConfig; env: Readonly<Record<string, string | undefined>>; cwd: string }): ReleaseTarget
  export function parsePendingMigrations(stdout: string): string[]
  export function parseBookmark(stdout: string): string   // 북마크가 없으면 throw

apps/web/scripts/release/agents-rules.ts
  export const AGENTS_RULES_DECIDED_ON = '2026-11-18'
  export const AGENTS_RETIRED_RULE: string   // main AGENTS.md 의 2026-09-25 규칙 문장 글자 그대로(N절 TASK-0a)
  export const AGENTS_RELEASE_RULES: readonly [string, string, string, string]
    // [0] 'release.json target 이 cloudflare-workers 인 에픽은 main 병합 뒤 S6 가 사용자 승인 없이 운영 D1 이관과 운영 배포를 잇는다.'
    // [1] 'S6 밖에서 손으로 도는 cf:deploy·d1:remote 는 사용자 승인 뒤에만 한다.'
    // [2] '새로 여는 에픽의 release.json 은 target 을 cloudflare-workers 로 적고 이관이 있으면 db_migrations 에 적는다.'
    // [3] '조기 중단 때는 release.json target 을 none 으로 돌려 사용자 승인 배포로 돌아간다.'
  export function checkAgentsRules(text: string): { retiredPresent: boolean; datePresent: boolean; missingRules: number[] }   // 공백을 접어 견준다

apps/web/scripts/release/cli.ts
  CLI: run --merge-commit <sha> --merge-commit-at <ISO 8601> [--approvals <수>] [--declared <이름,…>] [--record <파일>]   // 종료 코드 0·1·2·3·4(2.1)
  CLI: doctor                                                                                                      // 종료 코드 0·2. formatDoctor 줄을 낸다
  CLI: migrate --merge-commit <sha> [--declared <이름,…>] [--record <파일>]                                          // 종료 코드 0·1
  // --record 파일: { "deployed": ReleaseDeployedRecord | null, "migration": ReleaseMigrationRecord | null, "report": string[] }

AGENTS.md   // Source 루트. 2.8

// 시험 진입점(인수 시험이 쓴다)
apps/web/test-support/release.ts
  export interface ReleaseWorldOptions {
    activeCommit?: string                         // 배포 전 운영 활성 배포의 커밋. 기본 'before'
    pending?: readonly string[]                   // 운영 D1 미적용 이관. 기본 []
    failRewindPoint?: boolean                     // recordRewindPoint 가 throw
    failMigration?: string | null                 // 운영 D1 에서 이 이관이 적용에 실패
    smoke?: Partial<{ home: number | null; result: number | null; checkout: number | null; purchaseButtonVisible: boolean }>   // 미리보기 관측값. 기본 200·200·200·true
    prodStatus?: (path: string, round: number) => number | null   // 운영 반영 뒤 감시 요청의 응답. 기본 늘 200
    env?: Record<string, string | undefined>      // 기본은 CLOUDFLARE_API_TOKEN·CLOUDFLARE_ACCOUNT_ID 가 든 환경
    whoami?: boolean                              // 기본 false
    configAccountId?: string | null               // 기본 null
  }
  export interface FakeReleaseTarget extends ReleaseTarget {
    calls(): ReadonlyArray<{ method: keyof ReleaseTarget; stage: ReleaseStage | null; at: string }>
    previewDeploys(): number
    rewinds(): number                             // 운영 D1 되감기 횟수. ReleaseTarget 으로는 늘 0
  }
  export interface ReleaseTestWorld { target: FakeReleaseTarget; clock: Clock; deps: ReleaseDeps; input(overrides?: Partial<ReleaseInput>): ReleaseInput }
  export function createReleaseTestWorld(options?: ReleaseWorldOptions): ReleaseTestWorld
    // 대역 시계는 포트 호출·sleep 마다 앞으로 가서 단계 시각이 늘 커진다. input() 기본값: mergeCommit 'merge', declaredMigrations []

// 시험(비인수, 필수 게이트)
  it: 'release records never contain secrets'            // redactSecrets, 기록·리포트 줄에 토큰 값 없음
  it: 'release never applies migrations without a rewind point'   // recordRewindPoint 가 throw 면 applyMigrations 호출 0
  it: 'agents rules are present'                          // 루트 AGENTS.md 에 checkAgentsRules
  it: 'cloudflare target parses pending migrations and bookmark'  // parsePendingMigrations·parseBookmark 의 고정 출력
```

S4a 주(시험 파일 이름): ADR 는 비인수 시험 넷을 `apps/web/scripts/release/__tests__/release.test.ts` 한 파일로 적었다. 나란히 도는 구현 task 가 한 파일을 함께 고치지 않게 task 별 파일로 나눴다. `it` 이름은 ADR 그대로다. TASK-1 `release-records.test.ts`(첫째, 셋째), TASK-2 `release-run.test.ts`(둘째), TASK-3 `release-target.test.ts`(넷째). 셋째(agents rules)는 TASK-1 이 `release-agents.test.ts` 로 둔다.

## 4. 심볼별 상태와 채울 task

| 심볼(파일) | TASK-0a 가 두는 것 | 채우는 task |
|---|---|---|
| `types.ts` 전부 | 실제 값(라벨 두 표) | - |
| `preview-smoke.ts` | 라벨 표·`CHECKOUT_PURCHASE_BUTTON_KEY` 실제 값. `evaluateSmoke` 는 `[]`, `createBrowserSmokeDriver` 는 모든 관측이 null 인 드라이버(스텁) | TASK-1 |
| `watch.ts` | 상수 넷과 `WATCH_PATHS` 실제 값. `serverErrorRatio` 0, `watchProduction` 은 요청 0 인 결과(스텁) | TASK-1 |
| `doctor.ts` | `{ ok: false, missing: [] }`, `[]`(스텁) | TASK-1 |
| `records.ts` | `ON_TIME_LIMIT_SECONDS` 실제 값. 함수는 `'no'`·`'halted'`·`'{}'`·`[]`(스텁) | TASK-1 |
| `redact.ts` | `SECRET_ENV_NAMES` 실제 값. `redactSecrets` 는 받은 글 그대로(스텁) | TASK-1 |
| `agents-rules.ts` | 상수 셋 실제 값(`AGENTS_RETIRED_RULE` 은 main AGENTS.md 에서 옮김). `checkAgentsRules` 는 `{ retiredPresent: false, datePresent: false, missingRules: [0,1,2,3] }`(스텁) | TASK-1 |
| `run.ts` | `REQUIRED_BUILD_ENV` 실제 값. `runRelease`·`runMigrateStep` 은 빈 기록과 종료 코드 1(스텁) | TASK-2 |
| `cloudflare-target.ts`·`cli.ts` | 타입과 스텁(`parse*` 는 `[]`·`''`, target 메서드는 기본값, `main` 은 1) | TASK-3 |
| `release.config.json` | 실제 값(`productionOrigin` 은 wrangler routes 의 `https://crossfate.app`, 나머지는 5절 가정) | TASK-3(2.11 준비 뒤 운영자가 채운 값 확인) |
| `test-support/release.ts` | 실제 구현(모든 인수 TC 가 쓰는 시험 세계) | - |

## 5. S4a 가 Source 에서 본 값과 남은 확인 항목

본 값(`apps/web/wrangler.jsonc`·`package.json`·`AGENTS.md`, 2026-11-19 에픽 브랜치):

- Worker 이름 `crossfate`(release.json `project` 와 같다). D1 binding `DB`, `database_name` `crossfate-db`, `migrations_dir` `migrations`. `account_id` 칸은 없다(그래서 계정 id 는 환경 `CLOUDFLARE_ACCOUNT_ID` 에서 온다). `routes` 는 `crossfate.app`·`www.crossfate.app`(custom domain), `workers_dev` true, `triggers.crons` 있음, `keep_vars` true.
- `env.dev` 가 이미 있다(`crossfate-dev-db`, `routes` 비움, workers.dev 주소 `crossfate-dev.green5940.workers.dev`). ADR 의 `env.preview` 는 이 구조를 본떠 같은 꼴로 더한다.
- `cf:build` = `opennextjs-cloudflare build`, `cf:deploy` = `opennextjs-cloudflare build && opennextjs-cloudflare deploy`(**다시 빌드한다**), `d1:remote` = `wrangler d1 migrations apply crossfate-db --remote`. 그래서 운영 반영(`promote`)은 `cf:deploy` 가 아니라 빌드 없는 `opennextjs-cloudflare deploy` 를 불러야 한다(ADR 2.6).
- AGENTS.md 「배포」 절에 옛 규칙 문장이 두 곳 있다. 112행(「운영 적용은 사용자 승인 뒤 이 순서로 한다 …」)과 117행(「운영 배포(`cf:deploy`)와 운영 D1 반영(`d1:remote`)은 사용자 승인을 받은 뒤에 에이전트가 실행한다. 승인 없이 실행하지 않는다(2026-09-25 사용자 결정).」). 117행이 `AGENTS_RETIRED_RULE` 이고 112행은 TASK-1 이 같은 PR 에서 새 규칙에 맞게 고친다(ADR 2.8). 글자는 워커가 AGENTS.md 에서 그대로 옮긴다.

TASK-0a 가 Source·하네스에서 확인해 `impl/TASK-0a.md` 와 PR 본문에 (가)~(자) 한 줄씩 적는다(ADR N절 「TASK-0a 확인 항목」). 워커는 `~/.ai-config` 를 읽을 수 있다. 막혀 못 보면 「확인 못함」 과 까닭을 적는다.

- (가) `~/.ai-config/scripts/sdlc/s6.py`·`release_adapters.py` 의 cloudflare-workers 길이 지금 무엇을 부르는지: Source 진입점(`release:run`)을 부를 자리가 있는지, release.json `build`·`project`·`db_migrations`·`smoke` 를 어떻게 쓰는지, legal_pages·SEO 정적 검사가 OpenNext 산출물에서 서는지. 부를 자리가 없으면 `BLOCK_REASON=needs_human` 으로 멈추고 그 사실을 적는다(맞춰지기 전에는 epic root 를 main 에 병합하지 않는다).
- (나) `wrangler.jsonc` 의 Worker 이름·D1·`account_id`·`routes`·`triggers` 와 release.json `project` 가 Worker 이름과 같은지(위 본 값을 다시 확인).
- (다) `cf:build`·`cf:deploy`·`d1:remote` 가 실제로 도는 명령과 `cf:deploy` 가 다시 빌드하는지(위 본 값을 다시 확인).
- (라) lockfile 이 고정한 wrangler 판에서 쓸 명령과 출력 꼴: 미적용 이관 목록, 이관 적용(물음 없이), Time Travel 북마크 읽기, 활성 배포와 버전 꼬리표 읽기, 버전 되돌리기. `--help`·`--dry-run` 같은 읽기 명령만 쓴다. 원격을 건드리는 명령은 돌리지 않는다.
- (마) 운영 빌드가 읽는 빌드 값 목록과 지금 어디서 오는지(`REQUIRED_BUILD_ENV`), 사이트 주소 변수 이름(`getSiteOrigin` 이 읽는 환경 변수). `apps/web/.env.production`·`.env.example` 을 본다.
- (바) 결제 화면 구매 버튼의 `data-ux-key` 값(`ux.open_to_unlock.04.pay_button` 로 보인다. 확인한다)과 결제 주소 꼴, `scripts/smoke.mjs`·`smoke-lib.mjs` 에서 다시 쓸 수 있는 기동·입력 단계.
- (사) `WATCH_PATHS` 로 쓸 공개 경로(`/` 와 D1 을 읽는 경로 하나 이상).
- (아) main 의 AGENTS.md 에서 2026-09-25 규칙 문장 글자와 같은 규칙을 되풀이한 다른 문장(위 112행).
- (자) `apps/web/scripts/ops/*.ts` 를 돌리는 실행기(`ops-cli.ts` 와 `node-entry.test.ts` 가 보여 준다. 같은 꼴로 `scripts/release/cli.ts` 를 돈다), 배포 체크리스트 경로(`.planning/epics/auto-deploy-s6/deploy-checklist.md`).

## 6. ADR-0043 7절 CI 체크(원문 요지)

이 에픽은 새 CI job 을 두지 않는다. `.github/workflows/ci.yml` 의 CIC-0001(필수)·CIC-0002(비필수, 이름에 acceptance)를 쓴다.

> - CIC-0001 명령(이 순서로): `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`. 둘째가 인수 테스트를 뺀 꼴이다.
> - CIC-0002: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 뒤 업로드.
> - 전제: 시험은 네트워크·wrangler·Cloudflare 계정·브라우저·운영 D1·미리보기 D1 을 쓰지 않는다. `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID`·`GA4_MEASUREMENT_ID` 를 두 job 환경에 넣지 않는다. 시각은 대역 `Clock` 과 `sleep` 으로 옮긴다. 이관은 CI 에서 어느 D1 에도 적용하지 않는다.
