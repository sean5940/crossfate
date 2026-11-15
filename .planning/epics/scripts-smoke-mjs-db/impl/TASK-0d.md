<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: scripts-smoke-mjs-db
task-id: TASK-0d
input-docs:
  - .planning/epics/scripts-smoke-mjs-db/brief.md
  - .planning/epics/scripts-smoke-mjs-db/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 테스트 TC 아홉을 TASK-0a 스텁 대상으로 assertion 실패로 쓰고 그 시험이 기대는 실행 환경(시험 대역 batch 의 트랜잭션 성질, 연기 테스트 CLI 의 playwright import)을 환경 시험으로 확인한다

## 판정 요약

- 만드는 것: 시험 파일 여섯과 시험 지원 파일 둘. node 환경 다섯(`env.test.ts`와 TC-001·002, TC-003·004, TC-005·006, TC-007·008 네 파일)과 jsdom 하나(TC-009)다. 구현 코드는 한 줄도 고치지 않는다. 스텁 위에서 TC-001~008 은 assertion 으로만 red 이고 TC-009 와 `env:` 시험 둘은 green 이다.
- 지금 판정할 것:
  1. task V2 와 다르게 간다. V2 원문은 환경 시험이 `sqliteD1()` 에서 `db.batch([...])` 가 throw 하고 행 수가 늘지 않음을 보라고 한다. 맨 `sqliteD1().batch` 는 트랜잭션이 아니다(`apps/web/lib/__tests__/sqliteD1.ts:57-61` 은 문장을 차례로 `run` 만 한다). 그래서 `env: sqliteD1 batch 는 한 트랜잭션이다` 를 TC-001 이 실제로 쓰는 대역 `countingD1(sqliteD1())` 위에서 확인한다. readings insert 와 없는 표 insert 를 한 batch 로 부르면 throw 하고 readings 행 수는 그대로다. 정상 insert 둘을 한 batch 로 부르면 둘 다 남는다. 근거는 두 가지다. TC-001 원문(`context/TASK-0a.md` 4.3)의 db 가 `countingD1(sqliteD1())` 이다. TASK-0a 문서는 원자성을 `countingD1` 포장(begin·commit·rollback)에 맡기고 미결 사안 표의 「포장안이면 조치 없음」 으로 이 task 에 넘겼다. 맨 `sqliteD1()` 가 트랜잭션이 아니라는 사실을 단언하는 시험은 두지 않는다. 대역 고장을 고정하는 셈이라 엔지니어가 대역을 고치면 깨진다. task N절 「대역이 트랜잭션이 아니면 `spec_gap` 으로 멈춘다」 는 이 결정으로 대신한다.
  2. TC-008 의 `list` 글은 TC-007 의 `formatCandidateList` 출력을 쓰지 않고 같은 내용을 글자로 적는다(`# 과거분 후보` 줄과 `w1`·`w2` 줄). TC-008 이 TC-007 의 후보 고르기 몸체에 기대지 않게 하려는 것이다. TC-007 이 `parseCandidateList(list)` 왕복을 따로 본다. 원문 「TC-007 의 list 글(아이디 w1·w2)」 의 해석이다.
  3. TC-008 의 「결과 표·purchases 에 닿은 쓰기 호출 수」 는 `countingD1.writeCalls()` 로 가를 수 없다(표지 insert 도 센다). SQL 글자를 기록하는 얇은 대역 `spyWrites` 를 시험 지원 파일에 둔다. `countingD1` 은 고치지 않는다.
- 남은 위험: TC-009 는 앞 에픽의 무거운 `vi.mock` 묶음과 결과 만들기 준비를 옮긴다. 처음부터 green 이 서는지는 batch 6 에서 처음 드러난다. TC-002 는 스텁 위에서 앞 구간(경우 가~라)이 통과하고 양성 대조 (+) 에서 처음 실패한다. 그 대조가 TC 원문의 거짓 통과 방지 단언이라 의도한 모양이다. TC-004 CLI 프로세스 네 개와 TC-001 호출부 네 곳이 느려 파일 머리에서 시간 한도를 올린다. `verify_gate_mapping.py` 는 task V 형식을 못 읽어 `skipped` 였다(TASK-0a 와 같다). 배정은 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 환경 시험의 대상 db 를 task V2 의 맨 `sqliteD1()` 대신 TC-001 이 쓰는 `countingD1(sqliteD1())` 로 하는 것 | 사람(무인 경로라 PR 을 draft 로 연다) | 승인이면 조치 없음. 반대면 `apps/web/lib/__tests__/sqliteD1.ts` 의 `batch` 를 트랜잭션으로 고치는 엔지니어 task 를 먼저 만든다. 이 task 는 `BLOCK_REASON=spec_gap` 으로 멈춘다 |

## 1. 가정·전제

- A1: 시험 도움 모듈과 `sqliteD1.ts` 는 읽기만 한다. 결함이 보이면 고치지 않고 멈춘다. 구현 몸체는 읽지 않고 시그니처와 `impl/TASK-0a.md` N절 1항의 스텁 기본값 표만 본다.
- A2: red-first 는 스텁 위에서 결과 파일로 센다. TC-001~008 은 assertion 실패만 허용한다. TC-009 와 `env:` 둘만 통과한다. import·구문·수집 오류 0건이고 skip·todo 0건이다. 통과와 실패를 합친 TC-ID 수는 9다. 한 TC 는 `it` 하나로 쓴다. 여러 `it` 로 나누면 스텁과 무관하게 통과하는 `it` 가 생길 수 있다.
- A3: 각 TC 의 첫 실패 단언이 예외보다 앞에 오게 순서를 정한다. 스텁이 기본값(빈 목록·`''`·`null`)을 돌려주는 자리의 뒷줄 가공(`JSON.parse(undefined)`·`lines.at(-1)` 의 속성 접근·행 `undefined` 의 칸 접근)은 `tryJson` 과 옵셔널 체이닝으로 감싼다. 값이 없으면 `null` 이 나온다. `throw` 를 기대하는 단언은 `expect(() => f()).toThrow()` 로 쓴다. 스텁이 던지지 않으면 그것이 AssertionError 다.
- A4: TC-ID 전체 글자(`TC-scripts-smoke-mjs-db-NNN`)는 `it` 이름 앞머리에만 둔다. 주석·지원 파일·`describe` 이름에는 `TC-001` 같은 짧은 꼴만 쓴다. V3 의 Grep 이 파일 전체를 센다. `env:` 시험 이름에는 TC-ID 를 두지 않는다.
- A5: 도움 모듈 `createPersonalResultViaRequest` 를 부르는 파일(TC-001·002)은 `server-only`·`next/*`·`@/lib/db`·`smoke-marker-source` 를 최상단 `vi.mock` 으로 대체하지 않는다. 도움 모듈이 `vi.doMock`·`vi.doUnmock`·`vi.resetModules()` 로 직접 건다(`impl/TASK-0a.md` N절 6항). 그 파일들과 TC-005~008 은 `server-only` 를 끌어들이는 모듈을 직접 import 하지 않는다. 필요한 것은 `@/lib/db/d1`·`@/server/smoke-marker/*`·`@/server/metrics/*` 뿐이다. TASK-0a 의 단위 시험이 같은 import 를 대체 없이 돌린다.
- A6: 시각은 모두 오프셋 붙은 ISO 로 만들고 견줄 때는 `Date#getTime()` 을 쓴다. `TZ` 는 정하지 않는다. 결과 행은 `insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)` 로 넣는다. `created_at` 은 `toISOString()` 이고 입력 JSON 은 `{"date":"1990-05-15","gender":"female"}` 다(`ops-conversion-rows.ts` 와 같다).
- A7: `LUCK_DEEP_AMOUNT` 는 `integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts` 에서 import 한다. 구매는 `d1Store(db).recordPurchase("luck-deep", 결과id, "tx-<id>", true, { amount: LUCK_DEEP_AMOUNT, paymentId: "pay-<id>" })` 로 넣는다(같은 파일 63-64행 선례).
- A8: TC-009 는 e2-e3-54-23 지원 모듈을 import 로 다시 쓰고 파일 안에서만 걸 수 있는 `vi.hoisted` 샌드박스와 `vi.mock` 묶음(`task7-result-flow.test.tsx` 75-127행)만 복사한다. 새 화면·라우트가 없는 시험 task 라 컨테이너 대안 표와 근본 원인 표는 뺀다.
- A9: 환경 시험과 TC-004 의 CLI 는 `spawnSync(process.execPath, [...], { cwd: 저장소 뿌리, env: SMOKE_MARKER_TOKEN 삭제본, timeout: 30_000, encoding: "utf8" })` 로 띄운다. 저장소 뿌리는 시험 파일에서 `fileURLToPath(new URL("../../..", import.meta.url))` 이고 `support/` 안 파일에서는 `"../../../.."` 다. `playwright install` 은 돌리지 않는다.

