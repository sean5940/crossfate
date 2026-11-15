# TASK-0a 설계 사본 (scripts-smoke-mjs-db-i2)

TASK-0a 가 따르는 ADR-0038 6절 원문 전부와 N절 「TASK-0a 확인 항목」 원문, S4a 가 Source 에서 본 값, 스텁이 TC 를 어디서 실패시키는지다. 인용 줄(`> `)은 원문 그대로다. 구현 task 몫 ADR 절은 [TASK-1.md](./TASK-1.md)·[TASK-2.md](./TASK-2.md), 테스트 계획 공통 규칙은 [TASK-0d.md](./TASK-0d.md) 에 있다.

| 출처(Product 경로) | git blob |
|---|---|
| decisions/adr/0038-smoke-marker-finish.md | fb54273c43ec6b9a1aa9929f850e26b37cded223 |
| epics/scripts-smoke-mjs-db-i2/test-plan.md | 7f86a76127e794d6dbc4caaf942f9276f8218f41 |
| epics/scripts-smoke-mjs-db-i2/prd.md | 1b96a324a2ec470bccd0cfa8d4f5cc4cec963b99 |

## 1. ADR-0038 6절 공개 API 시그니처(원문 전부)

> ADR-0031 6절의 심볼은 아래에 적지 않은 것은 시그니처 그대로다(경로·이름·인자·반환). 이 증분이 그 스텁을 구현한다: `RESULT_COUNT_SCRIPTS`·`SMOKE_MARKER_READ_COLUMNS`·`excludeSmokeMarked`·`computeConversionExcludingMarked`·`formatMarkedConversion`·`computeYearlyRevisitExcludingMarked`·`formatMarkedYearlyRevisit`(`apps/web/server/metrics/smoke-exclusion.ts`), `parseSmokeRunSummary`·`checkSmokeRun`·`formatSmokeRunCheck`(`smoke-run-check.ts`), `smoke-backfill.ts` 전부, `apps/web/scripts/ops/` 의 `smoke-marker-check.ts`·`backfill-smoke-markers.ts`·`conversion-rate.ts`·`yearly-revisit.ts`. `Period`·`ratePercent`·`parseIsoWithOffset`·`formatKst`·`ResultCreatedSource`·`D1Database` 는 ADR-0031 6절이 가리키는 곳 그대로다. 아래는 바뀌거나 새로 생기는 것만이다.

