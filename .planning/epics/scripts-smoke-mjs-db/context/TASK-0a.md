# TASK-0a 설계 사본 (scripts-smoke-mjs-db)

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 ADR-0031 의 절과 테스트 계획 원문을 옮긴 사본이다. 인용 줄(`> `)은 원문 그대로다. 정본은 출처 파일이고 아래 해시로 낡았는지 대조한다.

## 1. 출처와 해시

| 출처(Product 경로) | git blob |
|---|---|
| decisions/adr/0031-smoke-test-markers.md | 262413e7d4656c0cd3669abef97b51504aa48c01 |
| epics/scripts-smoke-mjs-db/test-plan.md | 51e6444e3343ebe3697c11cc65504d41cf2ad02f |
| epics/scripts-smoke-mjs-db/prd.md | d34e6a611d86739b11ab2913c04c1e6a8a48398d |
| epics/scripts-smoke-mjs-db/analytics-spec.md | 4400000ff2d21eea40bd213fb0f8ef4c52676fe4 |

lite 경로(ADR-0028) 에픽이다. TASK-0b 가 없다. 인수 테스트 경로(`integration_test/acceptance/**`·`test/acceptance/**`)가 Product `pipeline.yaml` `owns.qa.source` 라 엔지니어 task TASK-0a 는 스텁·이관·표지 저장소·시험 도움 모듈만 쓰고, 인수 테스트(TC-001~009)는 QA task TASK-0d 가 TASK-0a 뒤에 쓴다. 이 파일 4절은 두 task 가 함께 읽는 TC 원문이다.

## 2. ADR-0031 사본

### 2.1 2절 결정 문장

> **결정**: 이관으로 표 `smoke_markers(result_id, marked_at, run_id)` 를 더하고, 개인 결과 행을 쓰는 모든 Store 메서드가 요청의 표지 헤더 토큰이 Worker 시크릿 `SMOKE_MARKER_TOKEN` 과 맞을 때만 그 결과 행과 같은 batch 에 표지 행을 쓰며, 연기 테스트는 모든 요청에 표지 헤더와 실행 아이디를 싣고 끝에 토큰으로 막힌 확인 경로로 표지 여부를 본 뒤 실행 요약 JSON 한 줄을 내고, 결과 수 운영 스크립트 둘(`conversion-rate`·`yearly-revisit`)은 표지된 결과를 빼고 뺀 수를 함께 내며, 과거분은 운영 스크립트가 배포 창 후보를 쓰지 않고 내고 운영자가 고른 목록에만 표지 행을 더한다.

### 2.2 2.1절 표와 표지 쓰기(이관과 저장소 몫)

> - 이관 `apps/web/migrations/<다음 번호>_smoke_markers.sql`: `create table smoke_markers (result_id text primary key, marked_at text not null, run_id text not null)`. 칸은 이 셋뿐이고 개인정보 열이 없다(A-scripts-smoke-mjs-db-10). 결과 표를 외래 키로 가리키지 않는다(ADR-0017 4절 C 와 같은 까닭, 파일 구현과 같게 서야 한다). 기존 표와 칸은 바꾸지 않는다. 칸 목록은 상수 `SMOKE_MARKER_COLUMNS` 다.
> - 결과 지우기(ADR-0017 `deleteResult`)는 표지 행을 지우지 않는다. 결과 행이 없으면 어느 결과 수에도 들지 않고(PRD N절), 표지 행이 남아야 연기 테스트가 지운 결과도 끝 확인에서 「표지 있음」 으로 읽힌다. 남는 표지 행에는 결과 아이디·시각·실행 아이디만 있다.

### 2.3 6절 공개 API 시그니처(원문 전체)

> 경로 머리와 디렉터리 가정은 ADR-0016 6절과 같다. `Clock`·`parseIsoWithOffset`·`formatKst` 는 ADR-0001 6절, `D1Database`·`D1PreparedStatement` 는 기존 포트(`apps/web/lib/db/d1.ts`), `Period`·`ratePercent`·`PersonalResultRow`·`LuckDeepPurchaseRow`·`ConversionResult`·`formatConversion` 은 ADR-0018 6절, `YearlyRevisitResult`·`WeeklyViewRow`·`formatYearlyRevisit`·`ResultCreatedSource` 는 ADR-0008 6절이다.

