<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: scripts-smoke-mjs-db-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
  - .planning/epics/scripts-smoke-mjs-db-i2/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 테스트 TC 열 개를 TASK-0a 스텁 대상으로 assertion 실패로 쓰고 1증분 TC-006 의 점검 기록 기대값을 열 칸으로 고친다

## 판정 요약

- 만드는 것: 이 에픽 인수 시험 파일 여섯(integration 다섯과 widget 하나)과 지원 도우미 둘을 만들고 1증분 `result-counts.test.ts` 의 TC-scripts-smoke-mjs-db-006 기대값 세 곳을 고친다. 코드와 스텁은 건드리지 않는다. 쓰자마자 TC-001~008·010 은 스텁 기본값 때문에 assertion 으로 실패하고 TC-009 만 통과한다.
- 지금 판정할 것(문서가 정한 가정이고 막는 것은 없다):
  - batch 를 권장 4개가 아니라 8개로 쪼갰다. 「파일 5개 또는 200줄 초과 시 분할」 규칙 때문이다. 파일과 TC 범위는 권장안과 같다(3절).
  - 구매 넣기는 테스트 계획 1절의 `createD1PurchaseStore` 가 아니라 1증분 시험이 쓰는 `d1Store(db).recordPurchase(...)` 로 한다. 둘 다 `purchases` 표에 `settled = 1` 행을 쓴다. 후자는 1증분 TC-005·007·008 이 이미 쓰는 검증된 길이다.
  - TC-004 는 `checkSmokeRun` 결과 단언(`r`)을 `summary.aborted` 단언 앞에 둔다. task V2 가 TC-004 의 첫 실패를 `checkSmokeRun` 결과 단언으로 못박았기 때문이다. TC 원문과 관측 순서만 다르고 값은 같다.
  - 쓰기 호출의 종류(「insert 를 담은 batch 1 · run 0」)를 가르려고 `countingD1` 위에 얹는 호출 기록 도우미 `support/db-calls.ts` 를 새로 둔다. `countingD1().writeCalls()` 는 batch 안 문장과 run 직접 호출을 가르지 못한다.
- 남은 위험: 이 시험은 `integration_test/acceptance`·`test/acceptance` 경로라 `typecheck`·`lint` 범위 밖이다. 타입 오류는 게이트가 못 잡으므로 V1 의 JSON 리포트에서 `TypeError`·`ReferenceError`·`Cannot find module` 이 0 인지로 본다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(형식 밖)를 냈다. task 의 V 줄이 `V1 [integration]:` 꼴이라 스크립트의 V 항목 정규식(`V1:` 꼴)이 읽지 못한다. 판정을 안 한 것이라 통과로 세지 않고 V1~V5 가 4절에 모두 있고 게이트 값이 `integration`·`widget`·`static` 뿐인 것을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 기준은 epic 가지 `origin/epic/scripts-smoke-mjs-db-i2` 에 TASK-0a 가 머지된 상태(HEAD `f75cf7b5`)다. 스텁 기본값은 `context/TASK-0a.md` 4절과 실제 파일이 같다(읽어서 확인했다). 두 가지가 사본 글보다 구체적이다.
  - `scripts/smoke-lib.mjs` 의 `runGuardedSmoke({ baseUrl, runId })` 스텁은 `body`·`fetch`·`log` 를 쓰지 않는다. `{ exitCode: 0, summary: { runId, baseUrl: origin, resultIds: [], unmarkedResultIds: null, markerCheck: "skipped" }, requests: 0, aborted: false }` 를 돌려준다. `formatSmokeRunStart` 는 `""` 다. 그래서 TC-003 은 `log` 단언이 반환 단언보다 먼저여야 첫 실패가 `log` 줄에서 난다.
  - `resolveSmokeMarker` 는 `backfill-` 아이디를 지금 받아 `{ runId }` 를 돌려준다. `BACKFILL_RUN_ID_PREFIX` 는 `marker.ts` 에 이미 `"backfill-"` 로 있고 `smoke-backfill.ts` 가 다시 내보낸다. 그래서 상수 머리 단언은 통과하고 TC-010 은 (가) 에서 실패한다.
- A2: 스텁은 throw 하지 않고 기본값을 돌려준다. 그래서 대부분 TC 는 호출을 감싸지 않고 값을 단언에 바로 쓴다. 기대가 throw 인 경우(TC-004 의 두 글과 TC-005 의 `from > to`)는 `expect(() => ...).toThrow()` 라 스텁에서는 「던지지 않았다」 assertion 으로 실패한다. `newSmokeRunId` 같은 호출은 모듈 최상위에서 부르지 않고 시험 안에서 부른다(구현이 던져 수집 오류가 나는 것을 막는다).
- A3: 모든 첫 후보 단언에 라벨(`expect(값, "라벨")`)을 단다. V1 의 PR 본문 표에 적을 「처음 실패한 단언」은 JSON 리포트 `failureMessages[0]` 첫 줄의 라벨에서 읽는다.
- A4: 새 시험 파일에는 `beforeAll`·`beforeEach`·`afterEach` 를 쓰지 않는다. TC 마다 새 DB 를 시험 안에서 만든다. 로그 모으기 `collectLogs` 도 시험 안에서 부르고 `finally` 로 되돌린다. 그래서 plan-qa-07(공통 머리에서 다른 task 몫 값을 견주지 않는다)이 구조로 지켜진다. 예외는 TC-009 이고 그 파일의 `afterEach` 는 1증분 파일 그대로 정리만 한다.
- A5: 테스트 이름 앞머리 TC-ID 전체 글자(`TC-scripts-smoke-mjs-db-i2-0NN`)는 `it(` 이름에 한 번만 쓴다. 주석·라벨·describe 에 같은 글자를 쓰면 V4 의 Grep 개수가 어긋난다. 다른 TC 를 가리킬 때는 「TC-006」 같은 짧은 꼴을 쓴다. 시험 파일에 `scripts/smoke.mjs` 라는 글자를 쓰지 않는다(`smoke-lib.mjs` 만 import 한다). 시험 대상 주소는 `https://smoke-target.test` 이고 시험 시크릿은 `TEST_SECRET`(44자)이다.
- A6: 시각은 모두 오프셋 붙은 ISO 문자열로 만들고 `TZ` 는 정하지 않는다. 시각 견줌은 `getTime()` 으로 한다. integration 시험 다섯의 머리에 `vi.mock("server-only", () => ({}))` 를 둔다. 이 파일들이 import 하는 모듈은 `server-only` 를 읽지 않지만(1증분 형제 파일이 대체 없이 돈다) 테스트 계획 1절 규칙에 맞춘다. 해는 없다. TC-009 는 1증분 파일의 대체 묶음을 그대로 옮긴다.
- A7: 새 화면이나 뷰를 띄우는 task 가 아니라 컨테이너 대안 검토는 해당 없다.

실제 심볼 이름(파일을 읽어 확인한 값이다. 사본과 다른 곳은 비고에 적었다):