```text
apps/web/server/smoke-marker/marker.ts
  export const BACKFILL_RUN_ID_PREFIX = 'backfill-'   // 새로 여기 둔다. smoke-backfill.ts 의 같은 이름 export 는 이 값을 다시 내보낸다(값 그대로)
  export function resolveSmokeMarker(headers: Headers, secret: string | null): Promise<SmokeMarker | null>
    // 시그니처 그대로. 판정 3 에 「실행 아이디가 BACKFILL_RUN_ID_PREFIX 로 시작하지 않는다」 를 더한다(거부 로그 reason=run_id)

apps/web/server/smoke-marker/smoke-marker-store.ts
  export interface SmokeMarkerRow { resultId: string; runId: string }
  export interface SmokeMarkerStore {
    listMarkedResultIds(): Promise<ReadonlySet<string>>   // 그대로
    findUnmarked(resultIds: readonly string[]): Promise<string[]>   // 그대로
    addMarkers(resultIds: readonly string[], runId: string, now: Date): Promise<{ added: number }>   // 그대로
    listMarkers(resultIds: readonly string[]): Promise<SmokeMarkerRow[]>   // 새로. 받은 아이디 가운데 표지 행이 있는 것, 받은 순서. 읽는 칸 result_id·run_id
    removeBackfillMarkers(resultIds: readonly string[]): Promise<{ removed: string[] }>
      // 새로. 한 db.batch, 아이디마다 delete … where result_id = ?1 and substr(run_id, 1, 9) = 'backfill-'. 실제로 지운 아이디를 받은 순서로. 빈 목록이면 저장소를 부르지 않고 { removed: [] }. 다른 표를 읽거나 쓰지 않는다
  }
  // createD1SmokeMarkerStore·createFileSmokeMarkerStore·getSmokeMarkerStore·smokeMarkerInsertStatement 는 그대로이고 두 구현이 새 메서드를 함께 가진다

apps/web/server/metrics/smoke-run-check.ts
  export interface SmokeRunSummary { kind: 'smoke_run_summary'; runId: string; baseUrl: string; resultIds: string[]; unmarkedResultIds: string[] | null; markerCheck: 'ok' | 'skipped' | 'failed'; aborted?: true }
    // aborted 칸을 더한다. 중단된 실행에만 있다
  export function parseSmokeRunSummary(text: string): SmokeRunSummary   // 그대로. aborted 가 true 가 아닌 값이면 꼴 오류로 throw
  export type SmokeCheckMode = 'summary' | 'window'
  export interface SmokeRunWindow { from: Date; to: Date }
  export const RUN_WINDOW_TAIL_MS: number   // 15 * 60 * 1000
  export interface SmokeRunCheckResult { mode: SmokeCheckMode; runId: string | null; aborted: boolean | null; window: SmokeRunWindow | null; checked: number; missingFromResults: number; unmarked: number; unmarkedResultIds: string[]; leak: LeakBucket }
    // mode·aborted·window 를 더하고 runId 를 string | null 로 넓힌다. LeakBucket 그대로
  export function checkSmokeRun(summary: SmokeRunSummary, existingResultIds: ReadonlySet<string>, marked: ReadonlySet<string>): SmokeRunCheckResult
    // 시그니처 그대로. mode 'summary', aborted = summary.aborted === true, window null
  export function inRunWindow(createdAt: Date, window: SmokeRunWindow): boolean   // from <= createdAt < to + RUN_WINDOW_TAIL_MS
  export function checkSmokeWindow(results: ReadonlyArray<{ id: string; createdAt: Date }>, marked: ReadonlySet<string>, window: SmokeRunWindow, runId?: string | null): SmokeRunCheckResult
    // mode 'window', aborted null, missingFromResults 0, checked 는 창 안 결과 수, unmarkedResultIds 는 창 안 표지 없는 결과를 만든 시각 순. from > to 면 throw
  export function formatSmokeRunCheck(result: SmokeRunCheckResult, checkedAt: Date): string[]
    // 시그니처 그대로. 사람이 읽는 줄에 '중단된 실행: 예|아니오'(window 모드는 '점검 창: <from>~<to> + 15분'), 끝 JSON 칸은 2.3 의 열 개

apps/web/server/metrics/smoke-backfill.ts
  export interface BackfillRemoveResult { listed: number; removed: number; removedResultIds: string[]; skippedSmokeRun: string[]; skippedUnmarked: string[] }
  export function removeBackfill(listText: string, markers: SmokeMarkerStore): Promise<BackfillRemoveResult>
    // 2.5 순서. parseCandidateList → 중복 제거 → listMarkers → backfill- 표지만 removeBackfillMarkers 한 번. listed 는 중복을 뺀 목록 수
  export function formatBackfillRemove(result: BackfillRemoveResult): string[]   // 사람이 읽는 줄, 끝 JSON {"record":"smoke_marker_removed",…}
  // 그 밖(DEPLOY_WINDOW_MS·backfillRunId·parseDeployTimes·inDeployWindow·SettledPurchaseTargetSource·selectBackfillCandidates·formatCandidateList·parseCandidateList·formatBackfillCandidates·applyBackfill·formatBackfillApply 와 그 타입)은 ADR-0031 6절 그대로

apps/web/scripts/ops/smoke-marker-check.ts
  CLI 인자: --summary <파일>   // 그대로
  CLI 인자: --window --from <ISO 8601 + 오프셋> --to <ISO 8601 + 오프셋> [--run-id <실행 아이디>]   // 새로. checkSmokeWindow. 종료 코드 0·2·1. 두 모드를 섞거나 둘 다 없으면 1
apps/web/scripts/ops/backfill-smoke-markers.ts
  CLI 인자: --from … --to … --deploys <파일> [--out <파일>]   // 그대로
  CLI 인자: --apply <목록 파일>   // 그대로
  CLI 인자: --remove <목록 파일>   // 새로. removeBackfill(파일 글, 운영 저장소 기본값). 종료 코드 0·1. 다른 모드 인자와 섞으면 1

scripts/smoke-lib.mjs
  export function formatSmokeRunSummary(summary: SmokeRunSummary): string
    // 그대로. aborted 가 true 면 markerCheck 뒤에 "aborted":true 를 붙이고, 아니면 1증분과 글자까지 같은 줄
  export function finishSmokeRun(options: { baseUrl: string; token: string | null; runId: string; resultIds: readonly string[]; stepsExitCode: 0 | 1; fetch: typeof fetch; log: (line: string) => void; aborted?: boolean; abortOnCheckFailure?: boolean }): Promise<{ exitCode: 0 | 1; summary: SmokeRunSummary; requests: number }>
    // aborted·abortOnCheckFailure 를 더한다. 둘 다 없거나 false 면 1증분 동작·출력 그대로.
    // aborted true(흐름 실패): 아이디가 하나 이상이고 토큰이 있을 때만 확인 POST 한 번, 아이디 0 이면 markerCheck 'skipped'·요청 0, 요약에 aborted: true, exitCode 늘 1
    // abortOnCheckFailure true: 끝 확인이 'failed' 로 끝나면 요약에 aborted: true(exitCode 는 1증분대로 1). 'ok'·'skipped' 면 칸을 달지 않는다
  export function formatSmokeRunStart(start: { runId: string; baseUrl: string; startedAt: Date }): string
    // JSON 한 줄 {"kind":"smoke_run_start","runId":…,"baseUrl":<origin>,"startedAt":<UTC Z ISO>}
  export interface SmokeRunRecorder { addResultId(id: string): void; resultIds(): string[] }   // 같은 아이디는 한 번만, 넣은 순서
  export function runGuardedSmoke(options: { baseUrl: string; token: string | null; runId: string; now: () => Date; fetch: typeof fetch; log: (line: string) => void; logError: (line: string) => void; body: (recorder: SmokeRunRecorder) => Promise<0 | 1> }): Promise<{ exitCode: 0 | 1; summary: SmokeRunSummary; requests: number; aborted: boolean }>
    // 2.2 가드. log 첫 줄 formatSmokeRunStart → body → flowFailed = (throw 했거나 1 을 돌려줌) → finishSmokeRun(stepsExitCode flowFailed ? 1 : 0, aborted flowFailed, abortOnCheckFailure true)
    // → 요약에 aborted 가 붙었으면 logError('smoke_run_aborted reason=error error=<이름>: <메시지 첫 줄>' | 'smoke_run_aborted reason=step_failed' | 'smoke_run_aborted reason=marker_check_failed').
    // 반환 aborted = summary.aborted === true. log 마지막 줄은 늘 요약. 자기는 throw 하지 않는다
  // isLocalDevTarget·newSmokeRunId·smokeMarkerHeaders·smokeBrowserContextOptions·resultIdFromUrl·guardSmokeTarget 은 그대로
scripts/smoke-lib.d.mts   // 위 변경을 같은 글자로 선언한다. SmokeRunSummary 는 apps/web/server/metrics/smoke-run-check.ts 의 것과 글자까지 같게 aborted?: true 를 더한다
scripts/smoke.mjs   // export 없음. guardSmokeTarget → newSmokeRunId → (기존 모드) runGuardedSmoke({ body }) → process.exit(exitCode). body 안에서 결과 아이디를 읽는 자리마다 recorder.addResultId. 영어판 모드는 1증분 그대로
```

