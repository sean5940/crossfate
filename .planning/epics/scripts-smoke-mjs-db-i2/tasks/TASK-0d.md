<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: todo
epic-key: scripts-smoke-mjs-db-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-scripts-smoke-mjs-db-i2-001, TC-scripts-smoke-mjs-db-i2-002, TC-scripts-smoke-mjs-db-i2-003, TC-scripts-smoke-mjs-db-i2-004, TC-scripts-smoke-mjs-db-i2-005, TC-scripts-smoke-mjs-db-i2-006, TC-scripts-smoke-mjs-db-i2-007, TC-scripts-smoke-mjs-db-i2-008, TC-scripts-smoke-mjs-db-i2-009, TC-scripts-smoke-mjs-db-i2-010]
input-docs:
  - .planning/epics/scripts-smoke-mjs-db-i2/brief.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0d.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-1.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-2.md
  - .planning/epics/scripts-smoke-mjs-db-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 테스트 TC 열 개를 TASK-0a 스텁 대상으로 assertion 실패로 쓰고 1증분 TC-006 의 점검 기록 기대값을 열 칸으로 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획의 자동 TC 열 개(integration 아홉·widget 하나, 원문은 `context/TASK-1.md` 6절과 `context/TASK-2.md` 4절)와 ADR-0038 2.3·테스트 계획 5절이 정한 1증분 TC-scripts-smoke-mjs-db-006 기대값 갱신(`context/TASK-0d.md` 4절). lite 에픽이라 TASK-0b 가 없고 인수 테스트 경로가 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 TASK-0a 대신 이 QA task 가 쓴다. 테스트 계획이 integration 층을 배정해 테스트 실행 환경 task(TASK-0d)를 두는 조건에도 맞는다(plan-qa-05).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 둘이 자기 `tested-by` TC 를 green 으로 만드는 것으로 끝났는지 판정받는다. TASK-2 가 1증분 QA 소유 시험을 고치지 않고도 그 시험을 green 으로 만들 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/scripts-smoke-mjs-db-i2/` 아래 시험 파일 다섯(`// @vitest-environment node`): `result-counts.test.ts`(TC-001), `backfill.test.ts`(TC-006·007·008, 파일 안 도우미 `seedBackfillStore`), `marker-prefix.test.ts`(TC-010), `run-check.test.ts`(TC-002·004·005), `smoke-guard.test.ts`(TC-003, 파일 안 도우미 `resultCreateDouble`). 짝은 `context/TASK-0d.md` 5절 표다. 이 에픽 공통 값(`TEST_SECRET`·`RUN_A` = `smoke-20261115T120000Z-a1b2c3`)을 둘 도우미가 필요하면 같은 디렉터리 `support/` 에 둔다.
  - `test/acceptance/scripts-smoke-mjs-db-i2/ga4-baseline.test.tsx`(TC-009, `// @vitest-environment jsdom`, `baseline: green`). 준비는 1증분 `test/acceptance/scripts-smoke-mjs-db/ga4-baseline.test.tsx` 를 옮긴다.
  - 1증분 `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts` 의 TC-scripts-smoke-mjs-db-006 기대값 세 곳(`context/TASK-0d.md` 4절: 146·156행에 `mode`·`aborted`·`window` 추가, 165행 키 수 10). 다른 값 단언과 다른 TC 는 고치지 않는다.
  - 테스트 이름 앞머리에 TC-ID 를 둔다. 각 TC 가 쓰는 6절 상수(`RESULT_COUNT_SCRIPTS`·`RUN_WINDOW_TAIL_MS`·`DEPLOY_WINDOW_MS`·`BACKFILL_RUN_ID_PREFIX`)는 그 TC 안에서 먼저 확인한다. 파일 공통 머리(`beforeAll`·`beforeEach`·`afterEach`)에서 다른 task 몫 스텁의 값이나 동작을 견주지 않는다(plan-qa-07).
  - 1증분 도우미 `integration_test/acceptance/scripts-smoke-mjs-db/support/shared.ts`(`insertReading`·`snapshot`·`countRows`·`spyWrites`)와 `support/marker-check-double.ts`(`markerCheckDouble`)는 import 만 한다.