```text
apps/web/migrations/<다음 번호>_smoke_markers.sql   // 번호는 머지 때 마지막 번호 다음
  create table smoke_markers (result_id text primary key, marked_at text not null, run_id text not null);

apps/web/server/smoke-marker/marker.ts
  export const SMOKE_TOKEN_HEADER = 'x-crossfate-smoke-token'
  export const SMOKE_RUN_HEADER = 'x-crossfate-smoke-run'
  export const SMOKE_MARKER_SECRET_ENV = 'SMOKE_MARKER_TOKEN'   // Worker 시크릿 이름이자 연기 테스트 환경 변수 이름
  export const SMOKE_MARKER_MIN_SECRET_LENGTH = 32
  export const SMOKE_RUN_ID_PATTERN: RegExp   // /^[A-Za-z0-9._-]{1,64}$/
  export const SMOKE_MARKER_COLUMNS: readonly ['result_id', 'marked_at', 'run_id']
  export interface SmokeMarker { runId: string }
  export function tokenMatches(given: string, secret: string): Promise<boolean>   // SHA-256 다이제스트를 XOR 로 모아 견줌
  export function resolveSmokeMarker(headers: Headers, secret: string | null): Promise<SmokeMarker | null>   // 2.1 판정 1~3. 거짓이면 null. 토큰 헤더가 있는데 거부하면 로그 한 줄(값 없이)

apps/web/server/smoke-marker/smoke-marker-source.ts   // next/headers 와 런타임 환경을 읽는 유일한 곳. 시험은 vi.mock
  export function getSmokeMarkerSecret(): string | null   // SMOKE_MARKER_TOKEN. 비었으면 null
  export function getRequestSmokeMarker(): Promise<SmokeMarker | null>   // resolveSmokeMarker(await headers(), getSmokeMarkerSecret())

apps/web/server/smoke-marker/smoke-marker-store.ts
  export interface SmokeMarkerStore {
    listMarkedResultIds(): Promise<ReadonlySet<string>>   // smoke_markers.result_id 전부
    findUnmarked(resultIds: readonly string[]): Promise<string[]>   // 받은 순서로, 표지 행이 없는 아이디만
    addMarkers(resultIds: readonly string[], runId: string, now: Date): Promise<{ added: number }>   // 한 batch, on conflict (result_id) do nothing. 결과 표를 쓰지 않는다
  }
  export function getSmokeMarkerStore(): SmokeMarkerStore   // apps/web/lib/db/index.ts 의 store() 가 고른 구현 위
  export function createD1SmokeMarkerStore(db: D1Database): SmokeMarkerStore   // 시험은 sqliteD1()
  export function createFileSmokeMarkerStore(dir: string): SmokeMarkerStore   // 로컬 파일 저장소와 같은 파일. 표지가 없던 옛 파일은 빈 목록
  export function smokeMarkerInsertStatement(db: D1Database, resultId: string, marker: SmokeMarker, now: Date): D1PreparedStatement   // 결과 insert 와 같은 db.batch 에 넣는 문장

// 기존 Store 의 개인 결과 쓰기. 메서드 이름과 기록 타입은 가정이고 TASK-0a 가 실제 이름으로 이 줄을 고친다(선택 인자 marker 를 더하는 꼴은 유지)
apps/web/lib/db/types.ts
  interface Store { createResult(record: ResultRecord, marker?: SmokeMarker | null): Promise<void> }   // marker 가 있으면 D1 은 결과 insert + smokeMarkerInsertStatement 를 한 db.batch 호출로, 파일은 같은 동기 쓰기로. 없으면 지금 SQL 그대로
apps/web/server/smoke-marker/result-row-writers.ts
  export const RESULT_ROW_WRITERS: readonly string[]   // 개인 결과 행을 쓰는 서버 액션·route 의 모듈 경로. TASK-0a 가 모두 채운다. 각 호출부는 getRequestSmokeMarker() 값을 Store 쓰기에 넘긴다

apps/web/server/smoke-marker/handle-check.ts
  export const SMOKE_MARKER_CHECK_ENDPOINT = '/api/smoke-markers/check'
  export const SMOKE_MARKER_CHECK_MAX_IDS = 200
  export type SmokeMarkerCheckResult = { status: 200; unmarked: string[] } | { status: 400 } | { status: 404 } | { status: 500 }
  export interface SmokeMarkerCheckDeps { store: SmokeMarkerStore; secret: string | null }
  export function handleSmokeMarkerCheck(request: Request, deps?: SmokeMarkerCheckDeps): Promise<SmokeMarkerCheckResult>   // 2.3 순서. 토큰·시크릿 판정이 거짓이면 저장소를 부르지 않고 404. deps 를 빼면 get* 기본값
apps/web/app/api/smoke-markers/check/route.ts
  export async function POST(request: Request): Promise<Response>   // 200 은 JSON { unmarked }, 그 밖은 빈 본문과 그 상태 코드

apps/web/server/metrics/smoke-exclusion.ts
  export const RESULT_COUNT_SCRIPTS: readonly ['conversion-rate', 'yearly-revisit']   // TASK-0a 가 더 찾으면 더한다
  export const SMOKE_MARKER_READ_COLUMNS: { smoke_markers: readonly ['result_id'] }
  export function excludeSmokeMarked<T extends { id: string }>(rows: readonly T[], marked: ReadonlySet<string>): { kept: T[]; excluded: T[] }
  export interface MarkedConversionResult { conversion: ConversionResult; excludedMarked: number }   // excludedMarked 는 기간 안 표지 결과 수
  export function computeConversionExcludingMarked(results: readonly PersonalResultRow[], purchases: readonly LuckDeepPurchaseRow[], period: Period, marked: ReadonlySet<string>): MarkedConversionResult   // 2.4. orphanPaid 는 전체 결과 목록 기준
  export function formatMarkedConversion(result: MarkedConversionResult): string[]   // formatConversion 의 줄 + '뺀 표지 결과 수: n', 끝 JSON 에 excludedMarked
  export interface MarkedYearlyRevisitResult { revisit: YearlyRevisitResult; excludedMarked: number }   // excludedMarked 는 kstYear 2026 표지 결과 수
  export function computeYearlyRevisitExcludingMarked(results: ReadonlyArray<{ id: string; createdAt: Date }>, rows: readonly WeeklyViewRow[], marked: ReadonlySet<string>): MarkedYearlyRevisitResult
  export function formatMarkedYearlyRevisit(result: MarkedYearlyRevisitResult, ranAt: Date): string[]

apps/web/server/metrics/smoke-run-check.ts
  export interface SmokeRunSummary { kind: 'smoke_run_summary'; runId: string; baseUrl: string; resultIds: string[]; unmarkedResultIds: string[] | null; markerCheck: 'ok' | 'skipped' | 'failed' }
  export function parseSmokeRunSummary(text: string): SmokeRunSummary   // 마지막 smoke_run_summary JSON 줄. 없거나 꼴이 틀리면 throw
  export type LeakBucket = 'none' | '1_2' | '3_or_more'
  export interface SmokeRunCheckResult { runId: string; checked: number; missingFromResults: number; unmarked: number; unmarkedResultIds: string[]; leak: LeakBucket }
  export function checkSmokeRun(summary: SmokeRunSummary, existingResultIds: ReadonlySet<string>, marked: ReadonlySet<string>): SmokeRunCheckResult
  export function formatSmokeRunCheck(result: SmokeRunCheckResult, checkedAt: Date): string[]   // 끝 JSON {"record":"smoke_run_checked",…}

apps/web/server/metrics/smoke-backfill.ts
  export const DEPLOY_WINDOW_MS: number   // 30 * 60 * 1000
  export const BACKFILL_RUN_ID_PREFIX = 'backfill-'
  export function backfillRunId(now: Date): string   // 'backfill-' + YYYYMMDDTHHmmssZ
  export function parseDeployTimes(text: string): Date[]   // 줄마다 parseIsoWithOffset. # 줄·빈 줄 무시. 꼴 오류면 throw
  export function inDeployWindow(createdAt: Date, deploys: readonly Date[]): boolean   // 어떤 t 에 대해 t <= createdAt < t + DEPLOY_WINDOW_MS
  export interface SettledPurchaseTargetSource { listSettledTargetIds(): Promise<ReadonlySet<string>> }   // purchases.target_id where settled = 1. 상품·환불 무관
  export function getSettledPurchaseTargetSource(): SettledPurchaseTargetSource
  export function createD1SettledPurchaseTargetSource(db: D1Database): SettledPurchaseTargetSource
  export interface UnmarkedResultWindow { resultId: string; window: 'in' | 'out' }
  export interface BackfillCandidates { period: Period; deployCount: number; resultIds: string[]; unmarked: UnmarkedResultWindow[]; unmarkedResults: number; unmarkedInWindow: number; windowSharePercent: number | null }   // unmarked 는 기간 안 표지 없는 개인 결과 전부(만든 시각 순), 후보와 상관없이
  export function selectBackfillCandidates(results: ReadonlyArray<{ id: string; createdAt: Date }>, settledTargetIds: ReadonlySet<string>, marked: ReadonlySet<string>, deploys: readonly Date[], period: Period): BackfillCandidates   // 2.6 후보와 MET-02 값
  export function formatCandidateList(candidates: BackfillCandidates): string   // # 머리 줄 + 한 줄에 아이디 하나
  export function parseCandidateList(text: string): string[]
  export function formatBackfillCandidates(candidates: BackfillCandidates): string[]   // 사람이 읽는 줄, 결과마다 {"record":"unmarked_result","resultId":…,"window":…}, 끝 JSON {"record":"unmarked_result_summary",…}
  export interface BackfillApplyResult { runId: string; appliedAt: Date; listed: number; skippedMissing: number; added: number }
  export interface BackfillApplyDeps { results: ResultCreatedSource; markers: SmokeMarkerStore }
  export function applyBackfill(listText: string, deps: BackfillApplyDeps, now: Date): Promise<BackfillApplyResult>
    // 2.6 적용 갈래 전부. parseCandidateList → results.listResultsCreated() 에 없는 아이디는 skippedMissing → markers.addMarkers(남은 아이디, backfillRunId(now), now) 한 번. 결과 표와 다른 표는 쓰지 않는다
  export function formatBackfillApply(result: BackfillApplyResult): string[]

apps/web/scripts/ops/smoke-marker-check.ts
  CLI 인자: --summary <파일>   // 출력 formatSmokeRunCheck. 종료 코드 0(표지 없는 결과 0), 2(하나 이상), 1 실패
apps/web/scripts/ops/backfill-smoke-markers.ts
  CLI 인자: --from <ISO 8601 + 오프셋> --to <ISO 8601 + 오프셋> --deploys <파일> [--out <파일>]   // 후보 내기. 저장소에 쓰지 않는다. 종료 코드 0·1
  CLI 인자: --apply <목록 파일>   // applyBackfill(파일 글, 운영 저장소 기본값, 지금 시각). 목록의 아이디에만 표지 행. 종료 코드 0·1. 두 꼴을 섞으면 1
apps/web/scripts/ops/conversion-rate.ts   // 인자·종료 코드 그대로. 출력 formatMarkedConversion
apps/web/scripts/ops/yearly-revisit.ts    // 인자·종료 코드 그대로. 출력 formatMarkedYearlyRevisit. --record 는 뺀 뒤 수

scripts/smoke-lib.mjs   // 이미 있는 연기 테스트 순수 도우미 모듈(ADR-0015). 아래를 더한다. 브라우저·네트워크를 직접 부르지 않는다
  export function isLocalDevTarget(baseUrl: string): boolean   // URL 호스트 이름이 정확히 'localhost' 나 '127.0.0.1'
  export function newSmokeRunId(now: Date, randomHex: string): string   // 'smoke-' + YYYYMMDDTHHmmssZ + '-' + 6자 16진수
  export function smokeMarkerHeaders(token: string | null, runId: string): Record<string, string>   // 토큰이 없으면 {}
  export function smokeBrowserContextOptions(token: string | null, runId: string): { extraHTTPHeaders: Record<string, string> }   // browser.newContext 인자. 값은 smokeMarkerHeaders 그대로
  export function resultIdFromUrl(url: string): string | null   // '/result/<id>' 꼴(로캘 앞마디·질의·조각 무시)이면 id, 아니면 null
  export function formatSmokeRunSummary(summary: SmokeRunSummary): string   // JSON 한 줄
  export function guardSmokeTarget(options: { baseUrl: string; token: string | null }): { ok: true } | { ok: false; exitCode: 2; line: string }
    // 2.2 대상 막기. 토큰이 비었고(null·'') 로컬이 아니면 ok false, line 은 'smoke_marker_token_missing base_url=<origin>'
  export function finishSmokeRun(options: { baseUrl: string; token: string | null; runId: string; resultIds: readonly string[]; stepsExitCode: 0 | 1; fetch: typeof fetch; log: (line: string) => void }): Promise<{ exitCode: 0 | 1; summary: SmokeRunSummary; requests: number }>
    // 2.2 끝 확인. 토큰이 있고 아이디가 하나 이상이면 확인 경로 POST 한 번(두 헤더). 마지막 log 줄이 formatSmokeRunSummary(summary). requests 는 fetch 호출 수
scripts/smoke-lib.d.mts   // 위 export 의 타입 선언. TS 시험이 .mjs 를 import 해도 typecheck 가 선다
  // SmokeRunSummary 타입도 여기서 따로 선언한다. 꼴은 apps/web/server/metrics/smoke-run-check.ts 의 같은 이름 타입과 글자까지 같다(scripts/ 는 apps/web/ 을 import 하지 않는다. 두 선언은 구조가 같아 서로 넘겨도 typecheck 가 선다)
scripts/smoke.mjs   // 저장소 뿌리 기준(ADR-0015). playwright 스크립트 꼴과 인자 그대로, 토큰은 환경 변수 SMOKE_MARKER_TOKEN
  // export 없음. 2.2 의 자리에서 guardSmokeTarget → newSmokeRunId → smokeBrowserContextOptions·resultIdFromUrl → finishSmokeRun 을 부른다

apps/web/test-support/smoke-marker.ts   // 시험 도움 모듈. 운영 번들에 들지 않는다
  export function countingD1(db: D1Database): D1Database & { batchCalls(): number; runCalls(): number }   // AC-scripts-smoke-mjs-db-001 의 「한 번의 batch 호출」 관측
  export function createPersonalResultViaRequest(options: { db: D1Database; secret: string | null; headers: Readonly<Record<string, string>>; writer?: string }): Promise<{ status: number; resultId: string | null }>
    // RESULT_ROW_WRITERS 의 호출부(기본은 첫 항목)를 그 헤더·시크릿으로 실제로 부른다. smoke-marker-source 를 대체해 헤더·시크릿만 넣고 판정은 실제 resolveSmokeMarker 를 쓴다
```