## 2. ADR-0038 N절 「TASK-0a 확인 항목」(원문)

> TASK-0a 확인 항목(Source 를 읽지 못해 가정으로 둔 것, S4a 가 확인해 이 절에 적는다): 1증분 TASK-0a 가 둔 스텁의 실제 경로·이름이 ADR-0031 6절과 같은지, `apps/web/scripts/ops/`·`apps/web/server/metrics/` 에 결과 수를 쓰는 다른 스크립트가 있는지(2.1), 결과 수 목록 SQL 이 개인 결과 표만 읽는지(2.1), `smoke.mjs` 기존 모드에서 `launch()` 뒤 흐름을 끊는 `process.exit`·`process.exitCode` 자리와 결과 아이디를 읽는 자리, 결과 만들기 단계가 2xx 가 아닌 응답을 실패로 기록하는지(2.2), 1증분 인수 시험 가운데 `checkSmokeRun`·`formatSmokeRunCheck` 결과를 통째로 견주는 단언(2.3), 영어판 모드 출력 전체를 견주는 시험이 있는지(시작 줄을 영어판 모드에 내지 않으므로 영향이 없어야 한다), 파일 저장소 구현의 표지 파일 꼴에서 `listMarkers`·`removeBackfillMarkers` 를 어떻게 낼지.

