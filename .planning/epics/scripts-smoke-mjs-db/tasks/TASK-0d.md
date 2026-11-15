<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: todo
epic-key: scripts-smoke-mjs-db
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-scripts-smoke-mjs-db-001, TC-scripts-smoke-mjs-db-002, TC-scripts-smoke-mjs-db-003, TC-scripts-smoke-mjs-db-004, TC-scripts-smoke-mjs-db-005, TC-scripts-smoke-mjs-db-006, TC-scripts-smoke-mjs-db-007, TC-scripts-smoke-mjs-db-008, TC-scripts-smoke-mjs-db-009]
input-docs:
  - .planning/epics/scripts-smoke-mjs-db/brief.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-0d.md
  - .planning/epics/scripts-smoke-mjs-db/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 테스트 TC 아홉을 TASK-0a 스텁 대상으로 assertion 실패로 쓰고 그 시험이 기대는 실행 환경(시험 대역 batch 의 트랜잭션 성질, 연기 테스트 CLI 의 playwright import)을 환경 시험으로 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획의 자동 TC 아홉(integration 여덟·widget 하나, 원문은 `context/TASK-0a.md` 4.3)과 그 가운데 TC-001 의 drop 대조와 TC-004 의 CLI 프로세스가 기대는 환경 전제(`context/TASK-0d.md` 1·2절). lite 에픽이라 TASK-0b 가 없고, 인수 테스트 경로가 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 TASK-0a 대신 이 QA task 가 쓴다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 둘이 자기 `tested-by` TC 를 green 으로 만드는 것으로 끝났는지 판정받는다. TC-001 대조가 실패할 때 대역 문제가 아니라 구현 문제라는 것을, TC-004 가 실패할 때 playwright 설치 문제가 아니라는 것을 환경 시험 결과로 가를 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/scripts-smoke-mjs-db/` 아래 TC-001~008 시험 파일(`// @vitest-environment node`). 파일은 구현 task 단위로 나눈다: 표지 쓰기 TC-001·002, 연기 테스트 TC-003·004, 결과 수·점검 TC-005·006, 과거분 TC-007·008. 한 파일이 두 구현 task 의 TC 를 섞지 않는다.
  - `test/acceptance/scripts-smoke-mjs-db/` 아래 TC-009(`// @vitest-environment jsdom`, `baseline: green`). GA4 대역·진입점은 `test/acceptance/e2-e3-54-23/` 의 TC-e2-e3-54-23-018·022 준비를 옮긴다.
  - 환경 시험 `integration_test/acceptance/scripts-smoke-mjs-db/env.test.ts`. TC 가 아니라 이름 앞머리에 TC-ID 를 두지 않고 `env:` 로 시작한다.
  - 테스트 이름 앞머리에 TC-ID 를 둔다. 각 TC 가 쓰는 6절 상수는 그 TC 안에서 먼저 확인한다(공통 머리 `beforeAll`·`afterEach` 에서 다른 task 몫 값을 견주지 않는다). TC 가 쓰는 결과 표 이름·결과 저장 메서드 이름은 TASK-0a 의 `impl/TASK-0a.md` 대응표를 따른다.
