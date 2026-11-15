<!-- template: impl-plan/v1.3 -->
---
doc-type: impl
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: active
epic-key: scripts-smoke-mjs-db-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
  - .planning/epics/scripts-smoke-mjs-db-i2/tasks/TASK-0a.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0038 6절의 새 심볼을 스텁으로 더하고 N절 확인 항목을 대응표로 남긴다

기준 Source 는 이 worktree 의 HEAD `a2e7f1b5`(브랜치 `feat/scripts-smoke-mjs-db-i2-TASK-0a`)다. `context/TASK-0a.md` 3절의 S4a 값(epic root HEAD `4ef657cb`)은 아래 5절에서 다시 확인해 확정했다.

## 1. 판정 요약

- 만드는 것: ADR-0038 6절에서 바뀌거나 새로 생기는 심볼을 스텁(타입 기본값)으로 더한다. 값이 정해진 상수 둘(`BACKFILL_RUN_ID_PREFIX = "backfill-"`과 `RUN_WINDOW_TAIL_MS = 15 * 60 * 1000`)은 값을 둔다. N절 확인 항목 (0)~(5)는 5절 대응표로 남긴다.
- 지금 판정할 것:
  - 한 batch 에 파일 7개(코드 6 + 엔지니어 시험 1)를 넣는다. 커밋 로드맵의 "파일 5개 초과 시 분할" 규칙을 넘지만 스텁만이라 줄 수는 200줄 안쪽이고 책임도 하나다(「6절 새 심볼을 스텁으로」). 쪼개기를 원하면 오케스트레이터가 batch 를 둘로 나눠도 된다. 두 묶음은 서로 기대지 않는다(저장소·marker·backfill·export-contract 시험 / 점검 타입·smoke-lib). 단 `smoke-run-check.ts` 와 `smoke-lib.d.mts` 는 `SmokeRunSummary` 타입이 같아야 해서 같은 묶음에 둔다.
  - 엔지니어 시험 `apps/web/server/smoke-marker/__tests__/export-contract.test.ts` 는 새 export 로 깨진다. `BACKFILL_RUN_ID_PREFIX` 를 `marker.ts` 로 옮기면 117행 목록(`smoke-backfill.ts` 몫)이 첫 시험(165~181행)에서 「정의 위치는 marker.ts 인데 기대는 smoke-backfill.ts」로 실패한다. 같은 PR 에서 그 이름을 `marker.ts` 목록으로 옮긴다(task 2절이 허용한 수정). 근거는 5절 (추가).
  - `checkSmokeRun` 스텁 기본값은 `context/TASK-0a.md` 4절을 따라 `runId: null` 로 둔다. 지금 스텁은 `runId: ""`(smoke-run-check.ts 46행)라 칸 값이 바뀐다. 타입이 `string | null` 로 넓어지고 TC-006 은 어느 쪽이든 red 라 V3 에 영향이 없다.
- 남은 위험:
  - 결과 만들기 단계 자체는 실패를 통과로 남기는 길이 없다(5절 (3)). 다만 상대 결과 아이디 수집 누락(`noteMatchResults` smoke.mjs 224~226행)은 `console.error` 한 줄뿐이고 check 가 남지 않아 통과로 끝난다. 이 길은 PR 본문 첫머리에 적어 TASK-2 범위로 넘긴다(task 3절과 ADR-0038 2.2). 스텁 머지는 막지 않는다.
  - `waitForURL` 이 시간 초과로 던지기 전에 서버가 이미 행을 썼으면 그 아이디는 `noteResult` 가 불리기 전이라 기록되지 않는다. 창 점검(`checkSmokeWindow`)이 메우는 자리다.
  - TASK-1 이 연결할 `yearly-revisit` 쪽에는 표지 목록을 낼 저장소 칸이 아직 없다(5절 (1) 추가). TASK-1 범위로 넘긴다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

미결 사안 없음

## 2. 영향 파일