### 2.4 7절 CI 체크 요지

- CIC-0001(필수, job `cic-0001-local-gates`) 명령 다섯: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`. 로컬 게이트(`ultra.config.json` `gates`)와 순서·글자가 같다.
- CIC-0002(비필수, job `cic-0002-acceptance`) 테스트 명령: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`. 원문: 「테스트 계획의 자동 TC(AC-scripts-smoke-mjs-db-001~008 을 덮는 widget·integration TC)는 모두 경로에 `test/acceptance` 나 `integration_test/acceptance` 가 드는 곳에 둔다 … 경로에 `acceptance` 디렉터리가 없는 곳에 둔 TC 는 CIC-0001 에서 돌아 red 일 때 모든 task PR 을 막는다.」
- 원문: 「`SMOKE_MARKER_TOKEN` 은 두 job 환경에 넣지 않는다. 시크릿이 필요한 TC 는 시험 안에서 32자 이상 고정 시험 값을 deps·대체 모듈로 넘긴다.」
- 원문: 「AC-scripts-smoke-mjs-db-004 TC 는 CIC-0002 에서 `scripts/smoke.mjs` 를 Node 프로세스로 띄운다. 대상 막기가 `launch()` 앞이라 브라우저 실행 파일은 필요 없지만 모듈 머리의 playwright import 는 풀려야 하므로 CIC-0002 의 1(`pnpm install`)이 playwright 패키지를 설치해야 한다.」

### 2.5 N절이 TASK-0a 에 맡긴 확인 항목(원문)

> Source 를 읽지 못해 가정으로 둔 것(S4a TASK-0a 가 확인해 이 절에 적는다): 개인 결과 행을 쓰는 Store 메서드 이름과 기록 타입, 그 메서드를 부르는 서버 액션·route 전부(`RESULT_ROW_WRITERS`), 결과 표 이름과 결과 insert 가 지금 단일 `run()` 인지 batch 인지, 런타임 시크릿을 서버 액션에서 읽는 방법, `scripts/smoke.mjs` 의 위치·인자·결과 생성 단계와 각 단계에서 결과 아이디를 읽는 길(궁합·초대·그룹 흐름 포함), 연기 테스트가 지우는 결과 단계(776-783행)가 `deleteResult` 를 거치는지, 미리보기 판의 D1 바인딩, `apps/web/migrations/` 마지막 번호, main 의 CIC-0002 에 리포트 단계가 있는지, `scripts/ops/`·`server/metrics/` 에 결과 표를 세는 다른 스크립트가 있는지, 체크리스트 경로.

ADR 파일은 Product 소유라 워커가 고치지 않는다. 확인 결과는 PR 본문 대응표와 `.planning/epics/scripts-smoke-mjs-db/impl/TASK-0a.md` 에 적는다.

## 3. S4a 계획 세션이 Source(epic root HEAD `ae6cc422`)에서 본 값

TASK-0a 가 원격 epic root 에서 다시 확인한다. 다르면 대응표에 이유와 함께 적는다.