- 명시적 제외 (non-goals): 스텁·이관·표지 저장소·시험 도움 모듈 `apps/web/test-support/smoke-marker.ts`(TASK-0a, 엔지니어 소유. 결함이 보이면 고치지 않고 멈춘다). 시험 대역 `apps/web/lib/__tests__/sqliteD1.ts` 고치기(엔지니어 소유. 대역이 트랜잭션이 아니면 멈추고 알린다). vitest 공유 설정 파일(테스트 계획 4절은 파일 안에서 환경을 정한다). 앞 에픽 인수 시험 고치기. CI·`package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 다른 에픽 인수 시험과 그 도우미(`integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts` 는 import 만 한다), 시험 대역 `sqliteD1()`.

## 3. 의존성

- 선행 task: TASK-0a(6절 스텁·이관·표지 저장소·시험 도움 모듈과 대응표. 이것이 없으면 TC 가 import 오류로 red 다)
- 외부 자원·결정: 연기 테스트가 결과를 하나만 만든다고 TASK-0a 대응표가 적었으면 PR 본문 첫머리에 상류 확인으로 적는다(테스트 계획 N절). TC 는 그대로 쓴다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/scripts-smoke-mjs-db test/acceptance/scripts-smoke-mjs-db` 에서 TC-scripts-smoke-mjs-db-001~008 이 모두 assertion 으로 실패하고(import·구문·모듈 없음 오류 0) TC-scripts-smoke-mjs-db-009 는 통과한다. 처음부터 green 인 TC 는 테스트 계획이 `baseline: green` 을 단 TC-009 하나뿐이다. TC 마다 처음 실패한 단언을 PR 본문 표에 적는다.
- [ ] V2 [integration]: 같은 명령에서 `env.test.ts` 의 `env: sqliteD1 batch 는 한 트랜잭션이다` 가 `sqliteD1()` 에서 결과 표 insert 와 없는 표 insert 를 한 `db.batch([...])` 로 부르면 throw 하고 결과 표 행 수가 늘지 않음을 확인해 통과하고, `env: 연기 테스트 CLI 는 브라우저 없이 모듈을 올린다` 가 저장소 뿌리에서 `process.execPath scripts/smoke.mjs --base-url https://smoke-target.test`(모드 플래그 없는 인자 오류, `SMOKE_MARKER_TOKEN` 을 뺀 환경, 제한 30초)를 띄워 종료 코드 2 와 표준 오류의 인자 오류 줄을 확인해 통과한다.
- [ ] V3 [static]: 테스트 이름 앞머리 TC-ID 를 Grep(`TC-scripts-smoke-mjs-db-0[0-9]{2}`)으로 세면 001~009 가 각각 정확히 한 번 나온다. 한 시험 파일에 TASK-1 몫(001·002·003·004)과 TASK-2 몫(005·006·007·008)이 섞이지 않는다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**'` 출력에 `scripts-smoke-mjs-db` 가 든 시험 파일이 0개이고, `git diff --name-only origin/epic/scripts-smoke-mjs-db...HEAD` 가 `integration_test/acceptance/scripts-smoke-mjs-db/`·`test/acceptance/scripts-smoke-mjs-db/` 아래 파일과 이 task 의 구현 문서 `.planning/epics/scripts-smoke-mjs-db/impl/TASK-0d.md` 만 담는다.

## N. Notes

- 만든 시각을 정해야 하는 TC(005·007·008)는 `saveReading` 이 만든 시각을 받지 않으므로 기존 시험처럼 `insert into readings (id, nickname, input, created_at)` 로 행을 넣는다(`context/TASK-0a.md` 4.1 끝 문단). 결과 표 이름이 TASK-0a 대응표에서 다르면 그 이름을 쓴다.
- `LUCK_DEEP_AMOUNT` 는 앞 에픽 인수 시험 도우미 `integration_test/acceptance/result-expectation-gap/ops-conversion-rows.ts` 에서 import 한다(`context/TASK-0a.md` 3절).
- V2 의 대역 시험이 실패하면(대역이 트랜잭션이 아니면) 이 task 는 `BLOCK_REASON=spec_gap` 으로 멈춘다. 그 결과를 TC-001 대조를 다시 볼 근거로 blocked 사유에 적는다(테스트 계획 N절, 단언을 `skip` 으로 넘기지 않는다).
- V2 의 CLI 시험은 TC-004 와 달리 표지 막기를 보지 않는다. 지금 판 `smoke.mjs` 의 인자 오류 길(149~152행)만 쓰므로 스텁과 상관없이 처음부터 통과한다.
- 이 task 가 TC 를 쓰는 까닭: lite 규칙은 TASK-0a 가 인수 테스트를 함께 쓰게 하지만 이 프로젝트에서는 인수 테스트 경로가 QA 소유라 S4a 게이트 `task_owns_check` 가 엔지니어 task 의 그 경로를 `task_path_foreign` 으로 막았다(반복 1 findings). 기존 QA task 인 이 task 로 옮기고 TASK-0a 뒤에 둬 lite 묶음 수(게이트 밖 넷)는 그대로다.