| 쓰임 | 심볼 | 모듈 | 비고 |
|---|---|---|---|
| 시험 DB | `sqliteD1()` | `@/lib/__tests__/sqliteD1` | 맨 대역. batch 성질에 기대는 단언은 `countingD1(...)` 위에서 한다 |
| 호출 수 | `countingD1(db)` 의 `batchCalls()`·`runCalls()`·`writeCalls()` | `@/test-support/smoke-marker` | `writeCalls()` 는 문장마다 1(run·first·batch 안 문장 모두) |
| 결과 넣기 | `insertReading(db, id, createdAt)` | `../scripts-smoke-mjs-db/support/shared` | 결과 표 이름 `readings`. 1증분 TC-005 와 같은 방식 |
| 표 읽기 | `snapshot(db, "readings" \| "purchases" \| "smoke_markers")`·`tryJson`·`countRows` | 같은 파일 | `select * from <표> order by 1` |
| 확인 경로 대역 | `markerCheckDouble({ baseUrl, answer })` 가 `{ fetch, attempted, requests }` 를 돌려준다 | `../scripts-smoke-mjs-db/support/marker-check-double` | `answer` 는 `{ kind: "ok", unmarked: string[] }` 또는 `{ kind: "not-found" }`. 요청 기록·200·404·그 밖 주소 throw 라 1절 규칙과 같아 그대로 import 한다 |
| 결과 목록 | `createD1ResultCreatedSource(db).listResultsCreated()` | `@/server/metrics/result-created-source` | ResultCreatedSource 의 D1 구현 이름 |
| 전환 입력 | `createD1ConversionSource(db)` 의 `listPersonalResults()`·`listLuckDeepPurchases()` | `@/server/metrics/conversion-source` | |
| 표지 저장소 | `createD1SmokeMarkerStore(db)` 의 `listMarkedResultIds`·`addMarkers(ids, runId, now)`·`listMarkers`·`removeBackfillMarkers` | `@/server/smoke-marker/smoke-marker-store` | 새 둘은 스텁(`[]`·`{ removed: [] }`) |
| 구매 넣기 | `d1Store(db).recordPurchase("luck-deep", targetId, "tx-<id>", true, { amount: LUCK_DEEP_AMOUNT, paymentId: "pay-<id>" })` | `@/lib/db/d1` | 사본의 `createD1PurchaseStore` 는 `@/server/purchases/d1-purchase-store` 에 있으나 1증분 시험은 쓰지 않는다. 같은 표에 같은 행을 쓴다 |
| 구매 금액 | `LUCK_DEEP_AMOUNT` | `../result-expectation-gap/ops-conversion-rows` | 시험 파일 기준 상대 경로 |
| 결제 확인 구매 | `createD1SettledPurchaseTargetSource(db).listSettledTargetIds()` | `@/server/metrics/smoke-backfill` | |
| 기간·비율 | `parsePeriod(from, to)`·`ratePercent(n, d)`(반환 `number \| null`) | `@/server/metrics/period` | |
| 결과 수 계산 | `RESULT_COUNT_SCRIPTS`·`computeConversionExcludingMarked`·`formatMarkedConversion`·`computeYearlyRevisitExcludingMarked`·`formatMarkedYearlyRevisit`·`computeConversion` | `@/server/metrics/smoke-exclusion`·`@/server/metrics/conversion` | 목록은 둘(`conversion-rate`·`yearly-revisit`) |
| 점검 | `parseSmokeRunSummary`·`checkSmokeRun`·`checkSmokeWindow`·`inRunWindow`·`formatSmokeRunCheck`·`RUN_WINDOW_TAIL_MS` | `@/server/metrics/smoke-run-check` | |
| 과거분 | `DEPLOY_WINDOW_MS`·`BACKFILL_RUN_ID_PREFIX`·`backfillRunId`·`parseDeployTimes`·`selectBackfillCandidates`·`formatBackfillCandidates`·`formatCandidateList`·`parseCandidateList`·`applyBackfill`·`formatBackfillApply`·`removeBackfill`·`formatBackfillRemove` | `@/server/metrics/smoke-backfill` | |
| 표지 판정 | `resolveSmokeMarker(headers, secret)`·`SMOKE_TOKEN_HEADER`·`SMOKE_RUN_HEADER`·`BACKFILL_RUN_ID_PREFIX` | `@/server/smoke-marker/marker` | 반환 `{ runId }` 또는 `null`. 거부 로그는 `console.warn("smoke_marker_rejected reason=run_id")` |
| 연기 테스트 | `runGuardedSmoke`·`formatSmokeRunStart`·`formatSmokeRunSummary`·`newSmokeRunId` | `../../../scripts/smoke-lib.mjs` | 타입은 `scripts/smoke-lib.d.mts`. 시험 파일 깊이가 1증분과 같아 상대 경로도 같다 |

## 2. 영향 파일