| 항목 | 본 값 | 근거 |
|---|---|---|
| 결과 저장 메서드 | `Store.saveReading(input: BirthInput, nickname?: string): Promise<StoredReading>`. ADR 의 `createResult(record, marker?)` 는 이것이다. 선택 인자는 `saveReading(input, nickname?, marker?)` 꼴로 더한다 | `apps/web/lib/db/types.ts:57`, `apps/web/lib/store.ts:14` |
| 결과 표 | `readings(id, nickname, input, created_at)` | `apps/web/lib/db/d1.ts:104` |
| 결과 insert | D1 단일 `prepare(...).bind(...).run()`, 파일은 `file.ts:102` 동기 쓰기 | `apps/web/lib/db/d1.ts:99-109` |
| 결과 지우기 | `Store.deleteReading(id)`, D1 은 `result_reactions`·`matches`·`readings` 세 문장 한 batch | `apps/web/lib/db/d1.ts:121-132` |
| 개인 결과 행을 쓰는 호출부(후보) | `lib/birth-submit.ts` `submitReading`(62행)·`submitMatch`(85행, 초대받은 사람 결과), `app/actions.ts` `pickGender` → `lib/genderPick.ts` `addGenderReading`(75행), `server/groups/result-creator.ts`(64행). `scripts/qa/seed-fixtures.ts` 는 요청 경로가 아니라 뺀다 | `rg -n "saveReading" apps/web` |
| 이관 마지막 번호 | `0008_result_reactions.sql` → 새 이관은 `0009_smoke_markers.sql` | `apps/web/migrations/` |
| D1 바인딩 | 맨 위 `crossfate-db`, `env.dev` 의 `crossfate-dev-db`. 미리보기 판 전용 바인딩은 보지 못했다(미리보기 판이 맨 위 바인딩, 곧 운영 D1 을 쓰는지 TASK-0a 가 확인) | `apps/web/wrangler.jsonc:37,58-66` |
| `scripts/smoke.mjs` | 916행. `parseSmokeArgs(process.argv)` 149행, 인자 오류 `process.exit(2)` 152행, 영어판 모드 `process.exit(await runGlobalMode(...))` 155행, 기존 모드 `browser.newPage()` 336행, 결과 만들기 뒤 `waitForURL("**/result/**")` 424·609·712·854행, 궁합 `**/match/**` 493행, 지우기 뒤 `**/deleted` 884행, `stranger` 문맥 898행, 끝 `process.exit(summary.exitCode)` 916행. ADR 의 「776-783행」 은 판이 바뀌어 지금 884행 근처다 | `scripts/smoke.mjs` |
| `scripts/smoke-lib.mjs` | export 18개(`parseSmokeArgs`·`summarizeResults` 등). `.d.mts` 는 아직 없다 | `scripts/smoke-lib.mjs` |
| playwright | 루트 `package.json` devDependencies `playwright ^1.63.0` 이라 CIC-0002 `pnpm install` 이 설치한다 | `package.json:24` |
| CIC-0002 리포트 단계 | 이미 있다(`--reporter=json --outputFile.json=acceptance-report.json`, `ultra-acceptance-report` 업로드). `if-no-files-found: ignore`·`retention-days: 14` 라 ADR 의 `warn` 과 다르지만 ADR 7절 「main 에 이미 있으면 이 에픽은 workflow 를 바꾸지 않는다」 를 따른다 | `.github/workflows/ci.yml:83-95` |
| 결과 수를 세는 운영 스크립트 | `conversion-rate`(conversion-source 의 `listPersonalResults`)·`yearly-revisit`(`ResultCreatedSource`). 다른 `scripts/ops/*` 는 구매·열람·반응·SEO 를 센다. `server/home/reading-count-source.ts` 는 홈 화면 결과 수라 PRD 범위(이용자 화면을 바꾸지 않음) 밖 | `apps/web/scripts/ops/`, `apps/web/server/metrics/` |
| 앞 에픽 시험의 출력 통째 비교 | `apps/web/scripts/ops/__tests__/conversion-rate.test.ts` 는 끝 JSON 을 `toMatchObject` 로 견준다. `integration_test/acceptance/fortune-calendar/yearly-revisit.test.ts` 는 끝 JSON 이 있는지와 기록 행만 본다. `integration_test/acceptance/result-expectation-gap/ops-conversion.test.ts` 는 바뀌지 않는 `formatConversion` 을 부른다. 통째 비교(`toEqual`)는 보지 못했다 | 각 파일 |
| 시험 DB | `apps/web/lib/__tests__/sqliteD1.ts`(이관을 번호 순으로 적용) | 파일 |
| 테스트 계획이 부르는 기존 심볼 | `parsePeriod`·`ratePercent`(`apps/web/server/metrics/period.ts:16,29`), `createD1PurchaseStore`(`apps/web/server/purchases/d1-purchase-store.ts:106`), `createD1ConversionSource`(`apps/web/server/metrics/conversion-source.ts`), `createD1ResultCreatedSource`(`apps/web/server/metrics/result-created-source.ts:28`). `LUCK_DEEP_AMOUNT` 는 앱 코드 export 가 아니라 앞 에픽 인수 시험 도우미 `integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts` 의 export 다. 이 에픽 TC 는 그 도우미를 import 해 쓴다 | Grep |
| 타입 검사 범위 | 루트 `tsconfig.json` 은 `apps/web` 등 패키지만 참조한다. 저장소 뿌리 `integration_test/`·`test/`·`scripts/` 는 `corepack pnpm typecheck` 대상이 아니다 | `tsconfig.json`, `apps/web/tsconfig.json` |

## 4. 테스트 계획 원문

### 4.1 1절 공통 규칙

> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
> - 시험 시크릿: `TEST_SECRET` 은 테스트 파일 안 고정 문자열 `crossfate-acceptance-smoke-secret-0123456789`(44자)다. 운영 시크릿·CI 환경 값을 쓰지 않는다(ADR-0031 7절 전제). `SHORT_SECRET` 은 `TEST_SECRET` 의 앞 31자다.
> - 실행 아이디: `RUN_A` = `smoke-20261114T120000Z-a1b2c3`, `RUN_B` = `smoke-20261114T130000Z-d4e5f6`. 둘 다 `SMOKE_RUN_ID_PATTERN` 에 맞는다.
> - 표지 헤더: `markerHeaders(token, runId)` 는 테스트 파일 안 도우미이고 `{ [SMOKE_TOKEN_HEADER]: token, [SMOKE_RUN_HEADER]: runId }` 를 낸다. 헤더 이름을 문자열로 다시 적지 않고 6절 상수를 쓴다.
> - 시험 DB: 기존 대역 `sqliteD1()`(이 에픽 이관까지 적용)이다. TC 마다 새로 만든다. batch·run 호출 수는 `countingD1(db)` 로 센다.
> - 결과·구매 넣기: 개인 결과는 기존 결과 저장 메서드(6절 `createResult`, TASK-0a 가 고친 실제 이름)를 표지 인자 없이 불러 넣고, 만든 시각은 그 메서드가 받는 기록 값으로 정한다. luck-deep 구매는 기존 구매 저장소(`createD1PurchaseStore`, ADR-0001)의 메서드로 넣는다. 결제 확인 행의 `amount` 는 기존 가격 상수 `LUCK_DEEP_AMOUNT` 다(테스트 결제 기준 999 보다 크다, result-expectation-gap TC-020 과 같다). 표지는 `createD1SmokeMarkerStore(db).addMarkers(ids, runId, now)` 로 넣는다.
> - 결과 표 읽기: 결과 아이디·만든 시각은 ADR-0008 `ResultCreatedSource` 의 D1 구현으로 읽는다. 결과 표 전체 스냅숏(행 수와 각 행 값)은 `select * from <결과 표> order by 1` 로 읽는다. 결과 표 이름은 ADR-0018 전환 대조가 읽는 개인 결과 표이고 TASK-0a 가 ADR-0031 N절에 적는 이름이다. `smoke_markers` 는 `select result_id, marked_at, run_id from smoke_markers order by result_id` 로 읽는다.
> - 시각: 모든 시각은 오프셋을 붙인 ISO 문자열로 만든다. 테스트는 `TZ` 를 정하지 않는다. 시각 견줌은 `Date#getTime()` 으로 한다.
> - 연기 테스트 대상 주소: 원격은 `https://smoke-target.test` 다(`.test` 는 풀리지 않는 이름이라 실수로 네트워크에 나가도 닿지 않는다). 로컬은 `http://localhost:3000`·`http://127.0.0.1:3000` 이다.
> - 확인 경로 대역(`markerCheckDouble`): 테스트 파일 안 도우미이고 `finishSmokeRun` 에 넣는 `fetch` 다. 받은 요청마다 메서드·주소·헤더·본문을 기록한다. `POST <대상>/api/smoke-markers/check` 에는 설정한 `unmarked` 목록으로 200 `{ "unmarked": [...] }` 를 답하거나(설정에 따라) 404 를 답한다. 그 밖의 주소는 시험 실패로 throw 한다. `scripts/smoke.mjs` 는 playwright 브라우저 스크립트라 전체 흐름에 `fetch` 를 넣을 수 없다(ADR-0031 2.2). 그래서 연기 테스트 TC 는 브라우저 몫과 나눈 표지 함수를 부르고 결과 아이디 목록은 TC 가 직접 넣는다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다(공통 머리에서 다른 task 의 값을 견주지 않는다).

