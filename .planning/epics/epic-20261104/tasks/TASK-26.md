<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261104
task-id: TASK-26
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-epic-20261104-001]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-26.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-27.md
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-26-9a6695046a9e
---

# TASK-26: TC-001 이 「이 결과 지우기」 를 새 Key 03.delete_result 로 찾고 거짓 통과 방지 단언을 더하게 인수 시험을 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-14 S3 재실행(이번 실행)이 레지스트리에 `ux.epic_20261104.03.delete_result` 를 더하고 테스트 계획 TC-epic-20261104-001 이 그 Key(`DELETE_KEY`)로 지우기 요소를 찾게 바꿨다(테스트 계획 1절 Key 표기, N절 16). 원문은 `context/TASK-26.md` 2~4절이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-27 이 지우기 요소에 Key 를 달면 TC-001 이 green 이 되고, 달지 않거나 자리가 틀리면 TC-001 이 assertion 으로 잡는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/epic-20261104/support/keys.ts`: `EPIC_KEY_NAMES` 에 `03.delete_result` 를 더한다(이 에픽 Key 쉰셋, 화면 03 은 열둘). `DELETE_KEY` 를 `ux.epic_20261104.03.delete_result` 로 둔다. `allKeyValues()` 가 같은 값을 두 번 담지 않게 고친다(이 에픽 53 + 기존 22 + 산 결과 자리 3 = 78). 머리 주석의 null 설명을 고친다.
  - `integration_test/acceptance/epic-20261104/env.test.ts`: Key 수 단언(화면별 `[6, 12, 7, 2, 11, 15]`, 이 에픽 53, 전체 78)과 「DELETE_KEY 는 null」 단언을 새 값 단언으로 고친다.
  - `integration_test/acceptance/epic-20261104/task5-result.test.ts` 의 TC-001 만: 지우기 요소를 `deleteElements`(뿌리 `details` 의 `summary` 글) 대신 `allByKey(document, DELETE_KEY)` 로 찾는다. 거짓 통과 방지로 `03.next_actions` 와 `03.delete_result` 가 `result_body` 밖인지 먼저 단언하고, 만든 브라우저에서 `03.delete_result` 가 `03.next_actions` 안에 있지 않고 그 뒤이며 그 요소 글(`foldText(textContent)`)이 화면 명세 3절 「이 결과 지우기」 인지 단언한다. 그 글은 문구 사전을 import 하지 않고 테스트 안 상수(`support/copy.ts` 의 결과 문구 묶음 등)로 둔다. P3 줄은 테스트 계획대로 `03.guide_card`·`paid_slot` 을 뺀 여섯 요소의 순서만 보고 P3 의 `paid_slot` 안(안내 카드·고정 구매 막대 수)을 단언하지 않는다(지금 파일의 P3 `guide_card`·`sticky_buy_bar` 0개 단언을 걷는다). 머리 주석의 「DELETE_KEY 는 레지스트리에 없다」·「TASK-5 수리 결정 (2)」 줄을 새 판으로 고친다.
- 명시적 제외 (non-goals): 구현 코드(`apps/**`), 같은 파일의 다른 TC(002·004·006·008·013) 단언, 다른 epic-20261104 인수 시험 파일, 앞 에픽 인수 시험, 골든, `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 `**/acceptance/**` 를 돌리지 않는 것, Key 상수를 쓰는 다른 epic-20261104 시험(`allKeyValues`·`EPIC_KEYS` 를 읽는 것).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음. 성별 없이 만든 결과(P3)의 유료 안내 자리는 아직 답이 없다(INDEX N절 상류 확인 요청 9). 그래서 P3 의 `paid_slot` 안을 어느 쪽으로도 단언하지 않는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result -t "TC-epic-20261104-001"` 에서 TC-epic-20261104-001 이 렌더 예외가 아니라 assertion 으로 실패하고 실패 메시지에 `delete_result`(요소 수 0)가 실린다. 같은 파일을 이름 거르기 없이 돌린 결과에서 TC-001 밖 TC 의 통과·실패가 고치기 전(epic root)과 같다. 두 결과를 PR 본문에 적는다.
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/env` 가 종료 코드 0 이고 Key 수 단언이 53·78 이며 `DELETE_KEY` 값 단언이 `ux.epic_20261104.03.delete_result` 다.
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104 test/acceptance/epic-20261104` 를 이 PR 과 epic root 에서 돌려 실패한 시험 이름 집합을 견준다. 늘어난 실패가 TC-epic-20261104-001 하나뿐이다. 두 집합을 PR 본문에 적는다.
- [ ] V4 [static]: `rg -n "deleteElements|deleteReading" integration_test/acceptance/epic-20261104/task5-result.test.ts` 가 0줄이다. `rg -o "TC-epic-20261104-[0-9]{3}" integration_test/acceptance/epic-20261104/env.test.ts integration_test/acceptance/epic-20261104/support/keys.ts` 가 0줄이다. `corepack pnpm test --exclude '**/acceptance/**'` 가 종료 코드 0 이고, `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `integration_test/acceptance/epic-20261104/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- 이 task 는 진입 웨이브가 아니다. 테스트 계획이 S4b 도중에 TC-001 을 바꿔 TASK-21·24 와 같은 꼴(QA, scaffold)로 두고 그 TC 를 `tested-by` 로 가진 TASK-27 이 이 task 에 기댄다(sdlc-plan 처리 절차 4 의 시험을 고치는 QA task 를 앞에 두는 규칙). TC-001 의 첫 작성은 TASK-0p 다.
- TC-001 을 `tested-by` 로 가진 TASK-5 는 done 이다. 이 PR 이 머지된 뒤 TASK-27 이 머지되기 전까지 epic root 에서 TC-001 이 red 인 것은 예정된 상태다.
- 남은 위험: TASK-1 PR #520 이 같은 시험 파일을 고쳤다면 base 충돌이 난다. 하네스 base 충돌 경로가 다룬다.