## 3. S4a 가 Source 에서 본 값(epic root `epic/scripts-smoke-mjs-db-i2`, HEAD `4ef657cb`)

이 절은 계획 세션이 읽은 값이다. TASK-0a 가 원격 epic root 에서 다시 확인하고 `.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0a.md` 대응표와 PR 본문에 확정 값을 적는다. ADR N절은 Product 문서라 S4b 는 고치지 않는다.

- 1증분 스텁 경로·이름: `apps/web/server/metrics/smoke-exclusion.ts`·`smoke-run-check.ts`·`smoke-backfill.ts`, `apps/web/scripts/ops/smoke-marker-check.ts`·`backfill-smoke-markers.ts` 가 ADR-0031 6절 이름으로 있고 몸체는 모두 기본값 스텁이다(머리 주석 「TASK-2 가 채우는 스텁」). `BACKFILL_RUN_ID_PREFIX` 는 지금 `smoke-backfill.ts` 16행에 값 `"backfill-"` 로 있다. `smoke-marker-store.ts` 는 몸체까지 있다(세 메서드).
- 다른 결과 수 스크립트: `apps/web/scripts/ops/` 에서 결과 목록(`listPersonalResults`·`listResultsCreated`)을 읽는 진입점은 `conversion-rate.ts`·`yearly-revisit.ts` 둘뿐이다. `revisit-wrangler.ts` 79행은 `yearly-revisit` 의 wrangler 저장소 묶음 안 구현이다. `unopened-rate`·`refunded-after-open`·`reaction-tally`·`weekly-revisit` 은 결과 수가 아니라 구매·열람·반응을 센다(S4a 판단, TASK-0a 확인).
- 결과 수 목록 SQL: `conversion-source.ts` 21행 `select id, created_at from readings`, `result-created-source.ts` 31행 같은 문장. 둘 다 개인 결과 표 `readings` 만 읽는다. 궁합·그룹 표 행은 섞이지 않는다.
- `scripts/smoke.mjs`(997행): 인자 오류 `process.exit(2)`(182행), 대상 막기 `process.exit(targetGuard.exitCode)`(190행), 영어판 모드 `process.exit(await runGlobalMode(globalArgs))`(195행)는 모두 `launch()` 앞이다. `launch()` 는 398행이고 그 뒤 `newMarkedContext`(399행)·`newPage`(400행)는 `try`(415행) 밖이라 여기서 던지면 잡히지 않은 거부가 된다. 흐름 본문은 `try { … } catch (e) { check("흐름이 끝까지 진행된다", false, …) } finally { await browser.close() }`(415~982행)라 단계 안의 throw 는 실패 기록으로 바뀐다. 끝에 `summarizeResults`(984행)·`finishSmokeRun`(987행)·`process.exit(finished.exitCode)`(996행)가 있다. 결과 아이디는 `noteResult(url)`(209행, `resultIdFromUrl`)과 `noteMatchResults(page)`(219행)가 모듈 전역 `resultIds` 집합에 넣는다. 결과 만들기 단계가 2xx 가 아닌 응답을 실패로 기록하는지는 S4a 가 확인하지 못했다(TASK-0a 확인).
- `scripts/smoke-marker-wiring.test.mjs`(엔지니어 시험): `smoke.mjs` 글을 읽어 「`finishSmokeRun(` 이 한 번」·「`process.exit(finished.exitCode)` 가 있다」 를 단언한다(70~77행). TASK-2 가 `runGuardedSmoke` 로 옮기면 이 단언을 같은 PR 에서 고친다(TASK-2 범위).
- 1증분 인수 시험 통째 비교: `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` 의 TC-scripts-smoke-mjs-db-006 이 `checkSmokeRun` 반환을 칸 여섯으로 `toEqual`(146행), 끝 JSON 을 칸 일곱으로 `toEqual`(156행), 키 수를 `toHaveLength(7)`(165행)로 단언한다. 셋 다 이 증분 뒤 깨진다. QA 소유 경로라 TASK-0d 가 고친다(INDEX N절).
- 시험 도움: `apps/web/test-support/smoke-marker.ts` 에 `countingD1`(`batchCalls`·`runCalls`·`writeCalls`, batch 를 트랜잭션으로 묶음)과 `createPersonalResultViaRequest` 가 있다. 1증분 인수 시험 도우미 `integration_test/acceptance/scripts-smoke-mjs-db/support/shared.ts`(`TEST_SECRET`·`RUN_A`·`insertReading`·`snapshot`·`spyWrites` 등)와 `marker-check-double.ts`(`markerCheckDouble`) 가 있다.
- CI: `.github/workflows/ci.yml` 에 `cic-0001-local-gates`(49행 `corepack pnpm test --exclude '**/acceptance/**'`)와 `cic-0002-acceptance`(86행)가 있다. 트리거는 `pull_request` 에 브랜치 필터가 없다(ADR 7절은 `branches: [main, 'epic/**']` 라 적었으나 필터가 없어 epic root 로 가는 PR 에서도 돈다. 결과는 같다).