- 명시적 제외 (non-goals): 스텁·공용 타입(TASK-0a, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). 시험 도움 모듈 `apps/web/test-support/smoke-marker.ts` 와 시험 대역 `sqliteD1()`(엔지니어 소유). `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs`(엔지니어 시험, TASK-2). 1증분 시험의 TC-006 밖 줄. vitest 공유 설정 파일. CI·`package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 1증분 인수 TC-scripts-smoke-mjs-db-001~004·009 와 그 도우미, 다른 에픽 인수 시험(`integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts` 는 import 만 한다), `test/acceptance/e2-e3-54-23/` 의 GA4 준비.

## 3. 의존성

- 선행 task: TASK-0a(새 심볼 스텁과 공용 타입·대응표. 이것이 없으면 TC 가 import·타입 오류로 red 다)
- 외부 자원·결정: TASK-0a 대응표가 결과 수 스크립트를 더 찾았으면 TC-001 에 그 스크립트의 결과 수 7·뺀 수 3 단언을 더한다(테스트 계획 TC-001 마지막 문장). 결과 표 이름·결과 넣는 도우미가 대응표와 다르면 대응표를 따른다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db-i2/ test/acceptance/scripts-smoke-mjs-db-i2/` 에서 TC-scripts-smoke-mjs-db-i2-001~008·010 이 모두 assertion 으로 실패하고(import·구문·타입·모듈 없음 오류 0) TC-scripts-smoke-mjs-db-i2-009 는 통과한다. 처음부터 green 인 TC 는 테스트 계획이 `baseline: green` 을 단 TC-009 하나뿐이다. TC 마다 처음 실패한 단언을 PR 본문 표에 적는다.
- [ ] V2 [integration]: TC 하나가 공통 머리 단언에서 함께 멈추지 않는다. V1 의 PR 본문 표에서 TC-002·004·005 의 첫 실패가 각각 `parseSmokeRunSummary`·`checkSmokeRun`·`checkSmokeWindow`(또는 `inRunWindow`) 결과 단언이고, TC-003 의 첫 실패가 `runGuardedSmoke` 의 `log`·반환 단언이며, TC-010 의 첫 실패가 (가) 의 `resolveSmokeMarker` 반환 단언이다. 각 TC 의 상수 머리 단언(2절의 상수 목록)은 통과한다.
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db/` 에서 1증분 TC-scripts-smoke-mjs-db-006 이 기대값 갱신 뒤에도 assertion 으로 실패하고(스텁) 그 파일의 키 수 단언이 `toHaveLength(10)` 이며, TC-001~004·009 는 갱신 전과 같이 통과하고 TC-005·007·008 은 갱신 전과 같이 실패한다. `git diff origin/epic/scripts-smoke-mjs-db-i2...HEAD -- integration_test/acceptance/scripts-smoke-mjs-db/` 가 `result-counts.test.ts` 의 TC-006 안 세 곳만 바꾼다.
- [ ] V4 [static]: `integration_test/acceptance/scripts-smoke-mjs-db-i2/`·`test/acceptance/scripts-smoke-mjs-db-i2/` 의 테스트 이름 앞머리 TC-ID 를 Grep(`TC-scripts-smoke-mjs-db-i2-0[0-9]{2}`)으로 세면 001~010 이 각각 정확히 한 번 나온다. 한 시험 파일에 TASK-1 몫(001·006·007·008·009·010)과 TASK-2 몫(002·003·004·005)이 섞이지 않는다. 시험 파일이 `scripts/smoke.mjs` 를 import 하지 않는다.
- [ ] V5 [static]: `corepack pnpm test --exclude '**/acceptance/**'` 출력에 `scripts-smoke-mjs-db-i2` 가 든 시험 파일이 0개이고 `corepack pnpm typecheck` 가 종료 코드 0 이다. `git diff --name-only origin/epic/scripts-smoke-mjs-db-i2...HEAD` 가 `integration_test/acceptance/scripts-smoke-mjs-db-i2/`·`test/acceptance/scripts-smoke-mjs-db-i2/` 아래 파일, `integration_test/acceptance/scripts-smoke-mjs-db/result-counts.test.ts`, 이 task 의 구현 문서 `.planning/epics/scripts-smoke-mjs-db-i2/impl/TASK-0d.md` 만 담는다.

## N. Notes

- 1증분 TC-006 기대값 갱신을 이 task 가 하는 까닭: ADR-0038 2.3 과 테스트 계획 5절은 「`formatSmokeRunCheck` 를 구현하는 task 가 같은 task 에서」 고친다고 적었지만 그 파일은 QA 소유라 엔지니어 TASK-2 가 고치면 `scope_violation foreign_owned` 로 막힌다. sdlc-plan 처리 절차 4 대로 시험을 고치는 QA task 를 엔지니어 task 앞에 둔다(INDEX N절). 갱신은 칸을 더하고 키 수를 바꿀 뿐 수 단언을 바꾸지 않는다. 그 TC 는 다른 에픽 ID 라 이 task 의 `authors` 에는 적지 않았다.
- TC-003 의 확인 경로 대역은 1증분 `markerCheckDouble` 이 테스트 계획 1절의 규칙(요청 기록, 200 `unmarked`, 404, 그 밖 throw)과 같으면 그대로 쓰고 다르면 이 에픽 `support/` 에 새로 둔다. 결과 만들기 대역 `resultCreateDouble` 은 확인 경로 대역과 다른 함수다.
- TC-009 는 이 증분이 GA4 를 바꾸지 않아 쓰자마자 green 이다. green 이 아니면 결함이 아니라 준비 문제이니 1증분 TC-009 준비와 견준다.