## 2. 영향 파일

신규 파일은 모두 task 2절이 허용한 두 시험 루트와 이 구현 문서다. 「읽기 전용 import 대상」 은 Read·Glob 으로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/scripts-smoke-mjs-db/support/shared.ts` | 신규 | 상수 `TEST_SECRET`·`SHORT_SECRET`·`RUN_A`·`RUN_B` 와 `markerHeaders`·`tryJson`·`repoRoot`·`countRows`·`snapshot`·`insertReading`·`observeRequest`·`spyWrites`. TC-ID 글자 없음 | read |
| `integration_test/acceptance/scripts-smoke-mjs-db/support/marker-check-double.ts` | 신규 | `markerCheckDouble`(확인 경로 `fetch` 대역)와 `rejectingFetch`(호출 수를 세고 reject) | read |
| `integration_test/acceptance/scripts-smoke-mjs-db/env.test.ts` | 신규 | V2 의 `env:` 시험 둘 | read |
| `integration_test/acceptance/scripts-smoke-mjs-db/marker-write.test.ts` | 신규 | TC-001·002(TASK-1 몫, 표지 쓰기) | read |
| `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` | 신규 | TC-003·004(TASK-1 몫, 연기 테스트) | read |
| `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` | 신규 | TC-005·006(TASK-2 몫, 결과 수·점검) | read |
| `integration_test/acceptance/scripts-smoke-mjs-db/backfill.test.ts` | 신규 | TC-007·008(TASK-2 몫, 과거분) | read |
| `test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx` | 신규 | TC-009(`baseline: green`, jsdom) | read |
| `.planning/epics/scripts-smoke-mjs-db/impl/TASK-0d.md` | 신규 | 이 문서 | read |

읽기 전용 import 대상(고치지 않는다): `apps/web/test-support/smoke-marker.ts`, `apps/web/lib/__tests__/sqliteD1.ts`, `apps/web/lib/db/d1.ts`, `apps/web/server/smoke-marker/{marker,result-row-writers,smoke-marker-store}.ts`, `apps/web/server/metrics/{smoke-exclusion,smoke-run-check,smoke-backfill,conversion,conversion-source,period,result-created-source}.ts`, `scripts/smoke-lib.mjs`·`scripts/smoke-lib.d.mts`·`scripts/smoke.mjs`(CLI 로만 부른다), `integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts`, `test/acceptance/e2-e3-54-23/support/*`, `integration_test/acceptance/e2-e3-54-23/support/*`, `integration_test/acceptance/open-to-unlock/support/{sessions,page-env,store-holder}.ts`, `test/acceptance/global-launch/support/b13-15-flow.ts`.

**손대지 말 것**: `apps/web/**` 전부(스텁·이관·표지 저장소·도움 모듈·`sqliteD1.ts`). vitest 공유 설정. 앞 에픽 인수 시험과 도우미(import 만 한다). `.github/**`·`package.json`·`ultra.config.json`. 다른 task 의 구현 문서·tasks·INDEX.

## 3. Commit 로드맵

batch 하나는 한 구현 task 의 TC 묶음이다. 시험 파일 하나는 200줄 안쪽으로 쓰고 넘으면 지원 파일로 뺀다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 환경 시험과 공용 지원 | `support/shared.ts`, `env.test.ts` | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/env.test.ts` 에서 `env:` 둘 통과. 원자성(앞 insert 가 뒤 실패로 되돌려짐)과 없는 표 입력(null 빈값)이 이 파일의 시험 대상이다 |
| 2 | 표지 쓰기 TC-001·002 | `marker-write.test.ts` | 스텁 위 red 결과 파일 확인(3.3 표의 단언에서 assertion 으로만 실패) |
| 3 | 연기 테스트 TC-003·004 | `support/marker-check-double.ts`, `smoke-run.test.ts` | 같은 방식. CLI 는 스텁 위에서 그 앞 단언이 먼저 실패해 돌지 않는다 |
| 4 | 결과 수·점검 TC-005·006 | `result-counts.test.ts` | 같은 방식 |
| 5 | 과거분 TC-007·008 | `backfill.test.ts` | 같은 방식 |
| 6 | 기준선 TC-009 와 마무리 | `test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx` | TC-009 통과. 이어서 전체 인수 시험 실행과 V3·V4 명령. 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/scripts-smoke-mjs-db` |

batch 1 에서 `support/shared.ts` 에 `observeRequest`·`spyWrites` 까지 함께 둔다. batch 2~5 가 지원 함수를 더 필요로 하면 같은 batch 에서 `shared.ts` 에 더한다.

### 3.1 지원 파일 설계

`support/shared.ts` (D1 타입은 `@/lib/db/d1` 에서 가져온다. `countingD1` 반환형은 `ReturnType<typeof countingD1>`)

- 상수: `TEST_SECRET = "crossfate-acceptance-smoke-secret-0123456789"`(44자)와 `SHORT_SECRET = TEST_SECRET.slice(0, 31)`. `RUN_A = "smoke-20261114T120000Z-a1b2c3"`와 `RUN_B = "smoke-20261114T130000Z-d4e5f6"`.
- `markerHeaders(token, runId)`: `{ [SMOKE_TOKEN_HEADER]: token, [SMOKE_RUN_HEADER]: runId }`. 상수는 `@/server/smoke-marker/marker` 에서 가져온다.
- `tryJson(text)`: `JSON.parse` 를 try 로 감싼다. 실패하거나 입력이 없으면 `null`.
- `repoRoot()`: `fileURLToPath(new URL("../../../..", import.meta.url))`.
- `countRows(db, table)`은 `select count(*) as n from <table>` 의 `first()`. `snapshot(db, table)`은 `select * from <table> order by 1` 의 `run()` 행 배열. 표 이름은 이 파일 안 고정 문자열만 받는다.
- `insertReading(db, id, createdAt)`: A6 의 insert.
- `observeRequest(db, { secret, headers, writer? })`: 요청 전 `readings`·`smoke_markers` 행 아이디와 `batchCalls()`·`runCalls()` 를 적고 `createPersonalResultViaRequest` 를 부른다. 던지면 `{ status: -1, resultId: null }` 로 받는다. 부른 직후 두 호출 수를 먼저 읽고 그 다음에 행을 읽는다(읽기용 `run()` 이 호출 수에 섞이지 않게 한다). 돌려주는 값은 `{ status, resultId, readingsAdded, markersAdded, batchAdded, runAdded, markerRows }` 이고 `markerRows` 는 새 `smoke_markers` 행이다.
- `spyWrites(db)`: `{ db, writesTo(table) }`. `prepare(sql)` 가 글자를 기록하고 `db.prepare(sql)` 를 그대로 돌려준다. `batch` 는 `db.batch` 로 넘긴다. `writesTo(table)` 은 쓰기 문장 가운데 그 표 이름을 담은 것을 낸다. 문장 객체를 감싸지 않아 `countingD1.batch` 가 안쪽 문장을 알아본다.

`support/marker-check-double.ts`

- `markerCheckDouble({ baseUrl, answer })`: `answer` 는 `{ kind: "ok"; unmarked: string[] }` 또는 `{ kind: "not-found" }` 다. 돌려주는 `fetch` 는 호출마다 주소를 `attempted` 에 적는다. 메서드 `POST` 에 주소가 정확히 `<baseUrl>/api/smoke-markers/check` 면 `requests` 에 `{ method, url, headers(소문자 키 객체), body(JSON.parse) }` 를 쌓고 200 `{ "unmarked": [...] }` 또는 404 로 답한다. 그 밖의 주소는 `attempted` 에 적은 뒤 던진다. `finishSmokeRun` 이 던짐을 삼켜 `failed` 로 처리해도 `attempted` 단언이 잡는다.
- `rejectingFetch()`: 부를 때마다 수를 올리고 reject 하는 대역과 `count()`.

### 3.2 시험 파일 설계

공통: 머리 `// @vitest-environment node`. `vi.setConfig({ testTimeout: 60_000 })`(`smoke-run`은 180_000, `env`는 120_000). `describe` 는 파일마다 하나다. 6절 상수는 쓰는 TC 안에서 먼저 확인한다. 공통 `beforeAll`·`afterEach` 에서 다른 task 몫 값을 견주지 않는다.

**`env.test.ts`** (이름 앞머리 `env:`)

- `env: sqliteD1 batch 는 한 트랜잭션이다`: `db = countingD1(sqliteD1())`. (1) `readings` 행 수 `n0` 를 읽는다. (2) insert 한 문장과 `insert into smoke_env_no_such_table (x) values (?)` 를 한 `db.batch([...])` 에 넣으면 `rejects.toThrow()` 이고 행 수가 `n0` 다. (3) 양성 대조로 정상 insert 둘을 한 `db.batch` 에 넣으면 행 수가 `n0 + 2` 다. 대조가 거짓 통과가 아님을 보이고 실패 뒤 트랜잭션이 열린 채 남지 않았음도 함께 본다.
- `env: 연기 테스트 CLI 는 브라우저 없이 모듈을 올린다`: A9 로 `scripts/smoke.mjs --base-url https://smoke-target.test` 를 띄운다. `result.error` 는 undefined 이고 `status` 는 2 이며 `stderr` 에 `모드 플래그` 가 든다(`scripts/smoke-lib.mjs:143` 의 `모드 플래그(--eu-uk, --locale-redirect, --en-first-screen)를 하나만 고르세요`). playwright import 가 풀리지 않으면 종료 코드가 2 가 아니라 red 다. 지금 판 `smoke.mjs` 149~152행의 인자 오류 길만 쓰므로 스텁과 무관하게 처음부터 통과한다.

**`marker-write.test.ts`** (TC-001·002)

- TC-001: (0) `RESULT_ROW_WRITERS` 가 비어 있지 않다. (1) 쓰는 곳 네 항목마다 새 `countingD1(sqliteD1())` 에서 `observeRequest(db, { secret: TEST_SECRET, headers: markerHeaders(TEST_SECRET, RUN_A), writer })`. 항목마다 이 순서로 단언한다. `resultId` 가 null 이 아님, `readingsAdded` 1, 그 아이디 행이 결과 표에 있음, `markersAdded` 1, `markerRows[0]` 의 `result_id` 가 `resultId` 이고 `run_id` 가 `RUN_A`, `marked_at` 의 `getTime()` 이 `createD1ResultCreatedSource(db).listResultsCreated()` 에서 찾은 그 결과의 `createdAt.getTime()` 과 같음, `batchAdded` 1. (2) 대조: 새 `countingD1(sqliteD1())` 에서 `drop table smoke_markers` 를 `run()` 한 뒤 첫 쓰는 곳으로 같은 요청을 한 번 부른다. `readingsAdded` 는 0 이다. 대조가 결과 행을 남기면 `skip` 으로 넘기지 않는다. ADR-0031 2.1 의 같은 batch 결정 위반이라는 말을 단언 라벨에 적는다.
- TC-002: (0) `SMOKE_MARKER_MIN_SECRET_LENGTH` 가 32 이고 `TEST_SECRET.length >= 32` 이며 `SHORT_SECRET.length < 32`. 로그 대역은 `vi.spyOn(console, "log"|"warn"|"error")` 가 인자를 문자열로 모아 `logs` 에 쌓고 끝에서 복원한다. 경우마다 새 `countingD1(sqliteD1())` 이고 쓰는 곳은 `RESULT_ROW_WRITERS[0]` 다. (0) 시크릿 `TEST_SECRET`·헤더 `{}`. (가) 헤더 `{ [SMOKE_RUN_HEADER]: RUN_A }`. (나) 토큰 `TEST_SECRET.slice(0, -1) + "0"`(마지막 글자 `9` 가 `0` 으로 바뀌고 길이는 같다)과 `RUN_A`. (다) 시크릿 `null`·토큰 `TEST_SECRET`·`RUN_A`. (라) 시크릿 `SHORT_SECRET`·토큰 `SHORT_SECRET`·`RUN_A`. 단언: 넷 모두 `status` 가 (0) 과 같고 `resultId` 가 null 이 아니며 `readingsAdded` 1·`markersAdded` 0 이고 `batchAdded`·`runAdded` 가 (0) 과 같다. 로그 어디에도 `TEST_SECRET`·`SHORT_SECRET`·(나) 토큰 문자열이 없다. 마지막으로 (+) 시크릿 `TEST_SECRET`·`markerHeaders(TEST_SECRET, RUN_A)` 의 `markersAdded` 가 1 이다(표가 있고 쓰는 곳이 표지를 넘긴다는 양성 대조).

**`smoke-run.test.ts`** (TC-003·004. `../../../scripts/smoke-lib.mjs` 를 import 한다. 타입은 `smoke-lib.d.mts`)

- TC-003: `runId = newSmokeRunId(new Date("2026-11-14T21:00:00+09:00"), "a1b2c3")`. `URL1 = https://smoke-target.test/result/r-smoke-1` 와 `URL2 = https://smoke-target.test/en/result/r-smoke-2?from=birth#top`. (0) 맨 먼저 `[URL1, URL2, "https://smoke-target.test/birth"].map(resultIdFromUrl)` 가 `["r-smoke-1","r-smoke-2",null]` 이다. 이어서 `runId` 가 `smoke-20261114T120000Z-a1b2c3` 이고 `SMOKE_RUN_ID_PATTERN` 에 맞는다. `smokeBrowserContextOptions(TEST_SECRET, runId).extraHTTPHeaders` 는 `{ [SMOKE_TOKEN_HEADER]: TEST_SECRET, [SMOKE_RUN_HEADER]: runId }` 이고 `smokeMarkerHeaders(TEST_SECRET, runId)` 와도 같다. `smokeBrowserContextOptions(null, runId).extraHTTPHeaders` 는 `{}` 다. (1) 경우 넷(가: `unmarked ["r-smoke-2"]`·`stepsExitCode 0` / 나: `[]`·0 / 다: `not-found`·0 / 라: `[]`·1)마다 `finishSmokeRun({ baseUrl: "https://smoke-target.test", token: TEST_SECRET, runId, resultIds: ["r-smoke-1","r-smoke-2"], stepsExitCode, fetch: double.fetch, log: (l) => logs.push(l) })`. 가는 `exitCode !== 0` 이다. 마지막 로그 줄은 `tryJson` 으로 읽혀 `{ kind: "smoke_run_summary", runId, baseUrl: "https://smoke-target.test", resultIds: ["r-smoke-1","r-smoke-2"], unmarkedResultIds: ["r-smoke-2"], markerCheck: "ok" }` 와 같다. 그 값은 반환 `summary` 와 같고 그 줄이 `formatSmokeRunSummary(summary)` 와 글자 그대로 같다. 대역 `requests` 는 `POST https://smoke-target.test/api/smoke-markers/check` 하나다. 두 헤더 값은 `TEST_SECRET` 과 `runId` 이고 본문 `resultIds` 는 두 아이디다. 반환 `requests` 는 1 이다. `attempted` 에 `google-analytics.com`·`googletagmanager.com` 이 없다. 나는 `exitCode` 0·`unmarkedResultIds` `[]`·`markerCheck` `ok`. 다는 `exitCode !== 0`·`markerCheck` `failed`. 라는 `exitCode !== 0`·마지막 줄이 요약 JSON·`markerCheck` `ok`.
- TC-004: `remotes = ["https://smoke-target.test", "http://192.168.0.10:3000", "https://crossfate-preview.example.workers.dev"]`. (1) 주소마다 `token: null` 과 `""` 로 `guardSmokeTarget` 이 `{ ok: false, exitCode: 2, line: "smoke_marker_token_missing base_url=<origin>" }` 를 낸다(`<origin>` 은 `new URL(주소).origin`). (2) CLI 명령 둘(`["scripts/smoke.mjs", "https://smoke-target.test"]`, `["scripts/smoke.mjs", "--eu-uk", "--base-url", "https://smoke-target.test"]`)과 환경 둘(토큰 삭제 / `SMOKE_MARKER_TOKEN=""`)을 곱한 `spawnSync` 네 번이다. 각각 `error` 가 undefined 이고 `status` 가 2 이며 `stderr` 에 `smoke_marker_token_missing base_url=https://smoke-target.test` 가 있다. `stdout` 에 `[1] 랜딩` 이 없고 `stdout` 과 `stderr` 에 `--base-url 이 필요합니다`·`모드 플래그`·`알 수 없는 인자` 가 없다. (3) 대조: `http://localhost:3000` 과 `http://127.0.0.1:3000` 은 `guardSmokeTarget({ baseUrl, token: null })` 이 `{ ok: true }` 이다. `finishSmokeRun({ ..., token: null, resultIds: ["r-local-1"], stepsExitCode: 0, fetch: rejecting.fetch })` 는 `exitCode` 0·`requests` 0·`rejecting.count()` 0·`summary.unmarkedResultIds` null·`markerCheck` `skipped` 다. (4) `isLocalDevTarget` 을 `http://localhost:8787`·`http://127.0.0.1:3000`·`http://localhost.evil.test`·`https://127.0.0.1.nip.io`·`https://smoke-target.test` 로 부르면 차례로 `true,true,false,false,false` 다.

**`result-counts.test.ts`** (TC-005·006)

- TC-005: (0) `RESULT_COUNT_SCRIPTS` 에 `conversion-rate`·`yearly-revisit` 이 있고 둘 밖의 이름이 없다. 더해졌으면 라벨에 「그 스크립트마다 결과 수 7·뺀 표지 결과 수 3 단언을 이 TC 에 더한다」 를 적어 실패로 드러낸다. 기간 `S = 2026-11-02T00:00:00+09:00` 과 `E = 2026-11-09T00:00:00+09:00`. `db = sqliteD1()` 에 결과 c01~c10 을 `2026-11-03T12:00:00+09:00` 부터 한 시간 간격으로 `insertReading` 한다. `createD1SmokeMarkerStore(db).addMarkers(["c08","c09","c10"], RUN_A, new Date("2026-11-03T23:00:00+09:00"))` 를 부르고 luck-deep 결제 확인 구매를 c01 과 c10 에 하나씩 넣는다(A7). `marked` 가 `{c08,c09,c10}` 임을 먼저 단언한다(TASK-0a 몸체라 통과한다). 전환: `src = createD1ConversionSource(db)` 에서 `m = computeConversionExcludingMarked(await src.listPersonalResults(), await src.listLuckDeepPurchases(), parsePeriod(S, E), marked)` 의 `m.conversion` 이 `{ results: 7, convertedResults: 1, ratePercent: ratePercent(1, 7), orphanPaid: 0 }` 와 같고 `m.excludedMarked` 가 3 이다(객체 하나를 `toEqual` 로 견줘 첫 실패 칸이 `results` 로 읽히게 한다). `formatMarkedConversion(m)` 에는 `뺀 표지 결과 수: 3` 줄이 정확히 하나 있고 마지막 줄이 `tryJson` 으로 `{ results: 7, convertedResults: 1, excludedMarked: 3 }` 를 담는다(`toMatchObject`). 해 단위: `results = await createD1ResultCreatedSource(db).listResultsCreated()` 로 `y = computeYearlyRevisitExcludingMarked(results, [], marked)` 를 부르면 `y.revisit.denominator` 가 7 이고 `y.excludedMarked` 가 3 이다. `formatMarkedYearlyRevisit(y, new Date("2026-11-14T21:00:00+09:00"))` 에 `뺀 표지 결과 수: 3` 줄이 있고 마지막 JSON 의 `excludedMarked` 가 3 이다. 대조: `delete from smoke_markers` 뒤 `marked` 를 다시 읽어(빈 집합) 두 계산을 다시 하면 전환 `results` 10·`convertedResults` 2·`excludedMarked` 0 이다. `conversion` 은 `computeConversion(results, purchases, parsePeriod(S, E))` 와 `toEqual` 이다. 해 단위 `denominator` 는 10 이고 `excludedMarked` 는 0 이다.
- TC-006: `db = sqliteD1()` 에 결과 `r-a`·`r-b` 를 넣고 `r-a` 에만 `addMarkers(["r-a"], RUN_A, now)` 를 부른다. `text` 는 사람이 읽는 줄 둘 뒤에 `formatSmokeRunSummary({ kind: "smoke_run_summary", runId: RUN_A, baseUrl: "https://smoke-target.test", resultIds: ["r-a","r-b","r-x"], unmarkedResultIds: null, markerCheck: "failed" })` 를 줄바꿈으로 이은 글이다(`scripts/smoke-lib.mjs`). `r = checkSmokeRun(parseSmokeRunSummary(text), existing, marked)` 에서 `existing` 은 `listResultsCreated()` 의 아이디 집합이다. `r` 은 `{ runId: RUN_A, checked: 3, missingFromResults: 1, unmarked: 1, unmarkedResultIds: ["r-b"], leak: "1_2" }` 와 `toEqual` 이다. `formatSmokeRunCheck(r, new Date("2026-11-14T21:30:00+09:00"))` 의 마지막 줄은 `tryJson` 으로 `{ record: "smoke_run_checked", runId: RUN_A, checked: 3, missingFromResults: 1, unmarked: 1, unmarkedResultIds: ["r-b"], leak: "1_2" }` 와 `toEqual` 이고 키가 일곱 개다. 합성 경우는 표지 없는 아이디가 0·2·3 개인 요약과 집합(`[x1,x2]` 모두 표지 / `[x1,x2]` 표지 없음 / `[x1,x2,x3]` 표지 없음)으로 `checkSmokeRun(...).leak` 이 `none`·`1_2`·`3_or_more` 다. `parseSmokeRunSummary` 는 요약 줄이 없는 글과 `smoke_run_summary` 줄의 JSON 이 깨진 글(`{"kind":"smoke_run_summary","runId":"x"`)에서 `toThrow` 다.

**`backfill.test.ts`** (TC-007·008)

- 준비 함수 `seedBackfill(db)`: `T1 = 2026-11-05T10:00:00+09:00` 과 `T2 = 2026-11-06T15:00:00+09:00` 을 쓴다. 결과 `w1`(T1+5분), `w2`(T2+29분 59초), `w3`(T1+10분이고 결제 확인 luck-deep 구매 하나), `o1`(T1+30분 정각), `o2`(T1−1분)를 넣는다. 배포 파일 글은 `# 운영 배포\n\n<T1>\n<T2>\n` 이다(`<T1>`·`<T2>` 는 위 오프셋 ISO 글자).
- TC-007: `db = countingD1(sqliteD1())`. (0) `DEPLOY_WINDOW_MS` 가 1800000 이다. 부르기 전 `readings`·`purchases`·`smoke_markers` 스냅숏과 `writeCalls()` 를 적는다. `deploys = parseDeployTimes(글)` 의 `getTime()` 이 `[T1, T2]` 다(첫 실패 단언). `c = selectBackfillCandidates(await createD1ResultCreatedSource(db).listResultsCreated(), await createD1SettledPurchaseTargetSource(db).listSettledTargetIds(), await createD1SmokeMarkerStore(db).listMarkedResultIds(), deploys, parsePeriod("2026-11-01T00:00:00+09:00", "2026-11-10T00:00:00+09:00"))` 를 부른다. `resultIds` 는 `["w1","w2"]`, `deployCount` 는 2 다. `unmarked` 는 만든 시각 순 `o2 out`·`w1 in`·`w3 in`·`o1 out`·`w2 in` 이다. `unmarkedResults` 5, `unmarkedInWindow` 3, `windowSharePercent` 는 `ratePercent(3, 5)` 다. `lines = formatBackfillCandidates(c)` 에서 `tryJson` 으로 읽은 JSON 줄 가운데 `record: "unmarked_result"` 가 다섯이다(키는 `record`·`resultId`·`window` 뿐이고 값은 위 `unmarked` 와 같다). 마지막 줄은 `unmarked_result_summary` 이고 `candidates` 2·`unmarkedResults` 5·`unmarkedInWindow` 3 이다. `parseCandidateList(formatCandidateList(c))` 는 `["w1","w2"]` 다. 부른 뒤 스냅숏 셋이 그대로이고 `writeCalls()` 가 부르기 전 값과 같다. `parseDeployTimes` 는 오프셋 없는 줄(`2026-11-05T10:00:00`)이 섞인 글에서 `toThrow` 다.
- TC-008: `db = countingD1(sqliteD1())` 를 `spyWrites` 로 감싸 `deps = { results: createD1ResultCreatedSource(spy.db), markers: createD1SmokeMarkerStore(spy.db) }` 를 만든다. `list = "# 과거분 후보\nw1\nw2\n"`(판정 요약 2)이고 `now = new Date("2026-11-14T22:00:00+09:00")` 다. (0) `BACKFILL_RUN_ID_PREFIX` 가 `backfill-` 이다. `backfillRunId(now)` 가 `/^backfill-\d{8}T\d{6}Z$/` 에 맞고 `backfill-20261114T130000Z` 와 같다(첫 실패 단언). `r1 = await applyBackfill(list, deps, now)` 는 `runId`·`appliedAt.getTime()`(`now` 와 같다)·`listed` 2·`skippedMissing` 0·`added` 2 를 낸다. 첫 적용의 `batchCalls()` 증가량은 1 이다. `smoke_markers` 는 정확히 두 행(`w1`·`w2`)이고 `run_id` 는 `backfillRunId(now)` 이며 `marked_at` 의 `getTime()` 은 `now` 와 같다. `w3`·`o1`·`o2` 의 표지 행은 없다. `readings`·`purchases` 스냅숏은 적용 전과 같고 `spy.writesTo("readings")`·`spy.writesTo("purchases")` 는 빈 배열이다. `formatBackfillApply(r1)` 마지막 줄 JSON 의 `added` 는 2 다. `r2 = await applyBackfill(list, deps, now)` 는 `added` 0 이고 `smoke_markers` 는 두 행 그대로다. 새 db 에 같은 저장소를 만들고 `r-gone` 줄을 더한 목록으로 `applyBackfill` 을 부르면 `listed` 3·`skippedMissing` 1·`added` 2 이고 `smoke_markers` 에 `r-gone` 행이 없다.

**`ga4-baseline.test.tsx`** (TC-009)

- 머리: `// @vitest-environment jsdom`, `// @vitest-environment-options {"url": "https://crossfate.app/"}`, classic JSX pragma 두 줄. `React` 는 `../e2-e3-54-23/support/shared` 에서 가져온다. `vi.hoisted` 샌드박스(임시 폴더 `chdir`)와 `afterAll` 정리와 `vi.mock` 묶음은 `task7-result-flow.test.tsx` 75-127행을 그대로 옮긴다. `vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 })`. 머리 단언(`headers()`)은 두지 않는다. 다른 에픽 몫 값을 견주지 않기 위해서다.
- 한 `it`: `window.history.replaceState({}, "", "/result/r-1")` 뒤 `installGa4Probe()` 를 놓고 `<ResultViewTracker typeKey={TYPE_KEYS[0]} store={memoryTypeSeenStore({}).store} now={() => new Date("2026-11-10T12:00:00+09:00")} />` 를 한 번 렌더하고 `flush()` 한다. `result_view` 가 정확히 1건이고 `customParams` 는 `{ type_key: K, type_changed: "false" }` 다. `cleanup()` 하고 probe 를 거둔 뒤 `resetAnalyticsForTest()`. `useReferenceNow()`·`useSaleOpen(true)` 를 부르고 결과 둘(`P1`·`P3`, `toFormBirth`)을 `createResult` 로 만든다. 결과마다 `pinKoreanSaleContext`·`seedPurchases("none", id)`·`useCreator(id)` 를 하고 새 probe 를 놓고 `followLuckDeepEntryForTest({ locale: "ko", resultId, country: "KR", salesOpen: true })` 를 부른다. `obs.anchor === "checkout_section"` 인 첫 결과를 고른다(없으면 단언 실패). 그 결과에서 `checkout_view` 가 정확히 1건이고 `customParams` 는 `{ product: "luck-deep" }` 다. 두 구간의 모든 이벤트 이름과 매개변수를 `JSON.stringify` 해 소문자로 바꾼 글에 `smoke` 와 `SMOKE_TOKEN_HEADER`·`SMOKE_RUN_HEADER` 값(`@/server/smoke-marker/marker`)이 없다.

### 3.3 스텁 위에서 처음 실패할 단언

PR 본문 V1 표로 옮긴다. 스텁 값은 `impl/TASK-0a.md` N절 1항 기준이다.

| TC | 처음 실패할 단언 | 스텁 값 → 기대 | 앞에서 통과하는 것 |
|---|---|---|---|
| TC-001 | 첫 쓰는 곳(`submitReading`)의 `markersAdded` 1 | 0 → 1 (스텁 `resolveSmokeMarker` 가 null 이라 표지 insert 가 없다) | `RESULT_ROW_WRITERS` 비어 있지 않음. `resultId`. `readingsAdded` 1. 그 아이디 행 |
| TC-002 | (+) 양성 대조의 `markersAdded` 1 | 0 → 1 | 경우 0·가~라 전부(스텁은 표지를 쓰지 않아 넷 모두 지금 SQL 과 같다). 로그에 비밀값 없음 |
| TC-003 | (0) `[URL1, URL2, birth].map(resultIdFromUrl)` | `[null,null,null]` → `["r-smoke-1","r-smoke-2",null]` | 없음 |
| TC-004 | (1) 첫 원격 주소와 `token: null` 의 `guardSmokeTarget(...).ok` | `true` → `false`(CLI 는 돌지 않는다) | 없음 |
| TC-005 | `m.conversion` 의 `results` | 0 → 7 | `RESULT_COUNT_SCRIPTS`. `marked` 집합 `{c08,c09,c10}` |
| TC-006 | `r` 의 `unmarked` | 0 → 1 | `formatSmokeRunSummary` 몸체로 만든 `text` |
| TC-007 | `parseDeployTimes(글)` 의 시각 목록 | `[]` → `[T1, T2]` | `DEPLOY_WINDOW_MS`. 부르기 전 스냅숏 읽기 |
| TC-008 | `backfillRunId(now)` | `""` → `backfill-20261114T130000Z` | `BACKFILL_RUN_ID_PREFIX` |
| TC-009 | (통과) | 처음부터 green | 이벤트 두 건과 매개변수 |
| env 둘 | (통과) | 처음부터 green | 트랜잭션 포장. 인자 오류 길 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2, 3, 4, 5 | integration | batch 마다 해당 파일을 `--reporter=json --outputFile.json=<저장소 밖 경로>` 로 돌려 A2 의 넷(실패가 모두 AssertionError. 수집·import·구문 오류 0. skip·todo 0. 통과와 실패를 합친 TC-ID 개수)을 확인한다. TC-001~008 이 3.3 표의 단언에서 실패해야 한다 | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db test/acceptance/scripts-smoke-mjs-db` 에서 TC-scripts-smoke-mjs-db-001~008 이 모두 assertion 으로 실패하고(import·구문·모듈 없음 오류 0) TC-scripts-smoke-mjs-db-009 는 통과한다. 처음부터 green 인 TC 는 테스트 계획이 `baseline: green` 을 단 TC-009 하나뿐이다. TC 마다 처음 실패한 단언을 PR 본문 표에 적는다. |
| V1 | 6 | widget | `ga4-baseline.test.tsx` 의 TC-009 가 통과하고 전체 명령의 JSON 결과에서 TC-009 만 `passed` 다. 3.3 표를 PR 본문에 옮긴다 | `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db test/acceptance/scripts-smoke-mjs-db` 에서 TC-scripts-smoke-mjs-db-001~008 이 모두 assertion 으로 실패하고(import·구문·모듈 없음 오류 0) TC-scripts-smoke-mjs-db-009 는 통과한다. 처음부터 green 인 TC 는 테스트 계획이 `baseline: green` 을 단 TC-009 하나뿐이다. TC 마다 처음 실패한 단언을 PR 본문 표에 적는다. |
| V2 | 1 | integration | `env.test.ts` 의 `env:` 시험 둘. 첫째는 판정 요약 1 에 적은 대로 `countingD1(sqliteD1())` 위에서 batch 한 번이 throw 하고 `readings` 행 수가 그대로임을 본다(양성 대조 포함). 둘째는 `spawnSync` 로 인자 오류 길을 띄워 종료 코드 2 와 stderr 를 본다 | 같은 명령에서 `env.test.ts` 의 `env: sqliteD1 batch 는 한 트랜잭션이다` 가 `sqliteD1()` 에서 결과 표 insert 와 없는 표 insert 를 한 `db.batch([...])` 로 부르면 throw 하고 결과 표 행 수가 늘지 않음을 확인해 통과하고, `env: 연기 테스트 CLI 는 브라우저 없이 모듈을 올린다` 가 저장소 뿌리에서 `process.execPath scripts/smoke.mjs --base-url https://smoke-target.test`(모드 플래그 없는 인자 오류, `SMOKE_MARKER_TOKEN` 을 뺀 환경, 제한 30초)를 띄워 종료 코드 2 와 표준 오류의 인자 오류 줄을 확인해 통과한다. <!-- style-exempt: task V2 원문을 글자 그대로 옮김 --> |
| V3 | 6 | static | `Grep "TC-scripts-smoke-mjs-db-0[0-9]{2}"` 를 두 시험 루트에서 `-o` 로 세어 001~009 가 정확히 한 번씩이다. 같은 Grep 의 파일별 결과로 `marker-write`·`smoke-run` 파일에는 001~004 만 있고 `result-counts`·`backfill` 파일에는 005~008 만 있음을 본다 | 테스트 이름 앞머리 TC-ID 를 Grep(`TC-scripts-smoke-mjs-db-0[0-9]{2}`)으로 세면 001~009 가 각각 정확히 한 번 나온다. 한 시험 파일에 TASK-1 몫(001·002·003·004)과 TASK-2 몫(005·006·007·008)이 섞이지 않는다. |
| V4 | 6 | static | `corepack pnpm test --exclude '**/acceptance/**'` 출력에 `scripts-smoke-mjs-db` 가 든 줄이 없다. `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 를 2절 파일 목록과 맞대어 본다 | `corepack pnpm test --exclude '**/acceptance/**'` 출력에 `scripts-smoke-mjs-db` 가 든 시험 파일이 0개이고, `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 가 `integration_test/acceptance/scripts-smoke-mjs-db/`·`test/acceptance/scripts-smoke-mjs-db/` 아래 파일과 이 task 의 구현 문서 `.planning/epics/scripts-smoke-mjs-db/impl/TASK-0d.md` 만 담는다. <!-- style-exempt: task V4 원문을 글자 그대로 옮김 --> |

`device`·`out-of-scope` 로 받은 V 는 없다. TC-009(widget)는 V1 이 integration 이라 적은 같은 명령 안에서 돌아 widget 행을 따로 붙였다.

## 5. 리스크·트레이드오프

- 리스크: TC-009 준비 이식. 앞 에픽의 `vi.mock` 묶음(`@/app/actions` 대체·구매 저장소 대체·`@/lib/db` 일부 대체)과 결과 만들기(`createResult`)를 옮기다 한 줄이라도 빠지면 처음부터 green 이어야 하는 `baseline: green` 규칙이 깨진다. 대응: 대체 줄은 `task7-result-flow.test.tsx` 75-127행을 글자 그대로 복사하고 준비 함수는 import 로 다시 쓴다. 그래도 서지 않으면 단언을 건너뛰지 않고 batch 6 을 멈춘다. 원인을 6절에 적는다.
- 리스크: TC-002 가 스텁 위에서 앞 구간을 통과한다. 대응: TC 원문이 양성 대조 (+) 를 단언으로 정했고 `it` 하나라 TC 는 assertion 으로 실패한다. PR 표에 「처음 실패 = (+) 대조」 를 그대로 적는다.
- 리스크: `createPersonalResultViaRequest` 가 호출마다 모듈 캐시를 비워 느리고 호출부가 던지면 원인 없이 500 이 된다. 대응: 파일 머리 `vi.setConfig({ testTimeout: 60_000 })`(`impl/TASK-0a.md` N절 6항)와 단언 라벨의 writer 이름. 막히면 같은 호출부를 단독으로 돌린다.
- 리스크: `countingD1` 포장은 직렬 호출이 전제다. 대응: batch 호출을 모두 `await` 로 순서대로 둔다(`Promise.all` 금지).
- 리스크: TC-004 CLI 네 프로세스가 느릴 수 있다. 대응: 프로세스당 제한 30초와 파일 머리 한도 180초. 스텁 위에서는 돌지 않는다.
- 리스크: 인수 시험 경로는 `typecheck`·`lint` 범위 밖이라(`AGENTS.md` 검증 절) 타입이 틀려도 게이트가 모른다. 대응: 인수 시험을 직접 돌려 실행을 본다.
- 공용 심볼 fan-in: export 를 새로 만들거나 고치는 코드가 없다. graphify skip 사유: 신규 시험 파일뿐이라 공용 심볼 수정이 없고 이 작업트리에 `.planning/graphify-out/graph.json` 도 없다.
- 트레이드오프: 환경 시험이 맨 `sqliteD1()` 대신 포장 db 를 본다(판정 요약 1).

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
| 1 | V2 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/env.test.ts` (`corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db test/acceptance/scripts-smoke-mjs-db` 결과 JSON 에서 `env:` 둘 passed, 시험 2건 중 2건 통과). 판정 요약 1 의 결정대로 대상 db 는 `countingD1(sqliteD1())` | skip: 신규 시험 파일뿐이라 공용 심볼 수정이 없고 이 작업트리에 `.planning/graphify-out/graph.json` 도 없다 | 해당 없음: 구현 코드를 고치지 않는 시험 task 라 되돌릴 구현이 없다. 대신 batch 한 번이 throw 한 뒤 행 수가 그대로이고 정상 batch 둘은 `n0 + 2` 로 남는 양성 대조를 같은 시험에 넣었다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db/env.test.ts` ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 하나는 인자 오류 길의 종료 코드 판정)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V2 대응 (환경 시험이라 결함 종류 다섯 밖이지만 task V2 가 요구한 확인이다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/marker-write.test.ts` (스텁 위 결과 JSON: TC-001 AssertionError `apps/web/lib/birth-submit.ts#submitReading: 늘어난 표지 행 수: expected +0 to be 1`, TC-002 AssertionError `(+) 맞는 토큰의 표지 행 수: expected +0 to be 1`. import·구문 오류 0, skip·todo 0. 3.3 표의 처음 실패 단언과 같다) | skip: 신규 시험 파일뿐이라 공용 심볼 수정이 없고 이 작업트리에 `.planning/graphify-out/graph.json` 도 없다 | 스텁이 `resolveSmokeMarker` 에서 null 을 내는 상태가 곧 되돌린 구현이다. 그 위에서 두 TC 가 표지 행 수 단언으로 red 이고 TC-002 는 앞 구간(경우 가~라)이 통과한 뒤 (+) 대조에서 처음 실패한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db/marker-write.test.ts` ← V1 — 케이스 2개 / 경계값 1(비밀 길이 32 기준 31자 대 44자)·단위 변환 0·판정 순서 1(토큰 판정 뒤 쓰기)·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (TC 원문 제목을 그대로 썼다)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응 (TC-002 의 (+) 대조는 부정 단언의 양성 짝이다)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` (스텁 위 결과 JSON: TC-003 AssertionError `expected [ null, null, null ] to deeply equal [ 'r-smoke-1', 'r-smoke-2', null ]`, TC-004 AssertionError `https://smoke-target.test 토큰 null 의 대상 확인: expected { ok: true } to deeply equal { ok: false, exitCode: 2, ... }`. CLI 프로세스는 돌지 않았다. import·구문 오류 0, skip·todo 0. 3.3 표의 처음 실패 단언과 같다) | skip: 신규 시험 파일뿐이라 공용 심볼 수정이 없고 이 작업트리에 `.planning/graphify-out/graph.json` 도 없다 | 스텁(`resultIdFromUrl` 이 null, `guardSmokeTarget` 이 `{ ok: true }`)이 곧 되돌린 구현이다. 그 위에서 두 TC 가 각자 맨 앞 단언으로 red 다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts`, `support/marker-check-double.ts` ← V1 — 케이스 2개 / 경계값 1(로컬 주소 판정의 양옆)·단위 변환 0·판정 순서 1(요약을 낸 뒤 종료 코드)·null 빈값 1(토큰 null·빈 문자열)·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (TC 원문 제목을 그대로 썼다)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응 (TC-003 의 (나)~(라)와 TC-004 의 로컬 대조는 부정 단언의 양성 짝이다)<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` (스텁 위 결과 JSON: TC-005 AssertionError `전환 대조: 표지 결과를 뺀 결과 수·전환 수·비율·짝 없는 결제: expected { results: +0, …(3) } to deeply equal { results: 7, …(3) }`, TC-006 AssertionError `표지 없이 남은 결과 수: expected +0 to be 1`. import·구문 오류 0, skip·todo 0. 3.3 표의 처음 실패 단언과 같다) | skip: 신규 시험 파일뿐이라 공용 심볼 수정이 없고 이 작업트리에 `.planning/graphify-out/graph.json` 도 없다 | 스텁(계산 함수가 칸마다 기본값 0·빈 목록)이 곧 되돌린 구현이다. 그 위에서 TC-005 는 `results` 7 단언, TC-006 은 `unmarked` 1 단언으로 red 다. 앞 단언(`RESULT_COUNT_SCRIPTS`·`marked` 집합·요약 줄 만들기)은 통과한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` ← V1 — 케이스 2개 / 경계값 1(새는 정도 0·1~2·3 이상의 경계)·단위 변환 0·판정 순서 0·null 빈값 1(표지 표가 비면 빼는 수 0)·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (TC 원문 제목을 그대로 썼다)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응 (TC-005 의 표지 표 빈 대조는 부정 단언의 양성 짝이다)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족 · integration `integration_test/acceptance/scripts-smoke-mjs-db/backfill.test.ts` (스텁 위 결과 JSON: TC-007 AssertionError `배포 파일에서 읽은 시각: expected [] to deeply equal [ 1793840400000, 1793944800000 ]`, TC-008 AssertionError `과거분 실행 아이디: expected '' to be 'backfill-20261114T130000Z'`. import·구문 오류 0, skip·todo 0. 3.3 표의 처음 실패 단언과 같다) | skip: 신규 시험 파일뿐이라 공용 심볼 수정이 없고 이 작업트리에 `.planning/graphify-out/graph.json` 도 없다 | 스텁(`parseDeployTimes` 가 빈 목록, `backfillRunId` 가 빈 글)이 곧 되돌린 구현이다. 그 위에서 두 TC 가 각자 맨 앞 단언으로 red 다. 앞 단언(`DEPLOY_WINDOW_MS`·`BACKFILL_RUN_ID_PREFIX`·부르기 전 스냅숏 읽기)은 통과한다 | 테스트: `integration_test/acceptance/scripts-smoke-mjs-db/backfill.test.ts` ← V1 — 케이스 2개 / 경계값 1(창 끝 정각 제외·29분 59초 포함)·단위 변환 0·판정 순서 0·null 빈값 1(없는 아이디 건너뜀)·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음 (TC 원문 제목을 그대로 썼다)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응 (TC-008 의 두 번째 적용과 `r-gone` 목록은 같은 적용 갈래의 부정 단언 대조다)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · widget `test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx` (전체 인수 시험 결과 JSON: 11건 중 통과 3(TC-009·`env:` 둘)·실패 8(TC-001~008 모두 AssertionError)·skip 0·todo 0·수집 오류 0, 처음 실행에서 TC-009 가 통과했다)<br>V3 충족 · static `Grep TC-scripts-smoke-mjs-db-0[0-9]{2}` 두 시험 루트: 001·002 는 `marker-write`, 003·004 는 `smoke-run`, 005·006 은 `result-counts`, 007·008 은 `backfill`, 009 는 `ga4-baseline` 에 각 한 줄씩이고 파일에 다른 task 몫이 섞이지 않았다<br>V4 충족 · static `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 는 이 task 시험 루트 아래 파일과 이 구현 문서만 담고(batch 4~6 파일은 아직 커밋 전이라 작업트리에 새 파일로 있고 같은 두 루트 안이다), 게이트 `corepack pnpm test --exclude '**/acceptance/**'` 는 green 이며 acceptance 경로를 제외한다. 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=30258982` | skip: 신규 시험 파일뿐이라 공용 심볼 수정이 없고 이 작업트리에 `.planning/graphify-out/graph.json` 도 없다 | TC-009 는 `baseline: green` 이라 되돌릴 구현이 없다. 표지 이름(`smoke`·두 헤더 이름)이 이벤트에 없다는 부정 단언은 앞에서 `result_view`·`checkout_view` 가 각 1건 나온 것을 먼저 확인해 이벤트가 잡히는 상태에서만 본다 | 테스트: `test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(결과 화면과 결제 구획에서 나가는 이벤트 이름과 매개변수)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음 (TC 원문 제목을 그대로 썼다)<br>케이스 판단: 시나리오 1개 = 케이스 1개, V1 대응 (TC 원문이 두 구간을 한 시험으로 묶었다)<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1 충족 유지 · 독립 리뷰(차단 0·중요 0) 제안 셋을 반영했다. (1) `smoke-run.test.ts` 의 `newSmokeRunId` 호출을 모듈 최상위에서 두 TC 안으로 옮겼다(구현이 던지면 수집 오류로 TC-003·004 가 함께 사라지는 자리). (2) `backfill.test.ts` TC-007 에 `unmarked_result_summary` 줄이 정확히 하나라는 단언을 더했다(원문 「하나」). (3) `marker-write.test.ts` TC-001 대조에 결과 아이디 null 단언을 더했다(결과 행 0 이 쓰기 실패 때문임을 가른다). 다시 돌린 인수 시험 결과 JSON: 11건 중 통과 3(TC-009·`env:` 둘)·실패 8(TC-001~008 모두 AssertionError)·skip 0·todo 0·수집 오류 0. 반영하지 않은 제안: 지원 파일 분리(`shared.ts` 가 TASK-0a 도움 모듈을 import 하는 것)는 그 모듈이 이미 epic root 에 머지돼 있어 TASK-2 TC 가 기다릴 것이 없다. `RESULT_COUNT_SCRIPTS` 를 둘로 고정한 단언은 TC-005 원문 지시대로다 | 해당 없음(시험 파일만) | 스텁 위 red 자체가 판별이다. 바꾼 단언 셋은 스텁 위에서 처음 실패 단언 앞에 오지 않아 처음 실패 단언은 그대로다 | 테스트: 기존 세 파일 단언 보강, 새 시험 없음<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 커밋과 PR: 커밋과 PR 본문에 `Refs: TASK-scripts-smoke-mjs-db-0d` 줄을 둔다(QA 규칙. 커밋은 Co-Authored-By 와 같은 마지막 문단). PR 본문에는 판정 요약의 「지금 판정할 것」 과 미결 사안 표를 요약 없이 옮긴다. V2 와 다르게 가는 결정이 있어 PR 은 draft 로 연다. 3.3 표는 V1 표로 옮긴다.
- 상류 확인: `impl/TASK-0a.md` N절 3항 7 이 연기 테스트가 결과를 여섯 만든다고 적었다. task 3절의 「결과를 하나만 만든다」 상류 확인은 필요 없다.
- 시험이 기대는 TASK-0a 사실(`impl/TASK-0a.md` N절 6항): `RESULT_ROW_WRITERS` 항목은 `<경로>#<함수>` 꼴이다. 도움 모듈은 호출 끝에 대체를 풀고 모듈 캐시를 비운다. `countingD1.writeCalls()` 는 6절 밖에 더한 메서드이고 TC-007 이 쓴다. 호출부가 던지면 `{ status: 500, resultId: null }` 이다.
- red-first 확인(batch 2~6): `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db test/acceptance/scripts-smoke-mjs-db --reporter=json --outputFile.json=/tmp/smoke-0d-<batch>.json` 의 JSON 에서 A2 의 넷을 센다. 전체 인수 시험에서 `open-to-unlock` brief 대조 시험 2건이 base 부터 red 인 것은 이 task 의 회귀가 아니다(메모리 기록).
- 막히면 고치지 않고 멈춘다. 도움 모듈·`sqliteD1.ts`·스텁에 결함이 보이면 6절에 적고 `BLOCK_REASON=spec_gap` 으로 끝낸다.