## 4. 스텁 기본값과 red-first

TASK-0a 는 1절의 새 심볼을 스텁(타입 기본값)으로 두고 값이 정해진 상수는 값을 둔다. 스텁 자리가 각 TC 를 어디서 실패시키는지:

| TC | 실패시키는 스텁 자리 |
|---|---|
| TC-scripts-smoke-mjs-db-i2-001 | `computeConversionExcludingMarked`·`computeYearlyRevisitExcludingMarked` 기본값(1증분 스텁 그대로) |
| TC-scripts-smoke-mjs-db-i2-002·004 | `parseSmokeRunSummary`·`checkSmokeRun` 기본값 |
| TC-scripts-smoke-mjs-db-i2-003 | `runGuardedSmoke` 기본값(body 를 부르지 않음, 빈 요약), `formatSmokeRunStart` 빈 문자열 |
| TC-scripts-smoke-mjs-db-i2-005 | `checkSmokeWindow`·`inRunWindow` 기본값 |
| TC-scripts-smoke-mjs-db-i2-006·007 | `selectBackfillCandidates`·`applyBackfill` 기본값(1증분 스텁 그대로) |
| TC-scripts-smoke-mjs-db-i2-008 | `removeBackfill` 기본값, `listMarkers`·`removeBackfillMarkers` 스텁 |
| TC-scripts-smoke-mjs-db-i2-009 | 없다(`baseline: green`, 기존 GA4 이벤트) |
| TC-scripts-smoke-mjs-db-i2-010 | `resolveSmokeMarker` 가 아직 `backfill-` 실행 아이디를 받는다(몸체를 바꾸지 않는다) |

스텁 기본값: `inRunWindow` 는 `false`, `checkSmokeWindow`·`checkSmokeRun` 은 `{ mode: 'summary', runId: null, aborted: null, window: null, checked: 0, missingFromResults: 0, unmarked: 0, unmarkedResultIds: [], leak: 'none' }`, `removeBackfill` 은 칸마다 0·빈 배열, `formatBackfillRemove`·`formatSmokeRunStart` 는 빈 값, `listMarkers` 는 `[]`, `removeBackfillMarkers` 는 `{ removed: [] }`, `runGuardedSmoke` 는 `body` 를 부르지 않고 `{ exitCode: 0, summary: <1증분 finishSmokeRun 스텁과 같은 빈 요약>, requests: 0, aborted: false }`. `finishSmokeRun` 은 새 선택 인자를 받기만 하고 1증분 몸체 그대로 둔다(1증분 TC-scripts-smoke-mjs-db-003 이 green 으로 남는다).