결과 저장 메서드 `saveReading` 은 만든 시각을 인자로 받지 않는다(지금 시각을 쓴다). 만든 시각을 정해야 하는 TC(005·007)는 기존 시험처럼 `insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)` 로 행을 넣는다(`apps/web/test-support/legacy-results.ts:28`, `apps/web/scripts/ops/__tests__/conversion-rate.test.ts:15` 선례). 이것은 S4a 의 읽기이고 대응표에 적는다.

### 4.2 4절 실행 환경(원문)

> - 테스트 루트: integration TC(001~008)는 `integration_test/acceptance/scripts-smoke-mjs-db/`, widget TC(009)는 `test/acceptance/scripts-smoke-mjs-db/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 ADR-0031 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
> - 실행기: vitest. integration TC 파일은 머리에 `// @vitest-environment node`, widget TC 파일은 `// @vitest-environment jsdom` 을 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - `scripts/smoke-lib.mjs` 는 저장소 뿌리 파일을 그대로 import 한다(타입은 `scripts/smoke-lib.d.mts`). `scripts/smoke.mjs` 는 import 하지 않는다(모듈 최상위에서 브라우저를 띄운다). TC-scripts-smoke-mjs-db-004 의 CLI 프로세스는 `process.execPath` 로 띄우고 작업 디렉터리는 저장소 뿌리다. 대상 막기가 브라우저 띄우기 앞이라 브라우저 실행 파일은 필요 없지만 모듈 머리의 playwright import 는 풀려야 한다. CIC-0002 의 `pnpm install` 이 playwright 패키지를 설치한다는 전제(ADR-0031 7절)에 기대고 `playwright install` 은 돌리지 않는다. import 가 풀리지 않으면 프로세스가 2 가 아닌 코드로 끝나 이 TC 가 red 다(통과로 넘기지 않는다).
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다. 한쪽만 red 면 시간대 의존 결함이다.
> - 시험 DB: `sqliteD1()`(이 에픽 이관까지). TC-scripts-smoke-mjs-db-001 대조는 같은 대역에서 `smoke_markers` 를 drop 한 db 다. 파일 저장소 구현은 AC 가 batch 호출을 묻지 않아 이 계획에서 돌리지 않는다.
> - 시크릿·환경 값: `SMOKE_MARKER_TOKEN`·`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 CI job 환경에 넣지 않는다. 시크릿이 필요한 TC 는 1절 `TEST_SECRET` 을 인자·대체 모듈로 넘긴다. TC-scripts-smoke-mjs-db-004 의 CLI 프로세스는 `SMOKE_MARKER_TOKEN` 을 빼거나 비운 환경으로만 띄운다.
> - 외부 호출: 운영 저장소·운영 Worker·GA4 에 닿지 않는다. 연기 테스트 TC 는 `finishSmokeRun` 에 주입한 `fetch` 대역만 쓴다. CLI 프로세스는 브라우저를 띄우기 전에 멈추는 경우만 띄운다. 브라우저 흐름 전체(`scripts/smoke.mjs` 를 앱 서버에 돌리기)는 CI 에서 돌리지 않는다.
> - 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다.

### 4.3 TC 원문(2절 전부)

> ### TC-scripts-smoke-mjs-db-001 맞는 토큰 요청은 개인 결과 행 하나와 표지 행 하나를 한 batch 호출로 쓴다
> verifies: AC-scripts-smoke-mjs-db-001; oracle: integration
>
> - 전제: `RESULT_ROW_WRITERS` 가 비어 있지 않은지 먼저 본다. 쓰는 곳마다 새 `db = countingD1(sqliteD1())`. 시크릿 `TEST_SECRET`, 헤더 `markerHeaders(TEST_SECRET, RUN_A)`.
> - 동작: `RESULT_ROW_WRITERS` 의 쓰는 곳마다 부르기 전 `batchCalls()`·`runCalls()` 와 결과 표·`smoke_markers` 행 수를 적고 `createPersonalResultViaRequest({ db, secret: TEST_SECRET, headers, writer })` 를 부른다. 대조로 `drop table smoke_markers` 를 한 새 db 에서 첫 쓰는 곳으로 같은 요청을 한 번 더 부른다.
> - 관측 결과: 쓰는 곳마다 `resultId` 가 null 이 아니고 결과 표 행이 1 늘며 그 아이디 행이 있다. `smoke_markers` 행이 정확히 1 늘고 그 행이 `result_id` = `resultId`, `run_id` = `RUN_A` 이며 `marked_at` 이 `ResultCreatedSource` 가 낸 그 결과의 `createdAt` 과 같은 시각이다. 그 요청 동안 `batchCalls()` 가 정확히 1 늘었다(결과 insert 와 표지 insert 가 한 batch 다). 대조 db 에서는 표지 insert 가 실패해 결과 표 행 수가 늘지 않는다(같은 batch 라 결과 insert 도 되돌려진다). 대조가 결과 행을 남기면 이 TC 를 `skip` 으로 green 만들지 않고 ADR-0031 2.1 의 같은 batch 결정 위반으로 본다.
>
> ### TC-scripts-smoke-mjs-db-002 토큰이 없거나 틀리거나 시크릿이 없으면 결과는 생기고 표지 행은 0 이며 응답과 SQL 이 헤더 없는 요청과 같다
> verifies: AC-scripts-smoke-mjs-db-002; oracle: integration
>
> - 전제: 경우마다 새 `db = countingD1(sqliteD1())` 이고 쓰는 곳은 `RESULT_ROW_WRITERS` 의 첫 항목이다. 기준 경우 (0): 시크릿 `TEST_SECRET`, 헤더 없음. 견줄 경우 넷: (가) 시크릿 `TEST_SECRET`, 헤더 없음과 같은 조건에서 실행 아이디 헤더만 `RUN_A`, (나) 시크릿 `TEST_SECRET`, 토큰 `TEST_SECRET` 의 마지막 글자 하나를 바꾼 값(길이 같음)과 `RUN_A`, (다) 시크릿 null, 토큰 `TEST_SECRET` 과 `RUN_A`, (라) 시크릿 `SHORT_SECRET`, 토큰 `SHORT_SECRET` 과 `RUN_A`(ADR-0031 2.1 판정 1, 짧은 시크릿은 없는 것). 서버 로그(`console.log`·`console.warn`·`console.error`)를 대역으로 모은다.
> - 동작: 경우마다 `createPersonalResultViaRequest({ db, secret, headers })` 를 부르고 그 동안의 `batchCalls()`·`runCalls()` 를 적는다. 대조로 (+) 시크릿 `TEST_SECRET`, `markerHeaders(TEST_SECRET, RUN_A)` 도 부른다.
> - 관측 결과: (가)~(라) 모두 `status` 가 (0) 의 `status` 와 같고 `resultId` 가 null 이 아니며 결과 표 행이 1 늘고 `smoke_markers` 행이 0 이다. 네 경우의 `batchCalls()`·`runCalls()` 증가량이 (0) 과 같다(표지가 없으면 지금 SQL 을 지금 방식으로 낸다). (+) 는 `smoke_markers` 행이 1 이다(표가 있고 쓰는 곳이 표지를 넘긴다는 것을 보여 거짓 통과를 막는다). 모은 로그 어디에도 `TEST_SECRET`·`SHORT_SECRET` 과 (나) 의 토큰 문자열이 없다(ADR-0031 2.1 거부 로그는 값 없이 남긴다).
>
> ### TC-scripts-smoke-mjs-db-003 결과 하나가 표지 없이 남으면 연기 테스트가 실행 요약을 내고 0 이 아닌 코드로 끝난다
> verifies: AC-scripts-smoke-mjs-db-003; oracle: integration
>
> - 전제: 실제 `scripts/smoke-lib.mjs` 를 import 한다(`scripts/smoke.mjs` 는 import 하지 않는다. 4절). 실행 아이디는 `runId = newSmokeRunId(new Date('2026-11-14T21:00:00+09:00'), 'a1b2c3')` 다. 연기 테스트가 결과 둘을 만든 뒤 이동한 주소 둘 `https://smoke-target.test/result/r-smoke-1`·`https://smoke-target.test/en/result/r-smoke-2?from=birth#top` 을 `resultIdFromUrl` 로 읽어 「모든 아이디」 목록을 만든다. 경우 넷: (가) 확인 경로가 `unmarked: ['r-smoke-2']` 로 답하고(표지를 쓰지 않은 결과 하나) 기존 단계는 모두 통과(`stepsExitCode: 0`), (나) 대조: `unmarked: []`, `stepsExitCode: 0`, (다) 대조: 확인 경로가 404, `stepsExitCode: 0`, (라) 대조: `unmarked: []`, `stepsExitCode: 1`(기존 단계 하나 실패). `log` 는 줄을 모으는 대역이다.
> - 동작: (0) `resultIdFromUrl` 을 위 두 주소와 `https://smoke-target.test/birth` 로 부르고 `smokeBrowserContextOptions` 를 `(TEST_SECRET, runId)`·`(null, runId)` 로 부른다. (1) 경우마다 `finishSmokeRun({ baseUrl: 'https://smoke-target.test', token: TEST_SECRET, runId, resultIds: 모든 아이디, stepsExitCode, fetch: markerCheckDouble, log })` 를 부른다.
> - 관측 결과: (0) 차례로 `r-smoke-1`·`r-smoke-2`·null 이다. `(TEST_SECRET, runId)` 의 `extraHTTPHeaders` 가 `{ [SMOKE_TOKEN_HEADER]: TEST_SECRET, [SMOKE_RUN_HEADER]: runId }` 와 깊게 같고 `smokeMarkerHeaders(TEST_SECRET, runId)` 와도 같다(브라우저 문맥의 모든 요청에 두 헤더가 붙는 근거, ADR-0031 2.2). `(null, runId)` 는 `{}` 다. (가) 반환 `exitCode` 가 0 이 아니다. 모은 로그의 마지막 줄이 JSON 한 줄이고 그 값이 `kind` `smoke_run_summary`, `runId` 가 `SMOKE_RUN_ID_PATTERN` 에 맞고 `smoke-20261114T120000Z-a1b2c3` 이며, `resultIds` 가 모든 아이디(차례 그대로 `r-smoke-1`·`r-smoke-2`), `unmarkedResultIds` 가 `['r-smoke-2']`, `markerCheck` 가 `ok` 다. 반환 `summary` 가 그 JSON 과 같고 그 줄이 `formatSmokeRunSummary(summary)` 와 글자 그대로 같다. 대역이 받은 요청이 확인 경로 `POST https://smoke-target.test/api/smoke-markers/check` 정확히 하나이고(반환 `requests` 1) 두 헤더가 있으며 토큰 헤더가 `TEST_SECRET`, 실행 아이디 헤더가 그 `runId` 이고 본문 `resultIds` 가 모든 아이디와 같다. GA4 수집 주소(`google-analytics.com`·`googletagmanager.com`)로 간 요청이 0 이다. (나) `exitCode` 가 0 이고 요약의 `unmarkedResultIds` 가 `[]`, `markerCheck` 가 `ok` 다. (다) `exitCode` 가 0 이 아니고 요약의 `markerCheck` 가 `failed` 다. (라) `exitCode` 가 0 이 아니고 마지막 로그 줄이 여전히 요약 JSON 이며 `markerCheck` 가 `ok` 다(기존 단계 실패가 요약을 막지 않는다).
>
> ### TC-scripts-smoke-mjs-db-004 표지 토큰 없이 원격 주소를 대상으로 하면 요청 0건으로 멈춘다
> verifies: AC-scripts-smoke-mjs-db-004; oracle: integration
>
> - 전제: 실제 `scripts/smoke-lib.mjs` 를 import 한다. 요청을 세는 `fetch` 대역(부르면 수를 세고 reject). 원격 주소 셋: `https://smoke-target.test`, `http://192.168.0.10:3000`, `https://crossfate-preview.example.workers.dev`. 실행 아이디는 TC-003 과 같은 `runId` 다.
> - 동작: (1) 원격 주소마다 `token: null` 과 `token: ''` 로 `guardSmokeTarget({ baseUrl, token })` 을 부른다. (2) 같은 원격 주소 첫째로 CLI 를 실제 프로세스로 띄운다. 명령 둘: 기존 모드 `process.execPath scripts/smoke.mjs https://smoke-target.test`(위치 인자)와 영어판 모드 `process.execPath scripts/smoke.mjs --eu-uk --base-url https://smoke-target.test`. 환경은 지금 환경에서 `SMOKE_MARKER_TOKEN` 을 뺀 것과 `SMOKE_MARKER_TOKEN=''` 로 둔 것 둘이라 프로세스는 넷이다. 제한 시간은 30초. (3) 대조: `http://localhost:3000`·`http://127.0.0.1:3000` 에 `token: null` 로 `guardSmokeTarget` 을 부르고 `finishSmokeRun({ baseUrl, token: null, runId, resultIds: ['r-local-1'], stepsExitCode: 0, fetch: counter, log })` 를 부른다. (4) `isLocalDevTarget` 을 `http://localhost:8787`·`http://127.0.0.1:3000`·`http://localhost.evil.test`·`https://127.0.0.1.nip.io`·`https://smoke-target.test` 로 부른다.
> - 관측 결과: (1) 모든 경우 `ok` 가 false, `exitCode` 가 2 이고 `line` 이 `smoke_marker_token_missing base_url=<그 주소의 origin>` 이다. (2) 네 프로세스 모두 종료 코드가 2 이고 표준 오류에 `smoke_marker_token_missing base_url=https://smoke-target.test` 줄이 있으며 제한 시간 안에 끝난다. 표준 출력에 기존 모드 첫 단계 줄(`[1] 랜딩`)이 없다(브라우저를 띄워 요청하기 전에 멈췄다). 인자 오류 줄(`--base-url 이 필요합니다`·`모드 플래그`·`알 수 없는 인자`)도 없다(같은 종료 코드 2 의 다른 원인이 아니라는 대조). (3) `guardSmokeTarget` 이 두 주소 모두 `{ ok: true }` 다. `finishSmokeRun` 은 `exitCode` 0, 대역 `fetch` 호출 수와 반환 `requests` 가 0, 요약의 `unmarkedResultIds` 가 null 이고 `markerCheck` 가 `skipped` 다(로컬 대상은 막지 않는다는 대조). (4) 차례로 true·true·false·false·false 다.
>
> ### TC-scripts-smoke-mjs-db-005 결과 수 스크립트 둘이 표지된 결과를 분모와 분자에서 빼고 뺀 수를 함께 낸다
> verifies: AC-scripts-smoke-mjs-db-005; oracle: integration
>
> - 전제: `RESULT_COUNT_SCRIPTS` 에 `conversion-rate`·`yearly-revisit` 이 있는지 먼저 본다. 기간 S = `2026-11-02T00:00:00+09:00`, E = `2026-11-09T00:00:00+09:00`. `sqliteD1()` 에 결과 c01~c10 을 `2026-11-03T12:00:00+09:00` 부터 한 시간 간격으로 넣는다(모두 기간 안이고 KST 2026년 안이다. 기간 밖 결과는 두지 않는다, ADR-0031 2.4). c08·c09·c10 에 `addMarkers(['c08','c09','c10'], RUN_A, 2026-11-03T23:00:00+09:00)`. 결제 확인 luck-deep 구매를 c01(표지 없음)과 c10(표지됨)에 하나씩 단다. 나머지 결과에는 구매가 없다. 재열람 행(`WeeklyViewRow`)은 빈 목록이다.
> - 동작: `marked = await createD1SmokeMarkerStore(db).listMarkedResultIds()`. 전환 대조: `src = createD1ConversionSource(db)` 로 `m = computeConversionExcludingMarked(await src.listPersonalResults(), await src.listLuckDeepPurchases(), parsePeriod(S, E), marked)` 와 `formatMarkedConversion(m)` 을 부른다. 해 단위 재열람: `ResultCreatedSource` 의 결과 목록으로 `y = computeYearlyRevisitExcludingMarked(results, [], marked)` 와 `formatMarkedYearlyRevisit(y, 2026-11-14T21:00:00+09:00)` 을 부른다. 대조로 `smoke_markers` 를 비운 같은 db 에서 두 계산을 다시 하고 `computeConversion` 도 부른다.
> - 관측 결과: `marked` 가 `{c08, c09, c10}` 이다. 전환 대조는 `m.conversion.results` 7, `convertedResults` 1, `ratePercent` 가 `ratePercent(1, 7)` 과 같고 `orphanPaid` 0, `m.excludedMarked` 3 이다. 출력 줄에 `뺀 표지 결과 수: 3` 이 정확히 한 줄 있고 마지막 줄 JSON 의 `results` 7, `convertedResults` 1, `excludedMarked` 3 이다. 해 단위 재열람은 결과 수(ADR-0008 `YearlyRevisitResult` 의 분모 칸)가 7, `y.excludedMarked` 3 이고 출력 줄에 `뺀 표지 결과 수: 3` 이, 마지막 줄 JSON 에 `excludedMarked` 3 이 있다. 대조(표지 표 빔)는 전환 대조 `results` 10, `convertedResults` 2, `excludedMarked` 0 이고 `conversion` 이 `computeConversion(…같은 입력…)` 과 깊게 같다. 해 단위 재열람 분모가 10, `excludedMarked` 0 이다(표지 표가 비면 이 에픽 전과 같은 수, A-scripts-smoke-mjs-db-07). `RESULT_COUNT_SCRIPTS` 에 둘 밖의 이름이 있으면 그 스크립트마다 같은 저장소에서 결과 수 7·뺀 표지 결과 수 3 단언을 이 TC 에 더한다.
>
> ### TC-scripts-smoke-mjs-db-006 표지 점검은 실행 요약에서 결과 표에 있고 표지 없는 아이디만 센다
> verifies: AC-scripts-smoke-mjs-db-006; oracle: integration; observes: EVT-scripts-smoke-mjs-db-01
>
> - 전제: `sqliteD1()` 에 결과 `r-a`·`r-b` 를 넣고 `r-a` 에만 표지(`RUN_A`)를 단다. `r-x` 는 결과 표에 없다. 요약 글 `text` 는 연기 테스트 출력처럼 사람이 읽는 줄 둘 뒤에 실제 `scripts/smoke-lib.mjs` 의 `formatSmokeRunSummary({ kind: 'smoke_run_summary', runId: RUN_A, baseUrl: 'https://smoke-target.test', resultIds: ['r-a', 'r-b', 'r-x'], unmarkedResultIds: null, markerCheck: 'failed' })` 한 줄을 둔 것이다. 연기 테스트가 쓰는 줄(`scripts/smoke-lib.mjs`)을 점검 스크립트(`apps/web/server/metrics/smoke-run-check.ts`)가 그대로 읽는지가 이 TC 로 함께 드러난다(두 `SmokeRunSummary` 선언은 따로다, ADR-0031 6절).
> - 동작: `summary = parseSmokeRunSummary(text)`, `existing` = `ResultCreatedSource` 결과 아이디 집합, `marked = listMarkedResultIds()` 로 `r = checkSmokeRun(summary, existing, marked)` 와 `formatSmokeRunCheck(r, 2026-11-14T21:30:00+09:00)` 을 부른다. 따로 `checkSmokeRun` 을 표지 없는 아이디가 0·2·3 개인 합성 요약과 집합으로 부른다. `parseSmokeRunSummary` 를 요약 줄이 없는 글과 `smoke_run_summary` 줄의 JSON 이 깨진 글로 부른다.
> - 관측 결과: `r.unmarked` 1, `r.unmarkedResultIds` `['r-b']`, `r.missingFromResults` 1, `r.checked` 3, `r.runId` `RUN_A`, `r.leak` `1_2` 다. 출력 마지막 줄이 JSON 한 줄이고 `record` 가 `smoke_run_checked`, `runId`·`checked`·`missingFromResults`·`unmarked`·`unmarkedResultIds`·`leak` 이 `r` 과 같다(EVT-scripts-smoke-mjs-db-01 의 기록이다). 그 JSON 의 키가 이 일곱 개뿐이다. 합성 경우의 `leak` 이 차례로 `none`·`1_2`·`3_or_more` 다(criteria.json 조기 중단이 `3_or_more` 를 센다). 두 잘못된 글에서 `parseSmokeRunSummary` 가 throw 한다.
>
> ### TC-scripts-smoke-mjs-db-007 과거분 후보는 배포 창 안이고 결제 확인 구매가 없는 결과만 담고 아무것도 쓰지 않는다
> verifies: AC-scripts-smoke-mjs-db-007; oracle: integration; observes: EVT-scripts-smoke-mjs-db-02
>
> - 전제: 배포 시각 T1 = `2026-11-05T10:00:00+09:00`, T2 = `2026-11-06T15:00:00+09:00`. 배포 파일 글은 `# 운영 배포` 줄, 빈 줄, T1 줄, T2 줄이다. 기간 S = `2026-11-01T00:00:00+09:00`, E = `2026-11-10T00:00:00+09:00`. `sqliteD1()` 에 결과 다섯: `w1` = T1 + 5분, `w2` = T2 + 29분 59초, `w3` = T1 + 10분(결제 확인 luck-deep 구매를 단다), `o1` = T1 + 30분 정각(창 끝은 제외), `o2` = T1 − 1분. 표지는 없다. `DEPLOY_WINDOW_MS` 가 1800000 인지 먼저 본다.
> - 동작: 결과 표·`purchases`·`smoke_markers` 스냅숏(행 수와 각 행 값)과 `countingD1` 의 쓰기 호출 수를 적는다. `deploys = parseDeployTimes(글)`, `c = selectBackfillCandidates(<ResultCreatedSource 결과 목록>, await createD1SettledPurchaseTargetSource(db).listSettledTargetIds(), await createD1SmokeMarkerStore(db).listMarkedResultIds(), deploys, parsePeriod(S, E))`, `lines = formatBackfillCandidates(c)`, `list = formatCandidateList(c)` 를 부른다. 다시 스냅숏을 읽는다. 따로 `parseDeployTimes` 를 오프셋 없는 ISO 줄 하나가 섞인 글로 부른다.
> - 관측 결과: `deploys` 가 T1·T2 두 시각이다. `c.resultIds` 가 `['w1', 'w2']`(만든 시각 순)이고 `c.deployCount` 2 다. `c.unmarked` 가 다섯 결과를 만든 시각 순으로 담고 `w1`·`w2`·`w3` 이 `in`, `o1`·`o2` 가 `out` 이다. `c.unmarkedResults` 5, `c.unmarkedInWindow` 3, `c.windowSharePercent` 가 `ratePercent(3, 5)` 와 같다. `lines` 가운데 JSON 줄은 `record` `unmarked_result` 줄 다섯(결과마다 하나, 키는 `record`·`resultId`·`window` 셋뿐이고 `window` 가 위와 같다)과 마지막 줄 `record` `unmarked_result_summary` 하나이고, 요약 줄의 `candidates` 2, `unmarkedResults` 5, `unmarkedInWindow` 3 이다(EVT-scripts-smoke-mjs-db-02 의 기록이다). `parseCandidateList(list)` 가 `['w1', 'w2']` 다. 부른 뒤 스냅숏 셋이 부르기 전과 같고 그 동안 쓰기(insert·update·delete 를 담은 batch·run) 호출이 0 이다. 오프셋 없는 줄이 섞인 글은 `parseDeployTimes` 가 throw 한다.
>
> ### TC-scripts-smoke-mjs-db-008 과거분 적용은 목록의 두 아이디에만 표지 행을 더하고 결과 표를 바꾸지 않는다
> verifies: AC-scripts-smoke-mjs-db-008; oracle: integration
>
> - 전제: TC-scripts-smoke-mjs-db-007 의 저장소(`db = countingD1(sqliteD1())`)와 그 TC 의 `list` 글(아이디 `w1`·`w2`). 적용 시각 `now` = `2026-11-14T22:00:00+09:00`. `BACKFILL_RUN_ID_PREFIX` 가 `backfill-` 인지 먼저 본다. 적용 의존 `deps` = `{ results: <ResultCreatedSource 의 D1 구현(db)>, markers: createD1SmokeMarkerStore(db) }`.
> - 동작: 결과 표·`purchases` 스냅숏과 `batchCalls()`·`runCalls()` 를 적는다. 적용 갈래 전체를 `r1 = await applyBackfill(list, deps, now)` 로 부르고 그 동안 `batchCalls()` 증가량과 결과 표·`purchases` 에 닿은 쓰기 호출 수를 적는다. `formatBackfillApply(r1)` 을 부른다. 같은 목록으로 `r2 = await applyBackfill(list, deps, now)` 를 한 번 더 부른다. 따로 TC-007 과 같은 저장소를 새 db 에 만들고 결과 표에 없는 아이디 `r-gone` 을 한 줄 더한 목록 글로 `applyBackfill` 을 부른다.
> - 관측 결과: `backfillRunId(now)` 가 `/^backfill-\d{8}T\d{6}Z$/` 에 맞고 `backfill-20261114T130000Z` 다. `r1` 이 `runId` = `backfillRunId(now)`, `appliedAt` 이 `now` 와 같은 시각, `listed` 2, `skippedMissing` 0, `added` 2 다. 첫 적용의 batch 호출 증가량이 1 이다. `smoke_markers` 가 정확히 두 행이고 `result_id` 가 `w1`·`w2`, `run_id` 가 `backfillRunId(now)`, `marked_at` 이 `now` 와 같은 시각이다. `w3`·`o1`·`o2` 의 표지 행은 없다. 결과 표와 `purchases` 의 행 수와 각 행 값이 적용 전 스냅숏과 같다. `r2` 는 `added` 0 이고 `smoke_markers` 가 그대로 두 행이다(`on conflict (result_id) do nothing`). `formatBackfillApply(r1)` 마지막 줄이 JSON 한 줄이고 `added` 2 를 담는다. `r-gone` 이 섞인 목록은 `listed` 3, `skippedMissing` 1, `added` 2 이고 `smoke_markers` 에 `r-gone` 행이 없다.
>
> ### TC-scripts-smoke-mjs-db-009 표지 판에서도 결과 화면·결제 구획의 기존 GA4 이벤트가 앞 에픽 정의 그대로 나간다
> verifies: AC-scripts-smoke-mjs-db-002; oracle: widget; observes: EVT-scripts-smoke-mjs-db-03, EVT-scripts-smoke-mjs-db-04; baseline: green
>
> - 전제: AC-scripts-smoke-mjs-db-002 의 「지금처럼」 가운데 이용자가 받는 화면 쪽 회귀다. 이 에픽은 GA4 이벤트를 바꾸지 않으므로 쓰자마자 green 이다. GA4 대역, 유형 키, `TypeSeenStore` 대역, `now`, jsdom 주소는 e2-e3-54-23 테스트 계획 TC-e2-e3-54-23-022 와 같다. 결제 진입은 TC-e2-e3-54-23-018 의 진입점 `followLuckDeepEntryForTest` 를 국내 판매 갈래(`KR`, 판매 열림, 구매 없음)로 쓴다.
> - 동작: `<ResultViewTracker typeKey={K} store={store} now={now} />` 를 한 번 렌더한다. GA4 대역을 다시 놓고 `obs.anchor` 가 `checkout_section` 인 결과 하나로 `followLuckDeepEntryForTest` 를 부른다.
> - 관측 결과: 첫 렌더 뒤 `result_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ type_key: K, type_changed: 'false' }` 다(EVT-scripts-smoke-mjs-db-03). 진입을 따라간 뒤 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다(EVT-scripts-smoke-mjs-db-04). 두 경우 모두 이벤트 이름·매개변수 어디에도 `smoke`·`SMOKE_TOKEN_HEADER`·`SMOKE_RUN_HEADER` 문자열이 없다(표지는 이용자 화면에 드러나지 않는다, PRD 5절).

