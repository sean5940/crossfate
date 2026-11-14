---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-26
created: 2026-11-15
status: done
---

# TASK-26 구현 문서: TC-001 이 「이 결과 지우기」 를 Key 03.delete_result 로 찾게 인수 시험을 고친다

## 판정 요약

- 테스트 계획 TC-epic-20261104-001(2026-11-14 S3 재실행 판, `context/TASK-26.md` 2절)대로 지우기 요소를 `DELETE_KEY`(`ux.epic_20261104.03.delete_result`)로 찾는다. 결과 화면에 아직 그 Key 가 없어 TC-001 은 assertion(`P1 만든 브라우저 delete_result 수: expected [] to have a length of 1 but got +0`)으로 red 다. TASK-27 이 Key 를 달면 green 이 되는 것이 예정된 흐름이다.
- task 2절은 지우기 글 상수를 「`support/copy.ts` 의 결과 문구 묶음 등」 에 두라고 했다. `RESULT_COPY` 안에 넣으면 env 시험 두 개가 함께 바뀐다. 하나는 문구 상수 개수 단언(68)이고 다른 하나는 모든 문구가 원문 사본 `context/TASK-0d.md` 에 백틱으로 들어 있는지 보는 대조다. 「이 결과 지우기」 는 그 사본에 백틱 꼴로 없어 대조가 red 가 된다. 그래서 `copy.ts` 에 `ALL_COPY` 밖의 단독 상수 `RESULT_DELETE_TEXT` 로 두었다. 원문 위치는 `context/TASK-26.md` 4절(화면 명세 3절 문구 표)이다.
- 같은 이유로 `env.test.ts` 의 문구 상수 단언은 그대로다. 바꾼 단언은 Key 수와 `DELETE_KEY` 값뿐이다.
- 「`03.delete_result` 가 `result_body` 밖」 단언은 그 Key 가 붙은 요소 가운데 본문 안에 든 것이 0개인지로 썼다. 다른 브라우저에서는 지우기 요소가 없을 수 있어 `found` 로 하나를 요구하면 원문에 없는 조건이 생긴다. 만든 브라우저에서 1개인 것은 순서 단언의 요소 수 단언이 맡는다.
- 구현 코드는 읽지 않았다(QA 역할 규칙). 그래서 Key 를 단 뒤 새 단언(next_actions 밖·뒤·글)이 통과하는지는 이 task 안에서 확인하지 못했다. TASK-27 의 검증이 확인한다.

## 1. 바꾼 파일

| 파일 | 바꾼 것 |
|---|---|
| `integration_test/acceptance/epic-20261104/support/keys.ts` | `EPIC_KEY_NAMES` 에 `03.delete_result` 를 더함(53, 화면 03 은 12). `DELETE_KEY` 를 `EPIC_KEYS["03.delete_result"]` 로. `allKeyValues()` 가 `DELETE_KEY` 를 다시 더하지 않음(78). 머리 주석 고침 |
| `integration_test/acceptance/epic-20261104/env.test.ts` | 화면별 `[6, 12, 7, 2, 11, 15]`, 53, 78. null 단언을 값 단언과 「목록에 한 번만」 단언으로 바꿈 |
| `integration_test/acceptance/epic-20261104/support/copy.ts` | `RESULT_DELETE_TEXT = "이 결과 지우기"` 단독 상수 |
| `integration_test/acceptance/epic-20261104/task5-result.test.ts` | TC-001 만: `deleteElements`·사전 import 를 걷고 `allByKey(document, DELETE_KEY)` 로 찾음. `result_body` 밖 단언, 만든 브라우저의 next_actions 밖·뒤·글 단언을 더함. P3 의 `guide_card`·`sticky_buy_bar` 0개 단언을 걷음. 머리 주석 고침 |

## 6. 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| V1 | `integration_test/acceptance/epic-20261104/task5-result.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result -t "TC-epic-20261104-001"` | 1 failed, 5 skipped. AssertionError `P1 만든 브라우저 delete_result 수: expected [] to have a length of 1 but got +0`(렌더 예외 아님) |
| V1·V3 | `integration_test/acceptance/epic-20261104/task5-result.test.ts`, `integration_test/acceptance/epic-20261104/env.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104 test/acceptance/epic-20261104 --reporter=json` 을 epic root(a2adf282)와 이 가지에서 | epic root 213/213 통과(실패 집합 공집합). 이 가지 212 통과 1 실패, 실패 집합은 TC-epic-20261104-001 하나. task5-result 의 다른 TC(002·004·006·008·013)는 두 판 모두 통과 |
| V2 | `integration_test/acceptance/epic-20261104/env.test.ts` | 위 실행에 포함 | env 시험 모두 통과(53·78·`DELETE_KEY` 값 단언) |
| V4 | - | `grep -nE "deleteElements|deleteReading"` task5-result, `grep -noE "TC-epic-20261104-[0-9]{3}"` env·keys | 둘 다 0줄 |
| V4 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `GATE_VERIFY_RESULT=green checks=5`(install·test(acceptance 제외)·typecheck·lint·build) |