모든 경로는 이 worktree 에서 Read·Grep 으로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/smoke-marker/marker.ts` | 수정 | `export const BACKFILL_RUN_ID_PREFIX = "backfill-"` 를 새로 둔다. `resolveSmokeMarker`(35행) 몸체는 바꾸지 않는다(접두 거부는 TASK-1). 이 파일은 import 가 하나도 없어 Node 직접 실행 경로에서 안전하다 | read |
| `apps/web/server/metrics/smoke-backfill.ts` | 수정 | 16행 `export const BACKFILL_RUN_ID_PREFIX = "backfill-"` 를 `export { BACKFILL_RUN_ID_PREFIX } from "../smoke-marker/marker.ts";` 로 바꾼다. `BackfillRemoveResult`·`removeBackfill`·`formatBackfillRemove` 스텁을 더한다. 나머지 심볼(15~114행)은 그대로 | read |
| `apps/web/server/smoke-marker/smoke-marker-store.ts` | 수정 | `SmokeMarkerRow` 와 `SmokeMarkerStore`(12~19행)의 `listMarkers`·`removeBackfillMarkers` 를 더한다. D1(41~69행)·파일(71~102행)·`getSmokeMarkerStore`(119~123행) 세 구현에 스텁을 더한다. 기존 세 메서드와 `smokeMarkerInsertStatement`(32~39행)는 그대로 | read |
| `apps/web/server/metrics/smoke-run-check.ts` | 수정 | `SmokeRunSummary`(9~16행)에 `aborted?: true` 를 더한다. `SmokeCheckMode`·`SmokeRunWindow`·`RUN_WINDOW_TAIL_MS`·`inRunWindow`·`checkSmokeWindow` 를 더하고 `SmokeRunCheckResult`(32~39행)를 `mode`·`aborted`·`window` 와 `runId: string \| null` 로 넓힌다. `checkSmokeRun`(41~47행) 기본값에 새 칸을 채운다 | read |
| `scripts/smoke-lib.mjs` | 수정 | `formatSmokeRunStart`·`runGuardedSmoke` 스텁을 더한다. `finishSmokeRun`(394행)은 JSDoc 형에 선택 인자 `aborted`·`abortOnCheckFailure` 만 더하고 구조 분해와 몸체는 그대로 둔다. `formatSmokeRunSummary`(369행)는 그대로 | read |
| `scripts/smoke-lib.d.mts` | 수정 | 위 변경을 6절과 같은 글자로 선언한다(`SmokeRunRecorder` 포함). `SmokeRunSummary`(8~15행)에 `aborted?: true` 를 더해 `smoke-run-check.ts` 의 것과 글자까지 같게 한다. `finishSmokeRun` 선언(141~149행)에 선택 인자 둘을 더한다 | read |
| `apps/web/server/smoke-marker/__tests__/export-contract.test.ts` | 수정 | 필수: `BACKFILL_RUN_ID_PREFIX` 를 117행(`smoke-backfill.ts` 목록)에서 빼 44~54행 `marker.ts` 목록에 넣는다. 권장: 새 이름(`SmokeMarkerRow`·`SmokeCheckMode`·`SmokeRunWindow`·`RUN_WINDOW_TAIL_MS`·`inRunWindow`·`checkSmokeWindow`·`BackfillRemoveResult`·`removeBackfill`·`formatBackfillRemove`)을 파일별 목록에 더하고 207~210행 시험에 `RUN_WINDOW_TAIL_MS` 가 900000 이라는 단언을 더한다 | read |
| `.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0a.md` | 신규 | 이 문서. 5절 대응표를 TASK-0d·TASK-1·TASK-2 가 읽는다 | read |

**손대지 말 것**
- `scripts/smoke.mjs`(TASK-2)와 `apps/web/scripts/ops/**`(TASK-1·TASK-2). `conversion-rate.ts`·`yearly-revisit.ts` 는 기존 진입점이라 아직 `smoke-exclusion` 을 부르지 않는다.
- `integration_test/**`·`test/acceptance/**`(TASK-0d)·`.github/**`·`package.json`·시험 대역 `sqliteD1()`.
- `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs`·`apps/web/server/smoke-marker/__tests__/smoke-run-summary-line.test.ts`. 마지막 파일 56행이 두 `SmokeRunSummary` 타입의 같음을 `expectTypeOf` 로 단언하므로 고치지 않고 통과해야 한다.
- `apps/web/lib/db/file.ts` 의 `Database.smokeMarkers` 타입(39행). 새 칸 없이 그 꼴로 낸다.
- `createD1SmokeMarkerStore` 의 기존 세 메서드와 `smoke-exclusion.ts`·`smoke-backfill.ts` 의 기존 스텁 몸체와 `finishSmokeRun` 의 1증분 동작·출력.

## 3. batch 계획

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | ADR-0038 6절 새 심볼 스텁과 export 계약 시험 이동 | `apps/web/server/smoke-marker/marker.ts` · `apps/web/server/metrics/smoke-backfill.ts` · `apps/web/server/smoke-marker/smoke-marker-store.ts` · `apps/web/server/metrics/smoke-run-check.ts` · `scripts/smoke-lib.mjs` · `scripts/smoke-lib.d.mts` · `apps/web/server/smoke-marker/__tests__/export-contract.test.ts` | 4절 V1~V6. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않는다(스텁 기본값뿐). 그래서 새 테스트 파일은 없고 기존 `export-contract.test.ts` 만 고친다 |

batch 1 에서 지킬 점:
- 스텁 기본값은 `context/TASK-0a.md` 4절 그대로다. `inRunWindow` 는 `false`. `checkSmokeRun`·`checkSmokeWindow` 는 `{ mode: "summary", runId: null, aborted: null, window: null, checked: 0, missingFromResults: 0, unmarked: 0, unmarkedResultIds: [], leak: "none" }`. `removeBackfill` 은 숫자 칸 0·배열 칸 `[]`. `formatBackfillRemove`·`formatSmokeRunStart` 는 빈 값(`[]`·`""`). `listMarkers` 는 `[]`. `removeBackfillMarkers` 는 `{ removed: [] }`. `runGuardedSmoke` 는 `body` 를 부르지 않고 `{ exitCode: 0, summary: { kind: "smoke_run_summary", runId, baseUrl, resultIds: [], unmarkedResultIds: null, markerCheck: "skipped" }, requests: 0, aborted: false }` 를 낸다.
- `smoke-marker-store.ts` 스텁 메서드는 안 쓰는 인자를 받지 않는다(`async listMarkers(): Promise<SmokeMarkerRow[]> { return []; }`). 이 파일에는 `no-unused-vars` 끔 주석이 없고 인자가 적은 메서드는 인터페이스에 그대로 대입된다. `smoke-run-check.ts`·`smoke-backfill.ts` 는 머리에 이미 끔 주석이 있다.
- `getSmokeMarkerStore`(119~123행)는 기존 세 메서드와 같은 꼴로 `(await choose()).listMarkers(resultIds)` 처럼 위임한다.
- 새 비시험 소스에 토큰 환경 변수 이름 글자를 쓰지 않는다. `smoke-marker-wiring.test.mjs` 84~106행이 `apps/web`·`scripts` 의 시험 아닌 소스에서 그 이름이 든 줄이 정확히 두 줄(`marker.ts` 상수와 `smoke.mjs` 환경 읽기)임을 단언한다. 주석에도 풀어 쓰지 않는다.
- 값 import 는 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다(운영자가 Node 로 직접 읽는 파일).

## 4. 검증 매핑

task 의 V1~V6 이 모두 `static` 이다(Grep 대조·`typecheck`·CIC-0001 명령·`git diff`·문서 확인). 표 칸 안의 `|` 는 `\|` 로 이스케이프했다. 마지막 열은 task 의 V 문구 원문이다(V3·V4 줄에는 원문의 쉼표 때문에 style-exempt 표시를 달았다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 13개 이름마다 정의 줄 Grep 이 그 파일에서 한 곳이다(`BACKFILL_RUN_ID_PREFIX` 는 `marker.ts`). `smoke-backfill.ts` 는 `export \{ BACKFILL_RUN_ID_PREFIX \} from` 줄을 Grep 으로 확인한다. `smoke-marker-store.ts` 에서 `listMarkers`·`removeBackfillMarkers` 가 인터페이스·D1·파일·getter 에 하나씩 나온다. 값 두 개(`backfill-` 과 900000)는 정의 줄을 읽어 PR 본문 6절 대조표에 적는다. 같은 파일 정의 위치는 `export-contract.test.ts` 첫 시험도 지킨다(V4 의 `pnpm test`) | `context/TASK-0a.md` 1절의 새 export(`BACKFILL_RUN_ID_PREFIX`(marker.ts), `SmokeMarkerRow`, `SmokeCheckMode`, `SmokeRunWindow`, `RUN_WINDOW_TAIL_MS`, `inRunWindow`, `checkSmokeWindow`, `BackfillRemoveResult`, `removeBackfill`, `formatBackfillRemove`, `formatSmokeRunStart`, `runGuardedSmoke`, `.d.mts` 의 `SmokeRunRecorder`)마다 Grep(`export (async )?(function\|const\|interface\|type\|declare function\|declare const) <이름>`)이 그 파일에서 정확히 한 곳을 찾는다. `smoke-backfill.ts` 의 `BACKFILL_RUN_ID_PREFIX` 는 `marker.ts` 를 다시 내보내는 줄이다. `SmokeMarkerStore` 에 `listMarkers`·`removeBackfillMarkers` 가 있고 세 구현이 둘을 가진다. 6절 대조표(파일·이름·종류·값이 정해진 상수의 값 `backfill-`·900000)가 PR 본문에 있다. |
| V2 | 1 | static | `export interface SmokeRunSummary` 를 두 파일에서 Grep(`-A 9`)해 본문 일곱 줄이 글자까지 같음을 PR 본문에 나란히 붙인다. `corepack pnpm typecheck` 종료 코드 0(`smoke-run-summary-line.test.ts` 56행의 `toEqualTypeOf` 포함) | `scripts/smoke-lib.d.mts` 와 `apps/web/server/metrics/smoke-run-check.ts` 의 `SmokeRunSummary` 선언 본문이 글자까지 같고 둘 다 `aborted?: true` 를 가진다(PR 본문에 두 선언을 나란히 붙인다). `corepack pnpm typecheck` 가 종료 코드 0 이다. |
| V3 | 1 | static | 머지 전(epic root)과 후 각각 `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ test/acceptance/scripts-smoke-mjs-db/ scripts/smoke` 를 돌려 통과·실패 목록을 PR 본문에 붙인다. 1증분 TC-001~004·009 와 `smoke-lib.test.mjs`·`smoke-marker-wiring.test.mjs` 는 통과 그대로이고 TC-005~008 은 실패 그대로다. 스텁이 `finishSmokeRun` 몸체·`resultIdFromUrl`·`guardSmokeTarget` 을 건드리지 않았음을 `git diff` 로 같이 본다 | 스텁이 1증분 동작을 바꾸지 않는다. `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ test/acceptance/scripts-smoke-mjs-db/ scripts/smoke` 에서 1증분 TC-scripts-smoke-mjs-db-001·002·003·004·009 와 `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs` 가 머지 전과 같이 통과하고, TC-005~008 은 머지 전과 같이 실패한다(PR 본문에 머지 전후 통과·실패 목록을 붙인다). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 1 | static | CIC-0001 다섯 명령을 순서대로 돌려 모두 종료 코드 0 을 확인한다. 둘째 명령은 `corepack pnpm test --exclude '**/acceptance/**'` 꼴이다(`.github/workflows/ci.yml` 49행). 머지 전후 vitest 요약의 통과 수를 PR 본문에 적는다(시험 이름 수는 그대로다) | CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 인수 테스트는 필수 체크에서 빠진다: 둘째 명령은 `.github/workflows/ci.yml` 49행과 같은 `--exclude '**/acceptance/**'` 꼴이다(lite 의 인수 테스트 제외, plan-infra-07). 머지 전후 vitest 요약의 통과 수가 줄지 않았다. <!-- style-exempt: task V 원문 인용 --> |
| V5 | 1 | static | 이 문서 5절에 (0)~(5) 마다 「정한 값 \| 근거 파일:행」이 있다. (2) 는 `Grep "process\.exit"` 결과(4곳: 182·190·195·996 이고 `process.exitCode` 는 0곳)를 `launch()`(398행) 앞·뒤로 가른 목록이다. 같은 표를 PR 본문에 옮긴다 | PR 본문 대응표와 `impl/TASK-0a.md` 에 2절 확인 항목 (1)~(5) 마다 정한 값과 근거 파일·행이 있다. (2) 는 `Grep "process\.exit"` 로 `scripts/smoke.mjs` 의 모든 자리를 찾아 `launch()` 앞·뒤로 가른 목록이고 빠진 것이 0 이다. |
| V6 | 1 | static | `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 2절 표의 7개 경로 안에 든다. `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`apps/web/scripts/ops/**`·`package.json` 이 목록에 없다. 하네스가 같은 가지에 상태 전이 커밋을 얹어 `.planning` 경로가 더 나오면 PR 본문에 따로 밝힌다 | `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 2절 대상 파일·고친 엔지니어 단위 테스트·`.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0a.md` 밖의 경로를 담지 않는다. `integration_test/**`·`test/acceptance/**`·`.github/**`·`scripts/smoke.mjs`·`apps/web/scripts/ops/**`·`package.json` 이 목록에 없다. |

## 5. Source 대응표

기준은 이 worktree HEAD `a2e7f1b5` 다. 행 번호는 Read·Grep 으로 직접 본 값이다. 이 표를 PR 본문 대응표로 그대로 옮긴다. `context/TASK-0a.md` 3절의 S4a 값은 아래에서 모두 같음을 확인했다(다른 값이 나온 곳은 「S4a 와 다름」으로 적었다).

### (0) 1증분 스텁 경로·이름이 ADR-0031 6절과 같은가

| 정한 값 | 근거 파일:행 |
|---|---|
| 같다. 경로·이름이 ADR-0031 6절과 일치하고 `export-contract.test.ts` 41~144행 목록이 게이트마다 이를 고정한다 | `apps/web/server/smoke-marker/__tests__/export-contract.test.ts:41-144` |
| `smoke-exclusion.ts`: `RESULT_COUNT_SCRIPTS` 15행 · `SMOKE_MARKER_READ_COLUMNS` 18행 · `excludeSmokeMarked` 20행 · `computeConversionExcludingMarked` 33행 · `formatMarkedConversion` 45행 · `computeYearlyRevisitExcludingMarked` 55행 · `formatMarkedYearlyRevisit` 66행. 몸체는 기본값 스텁(머리 주석 1행) | `apps/web/server/metrics/smoke-exclusion.ts:1,15-66` |
| `smoke-run-check.ts`: `SmokeRunSummary` 9행 · `parseSmokeRunSummary` 19행 · `SmokeRunCheckResult` 32행 · `checkSmokeRun` 41행 · `formatSmokeRunCheck` 50행. 몸체는 기본값 스텁 | `apps/web/server/metrics/smoke-run-check.ts:1,9-50` |
| `smoke-backfill.ts`: `DEPLOY_WINDOW_MS` 15행 · `BACKFILL_RUN_ID_PREFIX = "backfill-"` 16행(지금은 여기이고 이 task 가 `marker.ts` 로 옮긴다) · `backfillRunId` 19행 · `applyBackfill` 106행 · `formatBackfillApply` 114행 등. 몸체는 기본값 스텁 | `apps/web/server/metrics/smoke-backfill.ts:1,15-114` |
| `smoke-marker-check.ts` `main` 14행과 `backfill-smoke-markers.ts` `main` 16행. 둘 다 머리 1행이 「몸체는 TASK-2 가 채우는 스텁」이고 지금은 항상 종료 코드 1 에 출력 없음 | `apps/web/scripts/ops/smoke-marker-check.ts:1,14` · `apps/web/scripts/ops/backfill-smoke-markers.ts:1,16` |
| `conversion-rate.ts`(`main` 39행)와 `yearly-revisit.ts`(`main` 37행)는 1증분 스텁이 아니라 기존 진입점이다. 두 파일 모두 `smoke-exclusion` 을 import 하지 않고 기존 `computeConversion`(43행)·`computeYearlyRevisit`(41행)을 부른다. 연결은 TASK-1 몫이다 | `apps/web/scripts/ops/conversion-rate.ts:29-34,43` · `apps/web/scripts/ops/yearly-revisit.ts:24-33,41` |
| `marker.ts` 에는 `BACKFILL_RUN_ID_PREFIX` 가 아직 없다(export 는 7·8·10·11·12·13·15·24·35행). `smoke-marker-store.ts` 는 세 메서드까지 몸체가 있다 | `apps/web/server/smoke-marker/marker.ts:7-35` · `apps/web/server/smoke-marker/smoke-marker-store.ts:12-19,41-124` |

### (1) 결과 수를 쓰는 다른 스크립트와 목록 SQL

| 정한 값 | 근거 파일:행 |
|---|---|
| `apps/web/scripts/ops/` 에서 결과 목록 메서드를 부르는 진입점은 `conversion-rate.ts`(`listPersonalResults`)와 `yearly-revisit.ts`(`listResultsCreated`) 둘뿐이다. 다른 결과 수 스크립트는 없다. `RESULT_COUNT_SCRIPTS = ["conversion-rate", "yearly-revisit"]` 를 그대로 둔다(S4a 와 같음) | `apps/web/scripts/ops/conversion-rate.ts:43` · `apps/web/scripts/ops/yearly-revisit.ts:39` · `apps/web/server/metrics/smoke-exclusion.ts:15` · `apps/web/server/smoke-marker/__tests__/export-contract.test.ts:203` |
| ops·metrics 의 비시험 소스에서 `readings`·`matches`·`group_members` 를 읽거나 결과 목록 메서드를 쓰는 곳은 아래 목록 SQL 셋과 그 파일 구현뿐이다(주석 언급은 뺐다). `unopened-rate`·`refunded-after-open`·`reaction-tally`·`weekly-revisit`·`weekly-views` 는 이 표들을 읽지 않는다(`weekly-views.ts` 는 `weekly_views` 만 68행). S4a 판단과 같다 | `apps/web/scripts/ops/` 와 `apps/web/server/metrics/` 비시험 파일 Grep · `apps/web/server/metrics/weekly-views.ts:68` |
| 개인 결과 목록 SQL 둘은 `readings` 만 읽는다. `conversion-source.ts` 21행 `select id, created_at from readings`(D1 은 86행에서 실행하고 파일 구현은 103행 `db.readings`). `result-created-source.ts` 31행 같은 문장(파일 구현은 44~46행 `parsed.readings`). 궁합·그룹 표는 섞이지 않는다(S4a 와 같음) | `apps/web/server/metrics/conversion-source.ts:21,86,103` · `apps/web/server/metrics/result-created-source.ts:31,44-46` |
| (추가) 같은 `readings` 를 읽는 SQL 이 하나 더 있다. wrangler 경로의 `createWranglerResultCreatedSource` 가 `select id, created_at from readings;` 를 보낸다. 역시 `readings` 만이고 `yearly-revisit --local`·`--remote` 가 이 길로 온다. S4a 가 79행으로 적은 곳이다(SQL 은 80행) | `apps/web/scripts/ops/revisit-wrangler.ts:77-80` · `apps/web/scripts/ops/revisit-cli.ts:122-133` |
| (추가 · TASK-1 몫) `RevisitStores`(`views`·`reports`·`results` 세 칸)에는 표지 목록을 낼 칸이 없다. `openRevisitStores` 는 `target === null` 이면 앱 getter(124행)를 쓰고 `--local`·`--remote` 면 wrangler 어댑터(131행)를 쓴다. wrangler 어댑터는 `d1.query(sql)` 꼴(80행)이라 `D1Database` 를 받는 `createD1SmokeMarkerStore` 를 바로 못 쓸 것으로 본다(추정이며 TASK-1 이 확인). TASK-1 영향 파일에 `revisit-cli.ts`·`revisit-wrangler.ts` 가 든다. `RevisitDeps.openStores`(49행)를 넘기는 시험이 있으면 필수 칸 추가로 깨질 수 있으니 TASK-1 이 확인한다 | `apps/web/scripts/ops/revisit-cli.ts:40-50,122-133` · `apps/web/scripts/ops/revisit-wrangler.ts:77-80` |

### (2) `scripts/smoke.mjs` 기존 모드의 `process.exit`·결과 아이디 자리

`Grep "process\.exit"` 결과는 4곳이고 `process.exitCode` 는 0곳이다(S4a 와 같음). 파일은 997행이다.

| 구분 | 정한 값 | 근거 파일:행 |
|---|---|---|
| `launch()` 앞 | 182행 `process.exit(2)`(인자 오류이고 180행 `globalArgs.error`) | `scripts/smoke.mjs:179-183` |
| `launch()` 앞 | 190행 `process.exit(targetGuard.exitCode)`(대상 막기이고 188행 `!targetGuard.ok`) | `scripts/smoke.mjs:185-191` |
| `launch()` 앞 | 195행 `process.exit(await runGlobalMode(globalArgs))`(영어판 모드이고 194행 `mode !== "legacy"`) | `scripts/smoke.mjs:194-196` |
| `launch()` 뒤 | 996행 `process.exit(finished.exitCode)`. 이것이 기존 모드 흐름을 끝내는 유일한 `process.exit` 다. `launch()` 정의는 390~396행이고 호출은 398행이다. 빠진 `process.exit`·`process.exitCode` 는 0 | `scripts/smoke.mjs:398,987-996` |
| `try` 밖에서 던질 수 있는 자리(`launch()` 뒤 `try` 앞) | 398행 `await launch()`(394행의 두 번째 `chromium.launch()` 는 `catch` 안이라 거부가 그대로 나온다) · 399행 `newMarkedContext`(69~79행의 `browser.newContext`·`context.route`) · 400행 `context.newPage()`. 여기서 던지면 `catch` 가 없어 처리되지 않은 거부가 되고 399·400행에서 던지면 브라우저도 닫히지 않는다. 402~413행은 이벤트 핸들러 등록뿐이다 | `scripts/smoke.mjs:69-79,390-413` |
| `try` 뒤에서 던질 수 있는 자리 | 981행 `finally` 안 `browser.close()`(던지면 978~979행이 남긴 실패 기록이 있어도 984행 이후가 돌지 않는다) · 984행 `summarizeResults` · 987행 `finishSmokeRun`(`new URL(baseUrl)` 은 smoke-lib.mjs 395행) | `scripts/smoke.mjs:980-996` · `scripts/smoke-lib.mjs:394-395` |
| 흐름 본문 범위 | `try {` 415행부터 `} catch (e) {` 978행(979행 `check("흐름이 끝까지 진행된다", false, String(e).split("\n")[0])`)과 `} finally {` 980행(981행 `await browser.close()`)을 지나 982행까지다. 본문 안의 던짐은 모두 실패 기록으로 바뀐다. 이 범위 앞의 `launch`·`newMarkedContext`·`newPage`(398~400행)가 TASK-2 가 `runGuardedSmoke` 의 `body` 안으로 옮길 때 같이 감싸야 할 자리다 | `scripts/smoke.mjs:415,978-982` |
| 결과 아이디를 읽는 자리(호출) | 모두 `try` 안이다. `noteResult(page.url())` 5곳은 489행([4] 결과 생성이고 앞 대기는 488행 `waitForURL("**/result/**")`) · 676행([7]이고 675행) · 729행([7-2]이고 727~728행 `waitForURL((u) => …)`) · 781행([8]이고 780행) · 924행([8-2]이고 923행)이다. `await noteMatchResults(page)` 1곳은 560행([6]이고 558행 `waitForURL("**/match/**")` 와 559행 `settled` 뒤)이다. `smoke-marker-wiring.test.mjs` 59~68행이 이 5+1 개수를 단언한다(`resultNavigations` 5) | `scripts/smoke.mjs:488-489,558-560,675-676,727-729,780-781,923-924` · `scripts/smoke-marker-wiring.test.mjs:59-68` |
| 결과 아이디를 읽는 자리(정의) | `resultIds` 집합 207행 · `noteResult` 209~212행(`resultIdFromUrl` 210행) · `noteMatchResults` 219~227행(링크 220행·`resultIdFromUrl` 222행·추가 223행·두 개 미만이면 `console.error` 224~226행) · 끝 확인에 넘기는 곳 991행 `[...resultIds]` · import 37행. TASK-2 는 호출 6곳 옆에 `recorder.addResultId` 를 두고 `noteMatchResults` 는 링크마다 하나씩 넣는다 | `scripts/smoke.mjs:37,207-227,991` |
| 영어판 모드(1증분 그대로) | `createGlobalFixtures` 가 117행·125행에서 `page.url()` 로 결과·궁합 아이디를 읽지만 집합에 넣지 않는다. 영어판 모드는 끝 확인이 없고 이 task 도 TASK-2 도 바꾸지 않는다(ADR-0038 6절 `smoke.mjs` 줄) | `scripts/smoke.mjs:99-130` |

### (3) 결과 만들기 단계가 실패를 실패로 기록하는가

결론: 결과·궁합 만들기 단계가 2xx 아닌 응답이나 결과 페이지 도달 실패를 통과로 남기는 길은 찾지 못했다. 다만 상대 결과 아이디 수집 누락은 통과로 남는다(아래 W1).

| 정한 값 | 근거 파일:행 |
|---|---|
| 단계는 여섯이다. [4] 개인 결과 483~489행 · [6] 궁합 557~561행 · [7] 674~676행 · [7-2] 성별 선택 726~729행 · [8] 음력 779~781행 · [8-2] 출생지 922~924행. 영어판 모드 `createGlobalFixtures` 는 대상 밖이다 | `scripts/smoke.mjs:483-489,557-561,674-676,726-729,779-781,922-924` |
| 상태 코드를 직접 읽는 단계는 없다(응답 상태를 읽는 곳은 `badResponses` 리스너 409~413행과 공유 이미지 660~667행뿐이다). 서버 액션이 비 2xx 로 끝나면 주소가 안 바뀌어 각 단계의 `waitForURL`(15초)이 시간 초과로 던지고 979행 `catch` 가 `check("흐름이 끝까지 진행된다", false, …)` 를 남긴다. 실패 기록이 생기므로 `summarizeResults` 가 종료 코드 1 을 낸다(smoke-lib.mjs 76·79행) | `scripts/smoke.mjs:488,558,675,727,780,923,978-979,984` · `scripts/smoke-lib.mjs:73-80` |
| 반례 탐색 1: 주소는 `/result/…` 로 바뀌었는데 페이지가 오류인 경우. `waitForURL` 은 주소만 보니 통과한다. 하지만 바로 뒤에 던지거나 거짓이 되는 단계가 모두 있다. [4] 503행 구획 제목 `waitFor` 15초(던짐)와 510~517행 본문 검사. [6] 565~573행 `lockedMatch` 검사(`??`·「궁합 풀이」·두 사람 이름). [7] 677~678행 `settled`·`openResultSections`(던짐)와 681~682행 check. [7-2] 730행 `settled` 와 741~742행 안내 카드 `count() === 1`. [8] 782~788행. [8-2] 925~932행. 개발 서버는 없는 결과도 200 을 내므로(957~958행 주석) 상태 코드 대신 본문으로 가르는 설계다 | `scripts/smoke.mjs:503-517,565-573,677-682,730,741-746,782-788,925-932,957-958` |
| 반례 탐색 2: 이미 `/result/` 인 주소에서 시작해 `waitForURL` 이 곧바로 통과하는 경우. [4]는 `/birth` 에서 시작하고(453~454행) [7]·[8]·[8-2] 는 직전에 `page.goto(".../birth")`(671·773·890행)를 해 해당이 없다. [7-2] 는 이전 주소를 뺀 조건(727~728행 `!== noGenderUrl`)이라 막혀 있다. [6]은 `/invite/` 에서 `**/match/**` 를 기다린다 | `scripts/smoke.mjs:453-454,549,558,671,727-728,773,890` |
| W1 (통과로 남는 길 · 아이디 수집): `noteMatchResults` 가 궁합 화면 링크에서 두 사람의 결과 아이디를 못 모으면 `console.error` 한 줄(224~226행)만 남고 check 는 없다. 궁합은 만들어졌는데 상대 결과 아이디가 끝 확인에서 빠진 채 종료 코드 0 으로 끝날 수 있다. 221행 `.catch(() => {})` 가 링크 대기 실패도 삼킨다. TASK-2 범위로 넘긴다 | `scripts/smoke.mjs:219-227` |
| W2 (약한 검사): 561행 `check("궁합 결과로 이동한다", page.url().includes("/match/"))` 는 558행 `waitForURL("**/match/**")` 뒤라 늘 참이다. 도달 실패는 558행의 던짐이 잡으므로 통과로 남는 길은 아니지만 이 check 는 정보가 없다 | `scripts/smoke.mjs:558,561` |
| W3 (기록 전 시간 초과): 서버가 행을 쓴 뒤 `waitForURL` 이 시간 초과로 던지면 `noteResult` 가 불리기 전이라 그 아이디는 기록되지 않는다. 단계는 실패로 남지만 표지 확인 대상에서 빠진다. 창 점검(`checkSmokeWindow`)이 메우는 자리다 | `scripts/smoke.mjs:488-489` |
| 참고: `badResponses`(408~413행)는 [9] 976~977행 check 의 자세한 내용에만 쓰이고 그 check 는 흐름 끝까지 가야 돈다. 비 2xx 응답이 단독으로 실패를 만들지는 않는다(위 단계별 도달·본문 검사가 실패를 만든다) | `scripts/smoke.mjs:408-413,975-977` |

### (4) 1증분 인수 시험의 통째 비교와 영어판 모드 시험

| 정한 값 | 근거 파일:행 |
|---|---|
| `checkSmokeRun`·`formatSmokeRunCheck` 반환을 통째로 견주는 단언은 TC-scripts-smoke-mjs-db-006 한 곳에 셋이다. 146행 `expect(r).toEqual({ runId, checked, missingFromResults, unmarked, unmarkedResultIds, leak })`(여섯 칸). 156행 `expect(record).toEqual({ record, runId, checked, missingFromResults, unmarked, unmarkedResultIds, leak })`(일곱 칸). 165행 `expect(Object.keys(record ?? {})).toHaveLength(7)`. 셋 다 이 증분 뒤 깨진다(S4a 와 같음). QA 소유라 TASK-0d 가 고친다. 같은 파일의 다른 호출은 145행 `r.unmarked` 와 177행 `.leak` 한 칸씩이라 영향이 없다. 같은 폴더의 다른 파일에는 `checkSmokeRun`·`formatSmokeRunCheck` 호출이 없다 | `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts:124-177` |
| 영어판 모드(eu-uk·locale-redirect·en-first-screen) 출력 전체를 견주는 시험은 없다. `scripts/smoke.mjs` 를 프로세스로 부르는 인수 시험은 둘이고 둘 다 대상 막기만 본다. `smoke-run.test.ts` 126~127행이 `--eu-uk` 로 부르지만 단언은 종료 코드 2 · 표준 오류에 `smoke_marker_token_missing …` 포함 · 표준 출력에 「[1] 랜딩」과 인자 오류 문구가 없음(137~143행)이다. `env.test.ts` 42~53행은 상태 2 와 사용법 줄 포함 여부만 본다 | `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts:125-145` · `integration_test/acceptance/scripts-smoke-mjs-db/env.test.ts:38-54` |
| `test/acceptance/` 에는 `smoke.mjs`·`smoke-lib` 를 부르는 시험이 없다. `epic-20261104/__golden__` 의 두 파일이 `scripts/smoke-lib.test.mjs` 를 문자열로 가리킬 뿐이다 | `test/acceptance/epic-20261104/__golden__/prior-acceptance-inventory.json:19,1080` · `test/acceptance/epic-20261104/__golden__/prior-acceptance.extract.ts:36` |
| 영어판 모드 순수 함수(`tallyEuUkObservations`·`compareRedirects`·`checkEnFirstScreen` 등)는 이 task 가 바꾸지 않는다. 시작 줄도 영어판 모드에 내지 않으므로 영향이 없다 | `scripts/smoke-lib.d.mts:83-105` |

### (5) 파일 저장소 표지 꼴과 두 메서드를 낼 길

| 정한 값 | 근거 파일:행 |
|---|---|
| 꼴은 `Database.smokeMarkers?: Record<string, { markedAt: string; runId: string }>` 이고 키는 결과 아이디다. 칸은 있을 때만 읽고 되쓴다(옛 파일을 되써도 키가 새로 생기지 않는다) | `apps/web/lib/db/file.ts:39,71-72` · `apps/web/server/smoke-marker/__tests__/smoke-marker-store.test.ts:216-223` |
| `listMarkers(resultIds)`: `uniqueInOrder(resultIds)` 로 중복을 첫 등장만 남기고 `loadFileDb(dir).smokeMarkers ?? {}` 에서 `markers[id]`(`noUncheckedIndexedAccess` 때문에 `const row = markers[id]; if (row !== undefined)`)가 있는 것만 `{ resultId: id, runId: row.runId }` 로 받은 순서대로 낸다. 쓰지 않으므로 `exclusive` 는 안 쓴다(`findUnmarked`·`listMarkedResultIds` 와 같다). D1(TASK-1)도 같은 의미로 90개씩 끊어 읽은 뒤 받은 순서로 되돌린다 | `apps/web/server/smoke-marker/smoke-marker-store.ts:27-29,48-60,73-83` |
| `removeBackfillMarkers(resultIds)`: 빈 목록이면 파일을 읽지 않고 `{ removed: [] }` 를 낸다. 아니면 `exclusive(async () => { … })` 안에서 `loadFileDb` 를 읽고 `uniqueInOrder` 순서로 `row.runId.startsWith(BACKFILL_RUN_ID_PREFIX)` 인 키만 `delete` 하며 `removed.push(id)` 한다. `removed.length > 0` 일 때만 `saveFileDb({ ...db, smokeMarkers: markers }, dir)` 로 저장하고(`addMarkers` 85~100행과 같은 꼴) `{ removed }` 를 낸다. 지운 게 없으면 저장하지 않아 파일이 그대로다. D1 의 `substr(run_id, 1, 9) = 'backfill-'` 와 같은 뜻이고 9 는 접두 길이 `BACKFILL_RUN_ID_PREFIX.length` 에서 만든다. 이 값 import 는 TASK-1 몫이며 `"./marker.ts"` 로 확장자를 붙인다(스텁에는 필요 없음) | `apps/web/server/smoke-marker/smoke-marker-store.ts:85-100` · `apps/web/lib/db/file.ts:87-105` |
| 이 task 의 스텁은 위 둘을 채우지 않고 `[]` 와 `{ removed: [] }` 만 낸다. 파일 구현 스텁도 `exclusive`·`loadFileDb` 를 부르지 않는다 | `context/TASK-0a.md` 4절 |

### (추가) 엔지니어 단위 시험 가운데 새 export 로 깨지는 export 목록 단언

| 정한 값 | 근거 파일:행 |
|---|---|
| 있다. `export-contract.test.ts` 첫 시험(165~181행)이 `EXPORTS_BY_FILE`(41~144행)의 이름마다 「정의가 적힌 파일 한 곳뿐이고 다른 `apps/web` 소스에는 없다」를 단언한다(`definitionCount` 정규식 160행 `^export (?:async )?(?:function\|const\|interface\|type) <이름>\b`). `BACKFILL_RUN_ID_PREFIX` 는 117행에서 `smoke-backfill.ts` 몫인데 새 정의가 `marker.ts` 에 생겨 정의 위치가 `marker.ts` 가 되므로 177행 `toEqual([file])` 이 실패한다. 재내보내기 줄 `export { … } from` 은 정규식에 걸리지 않아 `smoke-backfill.ts` 쪽은 정의로 세지 않는다. 수정은 117행을 지우고 44~54행 `marker.ts` 목록에 더하는 것이다. 207~210행 시험은 `smoke-backfill` 에서 값을 import 하므로 재내보내기로 계속 통과한다 | `apps/web/server/smoke-marker/__tests__/export-contract.test.ts:8,41-144,160,165-181,207-210` |
| 새 이름만 더하는 경우는 깨지지 않는다(목록에 없으면 단언 대상이 아니다). 그래서 새 이름 추가와 900000 단언은 권장 사항이다 | `apps/web/server/smoke-marker/__tests__/export-contract.test.ts:171-180` |
| 그 밖의 시험은 export 목록을 단언하지 않는다. `smoke-marker/__tests__` 의 `Object.keys` 는 `smoke-run-summary-line.test.ts:38`(`formatSmokeRunSummary` 키 순서 시험이고 그 함수가 안 바뀌어 영향이 없다) · `smoke-markers-migration.test.ts:54` · `save-reading-marker-write.test.ts:103,112` · `smoke-marker-store.test.ts:222` · `save-reading-marker-argument.test.ts:28` 이고 모두 저장 파일·행 꼴이다. `server/metrics/__tests__` 에는 `Object.keys`·`import *` 와 `smoke-*` import 가 0건이다 | `apps/web/server/smoke-marker/__tests__/*.test.ts` · `apps/web/server/metrics/__tests__/*.test.ts` Grep |
| `smoke-marker-wiring.test.mjs` 는 `smoke.mjs` 글을 읽는 시험이라 이 task 가 `smoke.mjs` 를 안 건드리므로 영향이 없다. TASK-2 가 `runGuardedSmoke` 로 옮길 때 고칠 단언은 25·26행 위치 문자열 · 59~68행 5+1 개수 · 71~77행(`finishSmokeRun(` 한 번과 `process.exit(finished.exitCode)` 와 `stepsExitCode: summary.exitCode`)이다 | `scripts/smoke-marker-wiring.test.mjs:20-27,58-78` |

## 6. 자가검증 기록

### batch 1 (ADR-0038 6절 새 심볼 스텁과 export 계약 시험 이동)

| 항목 | 결과 |
|---|---|
| 바꾼 파일 | `marker.ts`·`smoke-backfill.ts`·`smoke-marker-store.ts`·`smoke-run-check.ts`·`scripts/smoke-lib.mjs`·`scripts/smoke-lib.d.mts` 와 엔지니어 시험 둘(`export-contract.test.ts`·`handle-check.test.ts`) |
| 테스트 | `apps/web/server/smoke-marker/__tests__/export-contract.test.ts` 에 「과거분 접두는 marker.ts 값을 smoke-backfill.ts 가 그대로 다시 내보낸다(ADR-0038 6절)」와 「점검 창 꼬리는 15분이다(ADR-0038 6절)」를 더했다. 같은 파일 `EXPORTS_BY_FILE` 에서 `BACKFILL_RUN_ID_PREFIX` 를 `marker.ts` 목록으로 옮기고 새 이름 아홉 개를 더했다. `apps/web/server/smoke-marker/__tests__/handle-check.test.ts` 의 저장소 대역 `fakeDeps` 에 새 두 메서드를 더했다(필수 칸이 늘어 typecheck 가 TS2322 로 실패했다) |
| 계획과 다른 점 | `handle-check.test.ts` 는 2절 표에 없었다. 인터페이스 필수 칸 추가로 typecheck 가 깨져 같은 PR 에서 대역만 고쳤다(task 2절 「엔지니어 소유 시험이 깨지면 같은 PR 에서」 범위) |
| 게이트 | `gate_verify.sh --base origin/epic/scripts-smoke-mjs-db-i2` 최종 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build). 앞선 두 회차는 병렬 부하 시간 초과(`match-share-box.test.tsx`·`result-row-writers.test.ts`, 다음 회차 `smoke-marker-wiring.test.mjs`)로 red 였고 네 파일을 `--only` 로 단독 실행하면 모두 green 이었다. 첫 회차의 typecheck 실패는 위 대역으로 고쳤다 |
| 단위 시험 수 | 변경 뒤 전체 4176건(첫 회차 4174 통과 + 시간 초과 2, 둘째 회차 4175 통과 + 시간 초과 1, 최종 회차 실패 0). 이 PR 이 더한 시험은 2건이고 지운 시험은 없다 |
| V3 인수 시험 | 머지 전(`a2e7f1b5`)과 뒤 모두 71건 중 67 통과 4 실패. 실패 testcase 이름이 같다: TC-scripts-smoke-mjs-db-005·006·007·008. TC-001~004·009 와 `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs` 는 머지 전후 모두 통과 |
| 스텁 기본값 | `context/TASK-0a.md` 4절 그대로. `checkSmokeRun` 의 `runId` 는 `""` 에서 `null` 로 바뀌었다(1절 판정). `finishSmokeRun` 은 JSDoc 형만 넓히고 몸체는 그대로 |

## N. Notes

- fan-in: graphify skip 사유는 worktree 에 `.planning/graphify-out/graph.json` 이 없어서다. 대신 Grep 으로 센 값이다. `SmokeMarkerStore` 사용 파일은 5곳(`smoke-marker-store.ts`·`handle-check.ts`·`smoke-marker-store.test.ts`·`export-contract.test.ts`·`smoke-backfill.ts`)이고 인터페이스 구현은 세 곳이다. 인수 시험 지원 파일(`marker-check-double.ts` 등)이 이 인터페이스를 객체 리터럴로 구현하는지는 확인하지 않았다. 두 메서드가 필수 칸이라 TASK-0d 가 확인할 자리다. `SmokeRunSummary`·`SmokeRunCheckResult` 는 `apps/web` 비시험 소스에서 `smoke-run-check.ts` 한 곳뿐이고 시험은 `smoke-run-summary-line.test.ts`·`export-contract.test.ts` 이며 인수 시험은 `smoke-run.test.ts`·`result-counts.test.ts` 다(caller 5 이하). 변경이 선택 칸 추가(`aborted?`)와 신규 export 중심이라 호환 전략은 필요 없다. `runId: string | null` 로 넓히는 것만 기존 소비자(`result-counts.test.ts` 146·156행)를 깨뜨리고 이는 TASK-0d 가 고친다.
- TASK-0d 에게: `checkSmokeRun` 반환이 아홉 칸(`mode`·`aborted`·`window` 추가)이고 끝 JSON 은 ADR 2.3 의 열 개라 TC-006 146·156·165행을 고칠 때 이 값이 기준이다. 스텁은 `runId: null` 이다.
- TASK-1 에게: 5절 (1) 추가의 `revisit-cli.ts`·`revisit-wrangler.ts` 연결을 본다. `smoke-marker-store.ts` 에 `BACKFILL_RUN_ID_PREFIX` 값 import 를 더할 때 `"./marker.ts"` 확장자를 붙인다.
- TASK-2 에게: 5절 (2)의 try 밖 자리(398~400행)를 `body` 안으로 옮길 때 `browser` 를 `finally` 에서 닫도록 묶는다. W1·W2 는 5절 (3)이다. `body` 가 `summarizeResults` 의 종료 코드를 돌려주면 결과 만들기와 무관한 문구 검사 실패도 `flowFailed` 가 되어 `aborted` 가 붙는다는 점을 설계 때 확인한다.