TC-009 의 GA4 대역·진입점은 e2-e3-54-23 인수 시험(`test/acceptance/e2-e3-54-23/` 아래 TC-e2-e3-54-23-018·022)에 있는 것을 그대로 쓴다. 그 파일을 열어 같은 준비를 옮긴다.

### 4.4 테스트 계획 N절에서 진입 웨이브가 지킬 것(원문)

> - TC-scripts-smoke-mjs-db-001 의 drop 대조는 시험 대역 `sqliteD1()` 의 `batch` 가 한 트랜잭션이라는 전제에 기댄다(운영 D1 은 문서로 확인됨, ADR-0031 2.1). 대역이 트랜잭션이 아니라 대조가 결과 행을 남기면 구현이 아니라 대역 문제일 수 있으니 TASK-0b 가 먼저 대역 성질을 확인하고 N절에 적는다. 이 단언을 `skip` 으로 넘기지 않는다.
> - 덮지 못하는 몫(받아들인 빈틈): … 연기 테스트가 결과를 하나만 만들면 「결과 둘」 을 운영 실행에서 볼 수 없으니 TASK-0b 가 상류 확인으로 올린다(ADR-0031 3절 리스크의 결과 아이디 모으기와 같은 확인 항목).

lite 라 TASK-0b 가 없다. TASK-0b 몫(인수 테스트 작성과 대역 성질 확인)은 QA task TASK-0d 가 맡고 결과 생성 단계 수 확인은 TASK-0a 대응표가 맡는다.