실재 확인: 수정·참조 파일은 Read 로 열었다. 신규 파일의 상위 디렉터리(`integration_test/acceptance/`·`test/acceptance/`)는 실재한다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` | 수정 | TC-006 기대값 세 곳(146행 `toEqual`·156행 `toEqual`·165행 `toHaveLength`). 다른 줄은 손대지 않는다 | read |
| `integration_test/acceptance/scripts-smoke-mjs-db-i2/support/shared.ts` | 신규 | `TEST_SECRET`·`RUN_A`(`smoke-20261115T120000Z-a1b2c3`)·`collectLogs` | read |
| `integration_test/acceptance/scripts-smoke-mjs-db-i2/support/db-calls.ts` | 신규 | 호출 기록 도우미(batch·run·first 와 SQL 기록) | read |
| `integration_test/acceptance/scripts-smoke-mjs-db-i2/result-counts.test.ts` | 신규 | TC-001 | read |
| `integration_test/acceptance/scripts-smoke-mjs-db-i2/marker-prefix.test.ts` | 신규 | TC-010 | read |
| `integration_test/acceptance/scripts-smoke-mjs-db-i2/backfill.test.ts` | 신규 | TC-006·007·008 과 파일 안 도우미 `seedBackfillStore` | read |
| `integration_test/acceptance/scripts-smoke-mjs-db-i2/run-check.test.ts` | 신규 | TC-002·004·005 | read |
| `integration_test/acceptance/scripts-smoke-mjs-db-i2/smoke-guard.test.ts` | 신규 | TC-003 과 파일 안 도우미 `resultCreateDouble` | read |
| `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx` | 신규 | TC-009. 1증분 `test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx` 를 옮겨 TC-ID·임시 폴더 접두·금지 낱말만 바꾼다 | read |
| `.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0d.md` | 신규 | 이 문서(V5 의 diff 허용 목록) | read |

import 만 하고 고치지 않는 파일(실재 확인):
- 1증분 지원: `integration_test/acceptance/scripts-smoke-mjs-db/support/shared.ts`·`.../support/marker-check-double.ts`·`integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts`
- 시험 도움: `apps/web/test-support/smoke-marker.ts`·`apps/web/lib/__tests__/sqliteD1.ts`
- 스텁: `apps/web/server/metrics/{smoke-exclusion,smoke-run-check,smoke-backfill,result-created-source,conversion-source,period}.ts`·`apps/web/server/smoke-marker/{marker,smoke-marker-store}.ts`·`scripts/smoke-lib.mjs`·`scripts/smoke-lib.d.mts`
- GA4 준비: `test/acceptance/e2-e3-54-23/support/{shared,task7-support}.ts`·`integration_test/acceptance/e2-e3-54-23/support/{module-holders,result-world}.ts`·`integration_test/acceptance/result-expectation-gap/support/{english-context,browser-context}.ts`·`integration_test/acceptance/open-to-unlock/support/{store-holder,page-env,sessions}.ts`·`integration_test/acceptance/global-launch/support/render.ts`

**손대지 말 것**: 스텁·공용 타입·`apps/web/test-support/smoke-marker.ts`·`sqliteD1()`(엔지니어 소유이고 결함이 보이면 고치지 않고 멈춘다). `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs`. 1증분 시험의 TC-006 밖 줄(특히 TC-005·007·008 의 기대값과 다른 파일). vitest 공유 설정. CI·`package.json`. e2-e3-54-23 GA4 시험.

## 3. Commit 로드맵

분할 사유: 권장안(4 batch)은 시험 코드 줄 수가 batch 2·3 에서 200줄을 넘는다(`backfill.test.ts` 하나가 도우미를 포함해 약 230줄이다). 그래서 같은 파일과 TC 범위를 8 batch 로 나눴다. batch 4·5 는 같은 파일(`backfill.test.ts`)에 TC 를 이어 붙이며 앞 batch 의 TC 줄은 건드리지 않는다. 이 task 는 결함 종류 다섯을 새로 쓰는 코드가 아니라 시험 자체를 쓰므로 별도 단위 시험 파일은 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 1증분 TC-006 기대값을 열 칸으로 | `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` | 4절 V3 명령. 1증분 TC-001~004·009 통과 · 005·006·007·008 실패(006 은 스텁 때문에 `r.unmarked` 단언에서 실패) |
| 2 | 결과 수 TC-001 과 이 에픽 공통 값 | `integration_test/acceptance/scripts-smoke-mjs-db-i2/support/shared.ts`·`.../result-counts.test.ts` | 이 파일만 돌려 TC-001 이 `m.conversion` 단언에서 실패 |
| 3 | 표지 접두 TC-010 | `.../marker-prefix.test.ts` | TC-010 이 (가) `null` 단언에서 실패 |
| 4 | 과거분 후보 TC-006 과 시드 도우미 | `.../backfill.test.ts`(도우미 `seedBackfillStore` 와 TC-006) | TC-006 이 `c.resultIds` 단언에서 실패 |
| 5 | 호출 기록 도우미와 과거분 적용·빼기 TC-007·008 | `.../support/db-calls.ts`·`.../backfill.test.ts`(TC-007·008 추가) | TC-007 이 `r1` 단언에서 · TC-008 이 `x` 단언에서 실패 |
| 6 | 점검 TC-002·004·005 | `.../run-check.test.ts` | TC-002 `summary.runId` · TC-004 `r` · TC-005 `r.mode` 단언에서 실패 |
| 7 | 연기 테스트 가드 TC-003 | `.../smoke-guard.test.ts` | TC-003 이 `log` 시작 줄 단언에서 실패 |
| 8 | GA4 기준선 TC-009 와 전체 점검 | `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx` | TC-009 통과. 4절 V1·V4·V5 전체 명령 |

### batch 1 상세(1증분 TC-006 세 곳)

행 번호는 파일에서 확인했다(144~165행). `checkSmokeRun` 반환과 끝 JSON 을 견주는 두 `toEqual` 객체에 세 칸을 더하고 키 수만 바꾼다. 다른 단언(168~182행의 새는 정도 셋 포함)은 그대로 둔다.

- 146행 `expect(r, "점검 결과").toEqual({` 안에서 `runId: RUN_A` 앞에 `mode: "summary", aborted: false, window: null,` 를 더한다. 나머지 `runId`·`checked`·`missingFromResults`·`unmarked`·`unmarkedResultIds`·`leak` 은 그대로다.
- 156행 `expect(record, "점검 출력의 마지막 JSON 줄").toEqual({` 안에서 `record: "smoke_run_checked",` 다음에 같은 세 칸 `mode: "summary", aborted: false, window: null,` 를 더한다.
- 165행 `.toHaveLength(7)` 을 `.toHaveLength(10)` 으로 바꾼다. 라벨 글(「점검 기록의 키 수」)은 그대로 둔다.
- 갱신 뒤에도 이 TC 는 스텁 때문에 red 다. 첫 실패는 145행 `r.unmarked`(스텁 0 대 기대 1)이고 갱신한 줄은 구현 task 가 green 으로 만들 때 처음 평가된다.

### 공통 틀(batch 2~8 파일 머리)

- integration 시험은 머리 첫 줄이 `// @vitest-environment node` 이고 이어서 `vi.mock("server-only", () => ({}))`·`vi.setConfig({ testTimeout: 60_000 })`(1증분과 같다)를 둔다.
- import 경로: 앱 모듈은 `@/...` · 1증분 지원은 `../scripts-smoke-mjs-db/support/...` · `smoke-lib.mjs` 는 `../../../scripts/smoke-lib.mjs`.
- 이 에픽 `support/shared.ts` 는 `export const TEST_SECRET = "crossfate-acceptance-smoke-secret-0123456789"`·`export const RUN_A = "smoke-20261115T120000Z-a1b2c3"`와 1증분 `collectLogs` 를 옮긴 `collectLogs(run)` 을 둔다. `collectLogs` 는 console 의 log·warn·error 를 모아 문자열 배열로 돌려주고 `finally` 에서 `mockRestore` 한다. 앱 모듈을 import 하지 않아 가볍다(`vitest` 의 `vi` 와 `node:util` 만 쓴다).

### batch 5 도우미 `support/db-calls.ts`

- `recordDbCalls(db: D1Database)` 는 `{ db: D1Database; calls: DbCall[]; reset(): void }` 를 돌려준다. `DbCall = { kind: "batch" | "run" | "first"; sqls: string[] }` 이다.
- 겉문장은 `bind`(같은 SQL 로 새 겉문장을 감싸 반환)·`first`·`run` 만 낸다. 안쪽 문장은 `WeakMap<겉문장, 안쪽문장>` 으로 든다. `run`·`first` 는 부르는 순간 기록한다.
- `batch(statements)` 는 겉문장을 안쪽으로 풀어 `db.batch` 에 넘기고 `{ kind: "batch", sqls }` 를 기록한다. `countingD1.batch` 가 안쪽 문장을 `WeakMap` 으로 알아보므로 반드시 풀어서 넘긴다. 그대로 넘기면 겉문장을 몰라 던진다.
- `callsWith(calls, kind, verb)` 는 `kind` 가 같고 `sqls` 중 하나가 `^\s*<verb>\b`(대소문자 무시)인 호출만 거른다. `countingD1.batch` 가 내는 `begin`·`commit` 은 안쪽 db 로 가서 기록에 섞이지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2~8 | integration | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/ test/acceptance/scripts-smoke-mjs-db-i2/ --reporter=json --outputFile=/Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-scripts-smoke-mjs-db-i2-TASK-0d.acc.json` 로 저장소 밖 파일에 받는다. 그 파일에서 TC 열 개의 `status` 를 센다(001~008·010 은 `failed` 아홉 개 · 009 는 `passed`). `failureMessages` 에 `AssertionError` 만 있고 `TypeError`·`ReferenceError`·`SyntaxError`·`Cannot find module`·`Failed to resolve import` 가 0 임을 Grep 으로 센다. 각 TC 의 `failureMessages[0]` 첫 줄(라벨)을 PR 본문 표에 옮긴다 | V1 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/ test/acceptance/scripts-smoke-mjs-db-i2/` 에서 TC-scripts-smoke-mjs-db-i2-001~008·010 이 모두 assertion 으로 실패하고(import·구문·타입·모듈 없음 오류 0) TC-scripts-smoke-mjs-db-i2-009 는 통과한다. 처음부터 green 인 TC 는 테스트 계획이 `baseline: green` 을 단 TC-009 하나뿐이다. TC 마다 처음 실패한 단언을 PR 본문 표에 적는다. |
| V1 | 8 | widget | `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx` 를 jsdom 에서 돌린다. `ResultViewTracker` 한 번 렌더 뒤 `result_view` 1건(`{ type_key, type_changed: "false" }`)과 `followLuckDeepEntryForTest`(KR·판매 열림·구매 없음) 뒤 `checkout_view` 1건(`{ product: "luck-deep" }`)이 나가고 이벤트 글에 `smoke`·`backfill` 이 없다 | (V1 과 같다. TC-009 가 통과하는 부분) |
| V2 | 3·6·7 | integration | 위 JSON 에서 TC 별 첫 라벨이 아래 TC 표의 「첫 실패 단언」 칸과 같은지 본다. TC-002 `summary.runId` · TC-004 `r`(`checkSmokeRun` 결과) · TC-005 `r.mode`(`checkSmokeWindow` 결과) · TC-003 `log` 시작 줄 · TC-010 (가) `null`. 상수 머리 단언(`RESULT_COUNT_SCRIPTS`·`RUN_WINDOW_TAIL_MS`·`DEPLOY_WINDOW_MS`·`BACKFILL_RUN_ID_PREFIX`)은 실패 메시지에 나오지 않는다 | V2 [integration]: TC 하나가 공통 머리 단언에서 함께 멈추지 않는다. V1 의 PR 본문 표에서 TC-002·004·005 의 첫 실패가 각각 `parseSmokeRunSummary`·`checkSmokeRun`·`checkSmokeWindow`(또는 `inRunWindow`) 결과 단언이고, TC-003 의 첫 실패가 `runGuardedSmoke` 의 `log`·반환 단언이며, TC-010 의 첫 실패가 (가) 의 `resolveSmokeMarker` 반환 단언이다. 각 TC 의 상수 머리 단언(2절의 상수 목록)은 통과한다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | integration | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ --reporter=json --outputFile=<저장소 밖>.json`. 1증분 TC-006 은 assertion 으로 `failed` · TC-001~004·009 는 `passed` · TC-005·007·008 은 `failed`(갱신 전과 같다). 갱신 전 상태는 batch 1 직전에 같은 명령으로 한 번 받아 둔다 | V3 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/` 에서 1증분 TC-scripts-smoke-mjs-db-006 이 기대값 갱신 뒤에도 assertion 으로 실패하고(스텁) 그 파일의 키 수 단언이 `toHaveLength(10)` 이며, TC-001~004·009 는 갱신 전과 같이 통과하고 TC-005·007·008 은 갱신 전과 같이 실패한다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | static | `git diff origin/epic/scripts-smoke-mjs-db-i2...HEAD -- integration_test/acceptance/scripts-smoke-mjs-db/` 가 `result-counts.test.ts` 한 파일의 TC-006 안 세 곳(추가 두 덩이와 `7` 을 `10` 으로)만 바꾼다. Grep 으로 `toHaveLength(10)` 한 줄을 확인한다 | `git diff origin/epic/scripts-smoke-mjs-db-i2...HEAD -- integration_test/acceptance/scripts-smoke-mjs-db/` 가 `result-counts.test.ts` 의 TC-006 안 세 곳만 바꾼다. |
| V4 | 8 | static | 두 디렉터리를 Grep `TC-scripts-smoke-mjs-db-i2-0[0-9]{2}`(`output_mode` 는 `count` 와 `content`)로 센다. 001~010 이 각각 정확히 한 번이고 파일별 TC 가 3절·아래 TC 표와 같다. TASK-1 몫(001·006·007·008·009·010)과 TASK-2 몫(002·003·004·005)이 한 파일에 섞이지 않는다. Grep `scripts/smoke\.mjs` 는 두 디렉터리에서 0 이다 | V4 [static]: `integration_test/acceptance/scripts-smoke-mjs-db-i2/`·`test/acceptance/scripts-smoke-mjs-db-i2/` 의 테스트 이름 앞머리 TC-ID 를 Grep(`TC-scripts-smoke-mjs-db-i2-0[0-9]{2}`)으로 세면 001~010 이 각각 정확히 한 번 나온다. 한 시험 파일에 TASK-1 몫(001·006·007·008·009·010)과 TASK-2 몫(002·003·004·005)이 섞이지 않는다. 시험 파일이 `scripts/smoke.mjs` 를 import 하지 않는다. |
| V5 | 8 | static | `corepack pnpm test --exclude '**/acceptance/**' --reporter=json --outputFile=<저장소 밖>.unit.json` 결과의 파일 이름에 `scripts-smoke-mjs-db-i2` 가 든 것이 0개다. `corepack pnpm typecheck` 종료 코드는 0 이다. `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 는 2절 신규·수정 열 줄뿐이다. 마지막으로 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/scripts-smoke-mjs-db-i2` 래퍼로 게이트를 돈다(래퍼만 쓴다) | V5 [static]: `corepack pnpm test --exclude '**/acceptance/**'` 출력에 `scripts-smoke-mjs-db-i2` 가 든 시험 파일이 0개이고 `corepack pnpm typecheck` 가 종료 코드 0 이다. `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 `integration_test/acceptance/scripts-smoke-mjs-db-i2/`·`test/acceptance/scripts-smoke-mjs-db-i2/` 아래 파일, `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts`, 이 task 의 구현 문서 `.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0d.md` 만 담는다. <!-- style-exempt: task V 원문 인용 --> |

### TC 별 작성 명세

TC 원문은 `context/TASK-1.md` 6절 · `context/TASK-2.md` 4절 · `context/TASK-0d.md` 1절이 정본이다. 여기는 실패 지점과 스텁 위 구성만 적는다.

| TC | 파일 | 테스트 이름 | 머리 상수 단언(그 TC 안) | 스텁 위 첫 실패 단언 | assertion 실패로만 나게 하는 법 |
|---|---|---|---|---|---|
| 001 | `i2/result-counts.test.ts` | `TC-scripts-smoke-mjs-db-i2-001 결과 수 스크립트 둘이 표지된 결과를 분모와 분자에서 빼고 뺀 수를 함께 낸다` | `RESULT_COUNT_SCRIPTS` 가 `["conversion-rate", "yearly-revisit"]`(통과). 목록이 늘면 라벨로 「그 스크립트마다 결과 수 7·뺀 수 3 단언을 더한다」 를 안내한다. 이어 `listMarkedResultIds` 가 `{c08, c09, c10}`(실제 저장소라 통과) | 전환 계산 `m.conversion` 의 `results`·`convertedResults`·`ratePercent`·`orphanPaid` 를 `{ 7, 1, ratePercent(1, 7), 0 }` 과 견주는 단언(스텁은 `results` 0 · `ratePercent` null) | 스텁이 기본값만 돌려주므로 호출을 감싸지 않는다. 출력 줄 JSON 은 `tryJson` 으로 읽어 `null` 이어도 던지지 않는다 |
| 006 | `i2/backfill.test.ts` | `TC-scripts-smoke-mjs-db-i2-006 과거분 후보는 배포 창 안이고 구매 없는 표지 없는 결과만 담고 수는 표지 뺀 결과로 세며 아무것도 쓰지 않는다` | `DEPLOY_WINDOW_MS` 가 `1_800_000`(통과) | `c.resultIds` 가 `["w1", "w2"]`(스텁은 `[]`). `parseDeployTimes` 결과를 따로 단언하지 않는다(다른 스텁이 첫 실패가 되지 않게 한다) | 감싸지 않는다. 오프셋 없는 배포 시각이 던지는 단언은 맨 끝에 둔다 |
| 007 | 같은 파일 | `TC-scripts-smoke-mjs-db-i2-007 과거분 적용은 목록의 두 아이디에만 과거분 표지 행을 더하고 결과 표를 바꾸지 않는다` | `BACKFILL_RUN_ID_PREFIX` 가 `"backfill-"`(통과) | `r1` 의 `runId`·`listed`·`skippedMissing`·`added` 를 `{ "backfill-20261115T130000Z", 2, 0, 2 }` 와 견주는 단언(스텁은 `runId ""` · `listed 0`). `backfillRunId(now)` 와 문자열의 견줌은 이 단언 뒤에 둔다 | 감싸지 않는다 |
| 008 | 같은 파일 | `TC-scripts-smoke-mjs-db-i2-008 표지 빼기는 과거분 표지 하나만 지우고 연기 테스트 표지와 표지 없는 아이디는 건너뛴다` | 없음 | `x` 의 `listed`·`removed`·`removedResultIds`·`skippedSmokeRun`·`skippedUnmarked` 를 `{ 3, 1, ["w1"], ["m1"], ["o1"] }` 와 견주는 단언(스텁은 전부 0 · `[]`). 전제의 `applyBackfill` 결과는 단언하지 않는다 | 스텁 `removeBackfillMarkers(["m1"])` 는 `{ removed: [] }` 라 우연히 통과하지만 첫 실패 뒤에 있어 상관없다 |
| 010 | `i2/marker-prefix.test.ts` | `TC-scripts-smoke-mjs-db-i2-010 연기 테스트 표지는 backfill- 로 시작하는 실행 아이디를 받지 않는다` | `marker.ts` 의 `BACKFILL_RUN_ID_PREFIX` 가 `"backfill-"`(통과) | (가) `resolveSmokeMarker(...)` 반환이 `null`(지금은 `{ runId: "backfill-20261115T130000Z" }`). 로그 단언은 그 뒤에 둔다 | 감싸지 않는다. 경우마다 `collectLogs` 로 경고 줄을 모은다. (가)·(나) 만 `smoke_marker_rejected` 와 `reason=run_id` 를 찾고 모든 로그에 `TEST_SECRET` 이 없음을 본다. 마지막 단언으로 `smoke-backfill.ts` 의 `BACKFILL_RUN_ID_PREFIX` 도 같은 값이어야 한다(통과) |
| 009 | `test/.../ga4-baseline.test.tsx` | `TC-scripts-smoke-mjs-db-i2-009 표지 2증분 판에서도 결과 화면·결제 구획의 기존 GA4 이벤트가 앞 에픽 정의 그대로 나간다` | 없음 | 없음(통과해야 한다) | 1증분 파일을 옮긴다 |
| 002 | `i2/run-check.test.ts` | `TC-scripts-smoke-mjs-db-i2-002 끝까지 간 실행 요약을 넣으면 표지 점검이 결과 표에 있고 표지 없는 아이디만 세고 중단 표시를 내지 않는다` | 없음 | `summary.runId` 가 `RUN_A`(스텁은 `""`) | 요약 글은 시작 줄 · 사람이 읽는 줄 둘 · 요약 줄 순서의 문자열로 직접 쓴다(`formatSmokeRunSummary` 를 쓰지 않아 연기 테스트 쪽 구현과 독립이다). `existing`·`marked` 는 실제 D1 구현으로 읽는다 |
| 004 | 같은 파일 | `TC-scripts-smoke-mjs-db-i2-004 부분 요약을 넣으면 표지 점검이 표지 없는 아이디를 세고 중단된 실행이라고 표시한다` | 없음 | `r`(`checkSmokeRun` 결과)의 `mode`·`aborted`·`window`·`checked`·`missingFromResults`·`unmarked`·`unmarkedResultIds`·`leak` 를 `{ "summary", true, null, 2, 0, 1, ["r-b"], "1_2" }` 와 견주는 단언(스텁은 `aborted null`). `summary.aborted` 단언은 그 뒤에 둔다 | 요약 줄은 `"aborted":true` 를 담은 문자열 literal 이다. 바꾼 두 글(`false`·`"yes"`)은 `expect(() => parseSmokeRunSummary(...)).toThrow()` 로 맨 끝에 둔다 |
| 005 | 같은 파일 | `TC-scripts-smoke-mjs-db-i2-005 시각 창 모드는 시작부터 끝 뒤 15분 미만의 표지 없는 결과만 센다` | `RUN_WINDOW_TAIL_MS` 가 `900_000`(통과) | `r.mode` 가 `"window"`(스텁은 `"summary"`) | `from > to` 는 `toThrow` 로 맨 끝에 둔다. 경계 넷은 `inRunWindow` 를 `[true, true, false, false]` 와 견준다 |
| 003 | `i2/smoke-guard.test.ts` | `TC-scripts-smoke-mjs-db-i2-003 결과 하나를 만든 뒤 둘째 결과 만들기가 500 이면 연기 테스트 가드가 그 아이디와 중단 표시로 요약을 내고 1 로 끝난다` | 없음 | 경우 (i) 의 `log[0]` 을 JSON 으로 읽은 `kind` 가 `"smoke_run_start"`(스텁은 `log` 가 빈 배열이라 `undefined`) | 경우마다 같은 보조 함수가 「log 첫 줄 · 마지막 줄」 단언을 먼저 하고 반환값·`logError`·확인 요청 단언을 나중에 부른다. 스텁의 `summary.runId`·`requests 0` 이 첫 실패를 가리지 않게 순서를 지킨다 |

#### 시드와 값 요약

TC 원문과 같은 값만 모았다.

- TC-001: `sqliteD1()` 에 c01~c10 을 `2026-11-03T12:00:00+09:00` 부터 한 시간 간격으로 `insertReading` 한다. `addMarkers(["c08", "c09", "c10"], RUN_A, 2026-11-03T23:00:00+09:00)`. `recordPurchase` 를 c01 과 c10 에 하나씩 한다. 기간은 `2026-11-02T00:00:00+09:00` 부터 `2026-11-09T00:00:00+09:00` 까지다.
  - 해 단위는 `createD1ResultCreatedSource(db).listResultsCreated()` 와 `[]`(재열람 행)로 `computeYearlyRevisitExcludingMarked` 를 부르고 `formatMarkedYearlyRevisit(y, 2026-11-15T21:00:00+09:00)` 를 본다.
  - 기대: `뺀 표지 결과 수: 3` 이 정확히 한 줄이다. 마지막 줄 JSON 은 `results` 7 · `convertedResults` 1 · `excludedMarked` 3 이다(해 단위는 `excludedMarked` 3).
  - 대조는 `delete from smoke_markers` 뒤 같은 계산이다. 전환은 `results` 10 · `convertedResults` 2 · `excludedMarked` 0 이고 `all.conversion` 이 `computeConversion(personal, purchases, period)` 와 깊게 같다. 해 단위 분모는 10 이고 `excludedMarked` 는 0 이다.
- TC-006·007·008 시드 `seedBackfillStore(db)`(`db = countingD1(sqliteD1())`): T1 = `2026-11-05T10:00:00+09:00` 이고 T2 = `2026-11-06T15:00:00+09:00` 이다.
  - 결과: `w1` = T1+5분 · `w2` = T2+29분 59초 · `w3` = T1+10분(결제 확인 luck-deep 구매 하나) · `o1` = T1+30분 · `o2` = T1−1분 · `m1` = T2+3분(`addMarkers(["m1"], RUN_A, T2+3분)`).
  - 배포 파일 글은 `# 운영 배포\n\n<T1>\n<T2>\n` 이고 기간은 `2026-11-01T00:00:00+09:00` 부터 `2026-11-10T00:00:00+09:00` 까지다.
- TC-006: `selectBackfillCandidates(await createD1ResultCreatedSource(db).listResultsCreated(), await createD1SettledPurchaseTargetSource(db).listSettledTargetIds(), await createD1SmokeMarkerStore(db).listMarkedResultIds(), parseDeployTimes(글), parsePeriod(S, E))`.
  - 기대: `resultIds ["w1", "w2"]` · `deployCount 2` · `unmarked`(만든 시각 순) `[o2 out, w1 in, w3 in, o1 out, w2 in]` · `unmarkedResults 5` · `unmarkedInWindow 3` · `windowSharePercent` = `ratePercent(3, 5)`.
  - `formatBackfillCandidates` 의 JSON 줄은 `unmarked_result` 다섯(키는 `record`·`resultId`·`window` 만이고 `m1` 줄은 없다)과 마지막 `unmarked_result_summary`(`candidates 2` · `unmarkedResults 5` · `unmarkedInWindow 3`)다.
  - `parseCandidateList(formatCandidateList(c))` 는 `["w1", "w2"]` 다. 부르기 전후 세 표 스냅숏이 같고 `db.writeCalls()` 의 증가는 0 이다.
- TC-007: `now = 2026-11-15T22:00:00+09:00`(`backfill-20261115T130000Z`). 목록 글은 아이디 `w1`·`w2` 다.
  - `spy = recordDbCalls(db)` 의 `spy.db` 로 `deps = { results: createD1ResultCreatedSource(spy.db), markers: createD1SmokeMarkerStore(spy.db) }` 를 만들고 `spy.reset()` 뒤 `applyBackfill` 을 부른다.
  - 기대: `callsWith(calls, "batch", "insert")` 길이 1 · `callsWith(calls, "run", "insert")` 와 `callsWith(calls, "first", "insert")` 길이 0.
  - 기대: `smoke_markers` 가 정확히 두 행 늘고 늘어난 행은 `w1`·`w2` 다(`run_id` 는 `backfill-20261115T130000Z` 이고 `marked_at` 의 `getTime()` 은 `now` 와 같다). `m1` 행은 적용 전 값 그대로다. 결과 표와 구매 표 스냅숏은 불변이다. `formatBackfillApply(r1)` 마지막 줄 JSON 의 `added` 는 2 다.
- TC-008: 위 시드에 `applyBackfill` 로 `w1`·`w2` 를 적용한다. 빼기 글은 `# 뺄 표지\n\nw1\nm1\no1\nw1\n` 이다. `spy.reset()` 뒤 `x = await removeBackfill(rm, createD1SmokeMarkerStore(spy.db))` 와 `out = formatBackfillRemove(x)` 를 부른다.
  - 기대: `x` 는 `{ 3, 1, ["w1"], ["m1"], ["o1"] }` 이다. `callsWith(calls, "batch", "delete")` 길이 1 · `callsWith(calls, "run", "delete")` 길이 0 · insert 와 update 를 담은 호출(어느 kind 든)은 0 이다.
  - 기대: `smoke_markers` 는 `m1`(`RUN_A`)과 `w2`(`backfill-20261115T130000Z`) 두 행이고 값은 빼기 전 스냅숏에서 `w1` 행만 뺀 것과 같다. 결과 표와 구매 표 스냅숏은 불변이다.
  - 기대: `out` 마지막 줄 JSON 의 키는 `record`·`listed`·`removed`·`removedResultIds`·`skippedSmokeRun`·`skippedUnmarked` 이고 `record` 는 `smoke_marker_removed` 이며 값은 `x` 와 같다.
  - 따로: `removeBackfillMarkers(["m1"])` 는 `{ removed: [] }` 이고 `m1` 행이 그대로다. `removeBackfillMarkers([])` 는 `{ removed: [] }` 이고 `countingD1` 의 `batchCalls()`·`runCalls()` 증가가 0 이다. `listMarkers(["o1", "w2", "m1"])` 는 `[{ resultId: "w2", runId: "backfill-20261115T130000Z" }, { resultId: "m1", runId: RUN_A }]` 다.
- TC-002·004: `sqliteD1()` 에 `r-a`·`r-b` 를 넣고(만든 시각은 `2026-11-15T12:00:00+09:00` 근처 아무 값) `r-a` 에만 `RUN_A` 표지를 단다. `existing` 은 `listResultsCreated()` 의 아이디 집합이고 `marked` 는 `listMarkedResultIds()` 다. 점검 시각은 `2026-11-15T21:30:00+09:00` 이다.
  - TC-002 기대: `mode "summary"` · `aborted false` · `window null` · `runId RUN_A` · `checked 3` · `missingFromResults 1` · `unmarked 1` · `unmarkedResultIds ["r-b"]` · `leak "1_2"`. `중단된 실행: 아니오` 줄이 한 줄이고 `예` 줄은 없다. 끝 JSON 키는 `record`·`mode`·`runId`·`aborted`·`window`·`checked`·`missingFromResults`·`unmarked`·`unmarkedResultIds`·`leak` 열 개다(정렬해 견준다). 출력 어디에도 `1990-05-15` 가 없다.
  - TC-004 기대는 TC 원문 그대로다(`checked 2` · `missingFromResults 0` · `unmarked 1` · `["r-b"]` · `aborted true`).
- TC-005: S = `2026-11-15T10:00:00+09:00` 이고 E = `2026-11-15T10:20:00+09:00` 이다. `p0` = S−1분 · `p1` = S+5분(`RUN_A` 표지) · `p2` = S+10분 · `p3` = E+10분 · `p4` = E+20분.
  - 기대는 TC 원문 그대로다(`checked 3` · `unmarked 2` · `["p2", "p3"]` · `leak "1_2"` · `window` JSON `{"from":"2026-11-15T01:00:00.000Z","to":"2026-11-15T01:20:00.000Z"}`). `점검 창:` 줄은 하나이고 `중단된 실행:` 줄은 없다. 점검 시각은 `2026-11-15T11:00:00+09:00` 이다. `checkSmokeWindow(results, marked, window, RUN_A)` 의 `runId` 는 `RUN_A` 다.
- TC-003: `runId = newSmokeRunId(new Date("2026-11-15T21:00:00+09:00"), "a1b2c3")`(`RUN_A` 와 같다)이고 `now = () => new Date("2026-11-15T21:00:00+09:00")` 이다.
  - `resultCreateDouble()` 은 `{ send(): Promise<{ status: number; id?: string }>; count(): number }` 꼴의 파일 안 도우미다. 첫 호출은 `{ status: 200, id: "r-smoke-1" }` 이고 둘째부터 `{ status: 500 }` 이다.
  - 확인 경로는 1증분 `markerCheckDouble({ baseUrl: "https://smoke-target.test", answer })` 이다. 경우 (i)·(ii)·(v)·(vi) 는 `{ kind: "ok", unmarked: [] }` · (iii) 은 `{ kind: "not-found" }` · (iv) 는 `{ kind: "ok", unmarked: ["r-smoke-1"] }` 이고 `runGuardedSmoke` 의 `fetch` 로 넘긴다. 결과 만들기 요청은 `body` 안에서만 `resultCreateDouble` 로 보낸다.
  - 기대는 TC 원문 그대로다. 키 순서 단언은 `Object.keys(tryJson(log.at(-1)))` 로 한다.
- TC-009: 1증분 파일을 그대로 옮기되 describe 이름·TC-ID·임시 폴더 접두(`tc-scripts-smoke-mjs-db-i2-ga4-`)를 바꾸고 금지 낱말 목록을 `["smoke", "backfill"]` 로 한다. 표지 헤더 이름은 `smoke` 를 이미 담아 따로 import 하지 않는다. 대체 묶음·`vi.hoisted` 샌드박스·상대 경로는 깊이가 같아 그대로다.

## 5. 리스크·트레이드오프

- 리스크: 스텁이 throw 하지 않는다는 가정(A2)이 틀리면 TC 가 `TypeError` 로 죽어 V1 의 「assertion 으로만 실패」가 깨진다.
  - 대응: 파일마다 batch 끝에 그 파일만 돌려 메시지가 `AssertionError` 인지 확인한다. 던지는 호출이 있으면 그 호출만 `try/catch` 로 감싸 `{ threw, value }` 를 비교값으로 쓴다.
- 리스크: batch 5 의 `recordDbCalls` 가 `countingD1.batch` 의 안쪽 문장 인식을 깨면 batch 호출이 던진다.
  - 대응: 겉문장을 안쪽 문장으로 풀어서 넘긴다. `db-calls.ts` 를 만든 직후 TC-007 의 스텁 위 구간을 돌려 던지지 않는지 확인한다. 풀기가 안 되면 `writeCalls()` 와 `batchCalls()` 증가를 함께 견주는 대체 단언은 TC 원문(batch 1 · run 0)을 못 지키므로 쓰지 않고 멈춰 보고한다.
- 리스크: TC-009 는 쓰자마자 green 이어야 한다. 아니면 결함이 아니라 준비 문제다.
  - 대응: 1증분 TC-009 와 import 경로·대체 묶음을 견준다. 두 파일이 각자 임시 폴더로 `process.chdir` 하는 방식은 1증분 파일이 이미 그렇게 돌아 새 문제가 아니다.
- 리스크: `RESULT_COUNT_SCRIPTS` 가 TASK-0a 대응표로 늘어난 뒤에는 TC-001 의 머리 단언이 실패한다. 이 문서는 다른 task 문서를 읽지 않았고 스텁 값(둘)만 확인했다.
  - 대응: 착수 시 `.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0a.md` 가 있으면 그 목록을 한 번 견준다. 다르면 TC-001 에 그 스크립트의 결과 수 7 · 뺀 수 3 단언을 더한다(task 3절).
- 리스크: 인수 시험은 `typecheck`·`lint` 범위 밖이라 시험 파일의 타입 오류를 게이트가 못 잡는다. esbuild 도 타입을 보지 않는다.
  - 대응: V1 의 JSON 에서 `Failed to resolve import`·`TypeError` 개수를 센다. 심볼 이름은 1절 표의 실제 이름만 쓴다.
- 트레이드오프: 호출 기록 도우미(약 40줄)를 새로 두는 대신 `writeCalls()` 증가분만 견주는 쉬운 길도 있다. 그러면 「insert 를 담은 batch 1 · run 0」(TC 원문)을 못 지키므로 도우미 하나를 감수한다.
- 공용 심볼 fan-in: graphify skip 사유는 변경이 시험 파일과 지원 도우미 신규뿐이고 export 된 hook·util·공용 타입을 수정하지 않기 때문이다. 1증분 시험 한 곳도 기대값 칸과 숫자만 더한다. worktree 에서는 graphify MCP 도 막혀 있다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 [integration] 충족 · 1증분 `result-counts.test.ts` 를 `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ --reporter=json` 으로 돌렸다. 갱신 전(old.json)과 후(acc1.json)가 같다: TC-001~004 passed · TC-005 failed(`전환 대조` 단언) · TC-006 failed(첫 실패 `표지 없이 남은 결과 수: expected +0 to be 1`, AssertionError) · TC-007·008 failed. TypeError·ReferenceError·Cannot find 0건.<br>V3 [static] 충족 · `git diff origin/epic/scripts-smoke-mjs-db-i2 --stat -- integration_test/acceptance/scripts-smoke-mjs-db/` 가 `result-counts.test.ts` 한 파일(추가 7줄·삭제 1줄)이고 `toHaveLength(10)` 한 줄이다(추가 두 덩이 3줄씩 + 숫자 7→10). 1증분 TC-009 는 `test/acceptance` 쪽이라 이 batch 가 건드리지 않는다 | skip: 시험 파일의 기대값 칸과 숫자만 바꿨고 export 한 공용 심볼 변경이 없다 | 해당 없음: 이 batch 는 스텁 위에서 처음부터 red 인 기대값 갱신이다. 갱신한 칸(`mode`·`aborted`·`window`·키 수)은 TC-006 첫 단언(`r.unmarked`)이 먼저 실패해 아직 평가되지 않는다(구현 task 가 green 으로 만들 때 처음 평가된다) | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` ← V3 — 새 케이스 0개(기존 TC-006 한 개의 기대값 세 곳 갱신) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 0개 새로 씀(기존 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 새 케이스 없음 — 기대값에 열 칸 중 세 칸만 더하고 수 단언은 그대로 둔다<br>주석 문체: 직역·의인화·자리 0건 (이 batch 는 주석을 더하지 않았다) |
| 2 | V1 [integration] 부분 충족(batch 2 몫) · `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/ --reporter=json` 에서 TC-scripts-smoke-mjs-db-i2-001 이 failed, 첫 실패 `AssertionError: 전환 계산: 표지 결과를 뺀 결과 수·전환 수·비율·짝 없는 결제: expected { results: +0, …(3) } to deeply equal { results: 7, …(3) }`(스텁 results 0·ratePercent null). 상수 머리 단언(`RESULT_COUNT_SCRIPTS`)과 표지 아이디 단언은 통과했다. TypeError·ReferenceError·Cannot find·Failed to resolve 0건. 래퍼 `--only` 부분 실행도 같은 red(`GATE_PARTIAL_RESULT=red checks=1`, 인수 시험이라 기대한 red) | skip: 시험 파일과 지원 도우미 신규뿐이고 export 한 공용 심볼 수정이 없다 | 스텁 위라 처음부터 red 이고 첫 실패 메시지가 스텁 기본값(results 0)을 가리켜 갈음한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db-i2/result-counts.test.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(표지 표가 빈 대조)·화면 동작 0. 나머지 단언(표지 결과를 분모·분자에서 빼는 판정)은 결과 수 판정 시나리오 하나에 속한다<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응(표지 표가 빈 대조는 같은 TC 안 짝 단언이라 합치지 않았다)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 [integration] 부분 충족(batch 3 몫) · `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/marker-prefix.test.ts --reporter=json` 에서 TC-scripts-smoke-mjs-db-i2-010 이 failed, 첫 실패 `AssertionError: (가) backfill- 로 시작하는 실행 아이디의 표지: expected { runId: 'backfill-20261115T130000Z' } to be null`. 상수 머리 단언(`BACKFILL_RUN_ID_PREFIX` 가 `backfill-`)은 통과했다. TypeError·ReferenceError·Cannot find·Failed to resolve 0건.<br>V2 [integration] 부분 충족(TC-010 몫) · 첫 실패가 (가) 의 `resolveSmokeMarker` 반환 단언이다 | skip: 시험 파일 신규뿐이고 export 한 공용 심볼 수정이 없다 | 스텁 위라 처음부터 red 이고 첫 실패 메시지가 현재 동작(`backfill-` 아이디를 그대로 받음)을 가리켜 갈음한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db-i2/marker-prefix.test.ts` ← V1·V2 — 케이스 1개 / 경계값 1(`backfill-` 접두 판정, 대문자 시작 대조 포함)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응(경우 넷은 같은 판정의 양옆이라 한 시나리오로 둔다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 [integration] 부분 충족(batch 4 몫) · `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/backfill.test.ts --reporter=json` 에서 TC-scripts-smoke-mjs-db-i2-006 이 failed, 첫 실패 `AssertionError: 후보 아이디(만든 시각 순): expected [] to deeply equal [ 'w1', 'w2' ]`(`c.resultIds`, 스텁 `[]`). 상수 머리 단언(`DEPLOY_WINDOW_MS` 1_800_000)은 통과했다. TypeError·ReferenceError·Cannot find·Failed to resolve 0건.<br>V2 [integration] 충족(TC-006 몫) · 공통 머리 없이 TC 안에서 시드하고 첫 실패가 후보 결과 단언이다 | skip: 시험 파일 신규뿐이고 export 한 공용 심볼 수정이 없다 | 스텁 위라 처음부터 red 이고 첫 실패 메시지가 스텁 기본값(`[]`)을 가리켜 갈음한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db-i2/backfill.test.ts` ← V1 — 케이스 1개 / 경계값 1(배포 창 안팎: 끝 정각 o1 제외·끝 1초 전 w2 포함·시작 1분 전 o2 제외)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응. 후보 판정·출력 줄·읽기 전용은 한 시나리오(후보 내기 한 번)의 결과 묶음이라 합쳤다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 [integration] 부분 충족(batch 5 몫) · `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/ --reporter=json` 에서 TC-006·007·008·010·001 다섯이 failed, 모두 AssertionError 뿐이다(TypeError·ReferenceError·SyntaxError·Cannot find·Failed to resolve 0건). 첫 실패: TC-007 `적용 결과: expected { runId: '', listed: +0, …(2) } to deeply equal { …(4) }`(`r1` 단언) · TC-008 `빼기 결과: expected { listed: +0, removed: +0, …(3) } to deeply equal { listed: 3, removed: 1, …(3) }`(`x` 단언). 상수 머리 단언(`BACKFILL_RUN_ID_PREFIX`)은 통과했다. TC-009 는 batch 8 몫이라 아직 없다.<br>호출 기록 도우미는 스텁 위에서 부르는 곳이 없어 실제 `addMarkers` 로 따로 확인했다(탐침 시험을 잠깐 만들어 batch 1·run 0 으로 갈리는 것을 보고 지웠다) | skip: 시험 파일과 지원 도우미 신규뿐이고 export 한 공용 심볼 수정이 없다 | 스텁 위라 처음부터 red 이고 첫 실패 메시지가 스텁 기본값(runId 빈 글·listed 0)을 가리켜 갈음한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db-i2/backfill.test.ts` ← V1 — 케이스 2개(TC-007·008) / 경계값 0·단위 변환 0·판정 순서 1(TC-008: 과거분 표지만 지우고 연기 테스트 표지는 SQL 조건으로도 지키는 순서)·null 빈값 1(TC-007: 목록에 든 아이디에만 표지를 더함. 빈 목록 단언은 TC-008 안에 있다)·화면 동작 0<br>게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/scripts-smoke-mjs-db-i2` 가 `GATE_VERIFY_RESULT=green checks=5 sha=d47fbc16`(인수 시험은 게이트 범위 밖)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(TC-008 의 따로 부르는 세 단언은 같은 저장소의 빼기 시나리오 옆 조건이라 합치지 않고 TC 원문대로 같은 TC 에 뒀다)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 [integration] 부분 충족(batch 6 몫) · `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/run-check.test.ts --reporter=json` 에서 TC-scripts-smoke-mjs-db-i2-002·004·005 셋이 failed, 모두 AssertionError 뿐이다(TypeError·ReferenceError·SyntaxError·Cannot find·Failed to resolve 0건). 첫 실패: TC-002 `요약의 실행 아이디(시작 줄이 아니라 요약 줄을 읽었는가): expected '' to be 'smoke-20261115T120000Z-a1b2c3'`(`summary.runId`) · TC-004 `점검 결과: expected { mode: 'summary', runId: null, …(7) } to deeply equal { mode: 'summary', …(8) }`(`checkSmokeRun` 결과 `r`) · TC-005 `점검 모드: expected 'summary' to be 'window'`(`r.mode`). TC-005 상수 머리 단언(`RUN_WINDOW_TAIL_MS` 900_000)은 통과했다.<br>V2 [integration] 충족(TC-002·004·005 몫) · 첫 실패가 각각 `parseSmokeRunSummary`·`checkSmokeRun`·`checkSmokeWindow` 결과 단언이고 TC-004 는 `r` 단언이 `summary.aborted` 단언보다 앞에 있다 | skip: 시험 파일 신규뿐이고 export 한 공용 심볼 수정이 없다 | 스텁 위라 처음부터 red 이고 첫 실패 메시지가 스텁 기본값(runId 빈 글·mode `summary`·runId null)을 가리켜 갈음한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db-i2/run-check.test.ts` ← V1·V2 — 케이스 3개 / 경계값 1(TC-005: 창 시작 정각 포함·끝 뒤 15분 정각 제외)·단위 변환 0·판정 순서 0·null 빈값 1(TC-002: 중단 표시 칸이 없는 요약을 거짓으로 읽음)·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(TC-004 의 바꾼 두 글 throw 단언은 같은 요약 읽기 시나리오의 거부 쪽이라 합치지 않고 같은 TC 에 뒀다)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 [integration] 부분 충족(batch 7 몫) · `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/smoke-guard.test.ts --reporter=json` 에서 TC-scripts-smoke-mjs-db-i2-003 이 failed, AssertionError 뿐이다(TypeError·ReferenceError·SyntaxError·Cannot find·Failed to resolve 0건). 첫 실패 `log 첫 줄의 kind: expected undefined to be 'smoke_run_start'`(스텁 `runGuardedSmoke` 가 `log` 를 부르지 않아 빈 배열).<br>V2 [integration] 충족(TC-003 몫) · 첫 실패가 `runGuardedSmoke` 의 `log` 단언이고 경우마다 `log` 틀 단언(`expectLogEnvelope`)이 반환값·`logError`·확인 요청 단언보다 앞에 있다 | skip: 시험 파일 신규뿐이고 export 한 공용 심볼 수정이 없다 | 스텁 위라 처음부터 red 이고 첫 실패 메시지가 스텁 기본값(`log` 빈 배열)을 가리켜 갈음한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db-i2/smoke-guard.test.ts` ← V1·V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 1(중단 표시가 붙는 실패 셋과 붙지 않는 1 종료 하나를 가르는 순서)·null 빈값 1(결과 만들기 전에 던진 실행의 빈 아이디 목록과 확인 요청 0)·화면 동작 0<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응(TC 원문이 여섯 경우를 한 TC 로 묶었고 대조 경우 넷은 같은 가드 판정의 양옆이라 나누지 않았다)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 [integration] 충족 · `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/ test/acceptance/scripts-smoke-mjs-db-i2/ --reporter=json --outputFile=<저장소 밖>.acc.json` 에서 TC-scripts-smoke-mjs-db-i2-001~008·010 아홉 개가 failed(전부 AssertionError)이고 009 가 passed 다. TypeError·ReferenceError·SyntaxError·Cannot find module·Failed to resolve import 0건. 첫 실패: 001 `전환 계산: …: expected { results: +0, …(3) } to deeply equal { results: 7, …(3) }` · 002 `요약의 실행 아이디(시작 줄이 아니라 요약 줄을 읽었는가): expected '' to be 'smoke-20261115T120000Z-a1b2c3'` · 003 `log 첫 줄의 kind: expected undefined to be 'smoke_run_start'` · 004 `점검 결과: expected { mode: 'summary', runId: null, …(7) } to deeply equal { mode: 'summary', …(8) }` · 005 `점검 모드: expected 'summary' to be 'window'` · 006 `후보 아이디(만든 시각 순): expected [] to deeply equal [ 'w1', 'w2' ]` · 007 `적용 결과: expected { runId: '', listed: +0, …(2) } to deeply equal { …(4) }` · 008 `빼기 결과: expected { listed: +0, removed: +0, …(3) } to deeply equal { listed: 3, removed: 1, …(3) }` · 010 `(가) backfill- 로 시작하는 실행 아이디의 표지: expected { runId: 'backfill-20261115T130000Z' } to be null`.<br>V1 [widget] 충족 · `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx` 를 jsdom 에서 돌려 TC-009 가 passed(`result_view` 1건 `{ type_key, type_changed: "false" }`, `checkout_view` 1건 `{ product: "luck-deep" }`, 이벤트 글에 `smoke`·`backfill` 없음)<br>V2 [integration] 충족 · TC-002·004·005 첫 실패가 각각 `parseSmokeRunSummary`·`checkSmokeRun`·`checkSmokeWindow` 결과 단언, TC-003 이 `runGuardedSmoke` 의 `log` 단언, TC-010 이 (가) `resolveSmokeMarker` 반환 단언이다. 상수 머리 단언은 모두 통과했다<br>V4 [static] 충족 · Grep `TC-scripts-smoke-mjs-db-i2-0[0-9]{2}` 이 두 디렉터리에서 001~010 각 한 번(파일별: result-counts 1·marker-prefix 1·backfill 3·run-check 3·smoke-guard 1·ga4-baseline 1), TASK-1 몫과 TASK-2 몫이 한 파일에 섞이지 않았고 `scripts/smoke\.mjs` 는 0건<br>V5 [static] 아래 게이트 래퍼 결과는 보고에 적는다 | skip: 시험 파일 신규뿐이고 export 한 공용 심볼 수정이 없다 | TC-009 는 단언 하나(`result_view` 수 1 을 2 로)를 임시로 바꿔 돌려 `AssertionError: 첫 렌더 뒤 result_view 수 … length of 2 but got 1` 로 red 가 나는 것을 확인하고 되돌렸다. 나머지는 스텁 위라 처음부터 red 이고 첫 실패 메시지가 스텁 기본값을 가리켜 갈음한다 | 테스트: `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(결과 화면 `result_view` 한 번·결제 구획 진입 뒤 `checkout_view` 한 번)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, 모두 V·결함 종류 대응(1증분 TC-009 를 옮긴 기준선이라 결과 화면과 결제 구획을 한 TC 에 뒀다)<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1·V2 충족 유지 · 사전 리뷰 제안 두 건을 반영했다. TC-003 (iii) 에 요약 줄 `aborted` 가 true 인지 보는 단언 한 줄(`abortOnCheckFailure` 경로가 줄에 칸을 붙이는지), TC-002 에 결과 표 입력의 `female` 이 출력에 없는지 보는 단언 한 줄. 반영 뒤 `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/ test/acceptance/scripts-smoke-mjs-db-i2/ --reporter=json` 이 passed 1(TC-009)·failed 9(모두 AssertionError)·pending 0, 파일 단위 오류 메시지 0건이다. 첫 실패 단언은 그대로다(더한 줄은 각 TC 의 첫 실패 뒤에 있다) | skip: 시험 파일 두 줄 추가뿐이다 | 스텁 위라 처음부터 red 다 | 테스트: `smoke-guard.test.ts`(TC-003)·`run-check.test.ts`(TC-002) ← V1 — 새 케이스 0개, 기존 케이스에 단언 한 줄씩<br>테스트 이름: 바꾸지 않음<br>케이스 판단: 기존 시나리오 안의 관측 보강이라 케이스를 늘리지 않았다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 순서: batch 1 직전에 `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/ --reporter=json --outputFile=/Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-scripts-smoke-mjs-db-i2-TASK-0d.old.json` 로 갱신 전 상태를 받아 둔다. V3 의 「갱신 전과 같이」 대조 기준이다.
- 1증분 TC-006 갱신을 이 task 가 하는 까닭은 task 의 N절에 있다. 시험이 QA 소유 경로라 엔지니어 TASK-2 가 고치면 `scope_violation` 이 난다. 이 갱신은 칸과 키 수만 바꾸고 수 단언은 바꾸지 않는다.
- 이 task 는 QA 소유이고 구현 코드 몸체를 읽지 않았다. 시그니처 확인용으로 스텁 파일의 export 와 타입만 보았다.
- 도우미 이름 `seedBackfillStore`·`resultCreateDouble` 은 task 가 정한 이름이다. `recordDbCalls`·`callsWith`·`collectLogs` 는 이 문서가 정한 이름이다.
