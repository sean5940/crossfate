# TASK-0d 설계 사본 (scripts-smoke-mjs-db-i2)

TASK-0d 가 따르는 테스트 계획 1절(공통 규칙)·4절(실행 환경)·5절(회귀 보존) 원문과 N절의 받아들인 빈틈, 1증분 인수 시험 기대값 갱신 범위, TC 와 시험 파일·구현 task 의 짝이다. 인용 줄(`> `)은 원문 그대로다. TC 원문 열은 구현 task 사본에 나눠 실었다: TC-scripts-smoke-mjs-db-i2-001·006·007·008·009·010 은 [TASK-1.md](./TASK-1.md) 6절, TC-scripts-smoke-mjs-db-i2-002·003·004·005 는 [TASK-2.md](./TASK-2.md) 4절. 6절 시그니처와 스텁 기본값은 [TASK-0a.md](./TASK-0a.md) 1·4절이다.

| 출처(Product 경로) | git blob |
|---|---|
| epics/scripts-smoke-mjs-db-i2/test-plan.md | 7f86a76127e794d6dbc4caaf942f9276f8218f41 |
| decisions/adr/0038-smoke-marker-finish.md | fb54273c43ec6b9a1aa9929f850e26b37cded223 |

## 1. 테스트 계획 1절 공통 규칙(원문)

> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
> - 시험 시크릿: `TEST_SECRET` 은 테스트 파일 안 고정 문자열 `crossfate-acceptance-smoke-secret-0123456789`(44자)다. 운영 시크릿·CI 환경 값을 쓰지 않는다(ADR-0038 7절 전제).
> - 실행 아이디: `RUN_A` = `smoke-20261115T120000Z-a1b2c3` 이고 `SMOKE_RUN_ID_PATTERN` 에 맞는다. 과거분 실행 아이디는 `backfillRunId(now)` 로만 만든다.
> - 시험 DB: 기존 대역 `sqliteD1()`(1증분 이관까지 적용)이다. TC 마다 새로 만든다. 호출 수와 batch 원자성에 기대는 단언은 `countingD1(sqliteD1())` 위에서 한다(ADR-0038 2.6). 맨 `sqliteD1()` 의 batch 성질에 기대지 않는다.
> - 결과·구매·표지 넣기: 개인 결과는 1증분 TC-scripts-smoke-mjs-db-005 와 같이 기존 결과 저장 메서드(ADR-0031 6절 `createResult`, 1증분 TASK-0a 가 고친 실제 이름)를 표지 인자 없이 불러 넣고 만든 시각은 그 메서드가 받는 기록 값으로 정한다. luck-deep 결제 확인 구매는 기존 구매 저장소(`createD1PurchaseStore`)의 메서드로 넣고 `amount` 는 `LUCK_DEEP_AMOUNT` 다. 표지는 `createD1SmokeMarkerStore(db).addMarkers(ids, runId, now)` 로 넣는다.
> - 결과 표 읽기: 결과 아이디·만든 시각은 ADR-0008 `ResultCreatedSource` 의 D1 구현으로 읽는다. 결과 표 스냅숏(행 수와 각 행 값)은 `select * from <결과 표> order by 1`, `purchases` 스냅숏은 `select * from purchases order by 1`, `smoke_markers` 는 `select result_id, marked_at, run_id from smoke_markers order by result_id` 로 읽는다. 결과 표 이름은 ADR-0031 N절에 1증분 TASK-0a 가 적은 이름이다.
> - 시각: 모든 시각은 오프셋을 붙인 ISO 문자열로 만든다. 테스트는 `TZ` 를 정하지 않는다. 시각 견줌은 `Date#getTime()` 으로 한다.
> - 연기 테스트 대상 주소: `https://smoke-target.test` 다(`.test` 는 풀리지 않는 이름이라 실수로 네트워크에 나가도 닿지 않는다).
> - 확인 경로 대역(`markerCheckDouble`): 테스트 파일 안 도우미이고 `runGuardedSmoke` 의 `fetch` 로 넣는다. 받은 요청마다 메서드·주소·헤더·본문을 기록한다. `POST https://smoke-target.test/api/smoke-markers/check` 에는 설정한 `unmarked` 목록으로 200 `{ "unmarked": [...] }` 를 답하거나 404 를 답한다. 그 밖의 주소는 시험 실패로 throw 한다.
> - 결과 만들기 대역(`resultCreateDouble`): 테스트 파일 안 도우미이고 시험 `body` 안에서만 쓴다. 받은 요청 수를 세고 첫 요청에는 200 `{ "id": "r-smoke-1" }`, 둘째부터 500 을 답한다. `runGuardedSmoke` 의 `fetch`(확인 경로)와 다른 함수다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다(공통 머리에서 다른 task 의 값을 견주지 않는다).

S4a 의 읽기: 1증분 인수 시험이 결과를 넣을 때 쓴 도우미는 `integration_test/acceptance/scripts-smoke-mjs-db/support/shared.ts` 의 `insertReading(db, id, createdAt)`(결과 표 `readings` 에 만든 시각을 정해 넣음)이다. 이 TC 들도 그것을 import 해 쓴다(만든 시각을 정해야 하는 TC 가 대부분이다). `RUN_A` 는 테스트 계획 값 `smoke-20261115T120000Z-a1b2c3` 이고 1증분 `shared.ts` 의 `RUN_A`(`…20261114…`)와 값이 달라 이 에픽 디렉터리에 따로 둔다. `markerCheckDouble` 은 1증분 `support/marker-check-double.ts` 를 import 해 써도 된다(요청 기록·200·404·그 밖 throw 가 같으면). `LUCK_DEEP_AMOUNT` 는 1증분 계획대로 `integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts` 에서 import 한다.

## 2. 테스트 계획 4절 실행 환경(원문)

> - 테스트 루트: integration TC(001~008·010)는 `integration_test/acceptance/scripts-smoke-mjs-db-i2/`, widget TC(009)는 `test/acceptance/scripts-smoke-mjs-db-i2/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 ADR-0038 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
> - 실행기: vitest. integration TC 파일은 머리에 `// @vitest-environment node`, widget TC 파일은 `// @vitest-environment jsdom` 을 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - `scripts/smoke-lib.mjs` 는 저장소 뿌리 파일을 그대로 import 한다(타입은 `scripts/smoke-lib.d.mts`). `scripts/smoke.mjs` 는 import 하지 않는다(모듈 최상위에서 브라우저를 띄운다). TC-scripts-smoke-mjs-db-i2-003 은 실제 `smoke.mjs` 흐름 대신 시험 `body` 를 가드에 넣는다(ADR-0038 7절 전제).
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다. 한쪽만 red 면 시간대 의존 결함이다.
> - 시험 DB: `sqliteD1()`(1증분 이관까지). 호출 수·batch 원자성에 기대는 단언은 `countingD1(sqliteD1())` 위다. 파일 저장소 구현의 새 메서드(`listMarkers`·`removeBackfillMarkers`)는 AC 가 묻지 않아 이 계획에서 돌리지 않는다.
> - 시크릿·환경 값: `SMOKE_MARKER_TOKEN`·`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다. 시크릿이 필요한 TC 는 1절 `TEST_SECRET` 을 인자로 넘긴다.
> - 외부 호출: 운영 저장소·운영 Worker·GA4 에 닿지 않는다. 연기 테스트 TC 는 주입한 `fetch` 대역과 시험 `body` 안의 결과 만들기 대역만 쓴다.
> - 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다.

## 3. 테스트 계획 5절 회귀 보존(원문)

> - 1증분 TC-scripts-smoke-mjs-db-001~009: 같은 CIC-0002 에서 함께 돈다. TC-005·007·008 은 ADR-0038 이 시그니처·출력 꼴을 바꾸지 않아 기대값 그대로이고 이 증분 구현 뒤 green 이어야 한다. TC-006 의 「JSON 키가 일곱 개뿐」 단언은 `formatSmokeRunCheck` 를 구현하는 task 가 같은 task 에서 열 개(`mode`·`aborted`·`window` 추가)로 바꾸고 나머지 값 단언은 그대로 둔다(ADR-0038 2.3). `checkSmokeRun` 반환을 통째로 견주는 단언이 있으면 같은 task 가 `mode: 'summary'`·`aborted: false`·`window: null` 만 기대값에 더한다.
> - 1증분 TC-scripts-smoke-mjs-db-003: `finishSmokeRun` 을 새 인자(`aborted`·`abortOnCheckFailure`) 없이 부르면 동작·출력이 1증분 그대로라(ADR-0038 2.2) 네 경우의 기대값이 그대로다. (다) 확인 경로 404 도 직접 호출이라 `aborted` 칸이 붙지 않는다.
> - 1증분 TC-scripts-smoke-mjs-db-004: 대상 막기(`guardSmokeTarget`)에 걸린 실행은 시작 줄을 내지 않으므로(ADR-0038 2.2) 「표준 출력에 첫 단계 줄이 없다」 단언이 그대로다. 영어판 모드 출력도 그대로다.
> - 1증분 TC-scripts-smoke-mjs-db-002: `resolveSmokeMarker` 의 접두 보호는 `backfill-` 실행 아이디만 더 막아 그 TC 의 경우(`RUN_A`)는 모두 그대로다.
> - result-expectation-gap 전환 대조 TC(TC-result-expectation-gap-020~022, AC-result-expectation-gap-017~019): `computeConversion`·`formatConversion` 을 바꾸지 않으므로 기대값 그대로다. 표지 표가 비면 수가 같다는 것은 TC-scripts-smoke-mjs-db-i2-001 대조가 함께 본다.
> - ADR-0008 해 단위 재열람·주간 재열람 시험: `computeYearlyRevisit`·`formatYearlyRevisit` 와 `weekly-revisit` 은 그대로다.
> - 기존 연기 테스트 시험(`scripts/smoke-lib.test.mjs`, ADR-0015 인자 `--base-url`·`--eu-uk`): `parseSmokeArgs`·`summarizeResults` 등 기존 단언은 바뀌지 않는다. `runGuardedSmoke`·`formatSmokeRunStart` 는 같은 모듈에 더할 뿐이다.
> - e2-e3-54-23 GA4 TC(TC-e2-e3-54-23-018·022): 이 증분은 고치지 않는다. TC-scripts-smoke-mjs-db-i2-009 가 같은 진입점을 쓴다.

## 4. 1증분 TC-scripts-smoke-mjs-db-006 기대값 갱신(이 task 몫)

위 5절 첫 불릿과 ADR-0038 2.3 은 그 갱신을 「`formatSmokeRunCheck` 를 구현하는 task」 에 맡겼다. 그 시험은 QA 소유 경로(`integration_test/acceptance/**`)라 엔지니어 구현 task(TASK-2)가 고치면 `scope_violation` 이다. 그래서 이 QA task 가 진입 웨이브에서 먼저 고친다(sdlc-plan 처리 절차 4, INDEX N절). 갱신은 수를 바꾸지 않는 칸 추가뿐이다.

- 파일 `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts`(S4a 가 본 행):
  - 146행 `expect(r, "점검 결과").toEqual({ … })` 기대값에 `mode: "summary"`·`aborted: false`·`window: null` 을 더한다.
  - 156행 `expect(record, …).toEqual({ … })` 기대값에 `mode: "summary"`·`aborted: false`·`window: null` 을 더한다.
  - 165행 `toHaveLength(7)` 을 `toHaveLength(10)` 으로 바꾼다.
  - 다른 값 단언(`runId`·`checked`·`missingFromResults`·`unmarked`·`unmarkedResultIds`·`leak`, 168~182행 새는 정도 셋)은 바꾸지 않는다.
- 같은 파일의 TC-scripts-smoke-mjs-db-005 와 다른 1증분 시험 파일은 고치지 않는다.
- 이 갱신 뒤에도 1증분 TC-006 은 스텁(`checkSmokeRun` 기본값) 때문에 red 다. TASK-2 가 green 으로 만든다.

## 5. TC·시험 파일·구현 task 짝

한 시험 파일이 두 구현 task 의 TC 를 섞지 않는다(plan-qa-07: TC 하나가 구현 task 하나로 green 이 되게).

| TC | 시험 파일(이 task 가 만든다) | green 으로 만드는 task |
|---|---|---|
| TC-scripts-smoke-mjs-db-i2-001 | `integration_test/acceptance/scripts-smoke-mjs-db-i2/result-counts.test.ts` | TASK-1 |
| TC-scripts-smoke-mjs-db-i2-006·007·008 | `integration_test/acceptance/scripts-smoke-mjs-db-i2/backfill.test.ts`(`seedBackfillStore` 는 이 파일 안 도우미) | TASK-1 |
| TC-scripts-smoke-mjs-db-i2-010 | `integration_test/acceptance/scripts-smoke-mjs-db-i2/marker-prefix.test.ts` | TASK-1 |
| TC-scripts-smoke-mjs-db-i2-009 | `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx`(1증분 `test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx` 준비를 옮긴다) | TASK-1(`baseline: green`) |
| TC-scripts-smoke-mjs-db-i2-002·004·005 | `integration_test/acceptance/scripts-smoke-mjs-db-i2/run-check.test.ts` | TASK-2 |
| TC-scripts-smoke-mjs-db-i2-003 | `integration_test/acceptance/scripts-smoke-mjs-db-i2/smoke-guard.test.ts`(`resultCreateDouble` 은 이 파일 안 도우미) | TASK-2 |
| 1증분 TC-scripts-smoke-mjs-db-006(기대값 갱신) | `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` | TASK-2 |

## 6. 테스트 계획 N절 받아들인 빈틈(원문)

> - AC-scripts-smoke-mjs-db-i2-003 의 「시험 서버에서 연기 테스트를 돌리기」 를 브라우저와 앱 서버를 띄워 CI 에서 돌리지 않는다. CI job(ADR-0038 7절)에 브라우저·앱 서버 기동이 없고 이 증분은 새 job 을 두지 않는다. TC-003 은 결과 만들기 대역을 부르는 시험 `body` 로 가드의 두 실패 길(throw·1 반환)을 모두 본다. `smoke.mjs` 가 흐름을 `body` 로 넘기는지, `body` 안에 `process.exit` 가 남지 않았는지, 결과 아이디를 읽는 자리마다 `recorder.addResultId` 를 부르는지는 S4b 구현 PR 검토와 운영 실행(시작 줄·요약 줄과 `smoke-marker-check`)이 본다(ADR-0038 3절 리스크 첫 줄).
> - CLI 인자 처리(`smoke-marker-check --window` 와 `--summary` 를 섞으면 1, `backfill-smoke-markers --remove` 를 다른 모드 인자와 섞으면 1)는 운영 저장소 기본값을 쓰는 CLI 진입점이라 이 계획에서 돌리지 않는다. 계산과 출력은 TC-002·004·005·008 이 6절 함수로 본다.

S4a 의 읽기: 두 빈틈은 구현 task 의 비인수 단위 시험(`apps/web/scripts/ops/__tests__/`)과 `scripts/smoke-marker-wiring.test.mjs` 로 덮는다(TASK-1 V3·TASK-2 V3). 이 task 몫이 아니다.
