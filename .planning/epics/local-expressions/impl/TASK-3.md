<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: local-expressions
task-id: TASK-3
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 TC-006 의 등급 빈도를 한국어 결과 1,000건으로 센다

## 판정 요약

- 만드는 것: `expressions-draw.test.ts` 가 등급 빈도를 한국어 결과에서만 센다. 빈도 합이 1,000 인지 보는 양성 대조를 더한다.
- 지금 판정할 것: 없음. 테스트 계획 TC-006 재승인 판과 같다.
- 남은 위험: 스텁은 「나온 등급 수」 단언에서 멈춘다. 그래서 새 빈도 합 단언과 카이제곱 단언은 이 가지에서 실행되지 않았다. 뽑기 구현이 들어온 뒤에 처음 돈다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration: `aic-gate-verify run --only` 에서 1건이 `AssertionError: 나온 등급 수: expected 1 to be greater than or equal to 2` 로 실패. `aic-tc-preview` 는 `assertion_red`, `TC_PREVIEW=green`<br>V2 충족 · static: `LOCALES.length` 0건. `toBe(1_000)` 이 카이제곱 단언보다 앞에 하나. `counts.set` 은 `locale === "ko"` 일 때만 부른다<br>V3 충족 · static: diff 의 지운 줄은 `counts.set` 줄과 `drawn` 줄 둘뿐<br>V4 충족 · static·unit: `GATE_VERIFY_RESULT=green checks=4`. task 모드라 전체 시험과 빌드는 묶음 머지 CI 가 돈다<br>V5 충족 · static: 바뀐 파일은 시험 파일과 이 문서 둘 | 시험 파일만 고쳐 호출 관계 변화 없음 | 구현이 스텁이라 되돌릴 구현이 없다. 스텁 위 실패가 red 확인이다 | 테스트와 잡는 결함: `test/acceptance/local-expressions/expressions-draw.test.ts` 언어에 따라 뽑기 결과가 달라지거나 등급 빈도가 확률표를 벗어남<br>테스트 이름: TC-local-expressions-006(그대로 둠)<br>케이스 판단: 새 시험은 없다. 빈도 합 대조가 세 언어를 다시 모아 세는 실수를 잡는다<br>주석 문체: 한국어 결과만 세는 이유 한 줄 |

## N. Notes

- 기대값이 5 미만인 등급 출력은 그대로 뒀다. 기대값을 `drawn` 에서 구하므로 1,000건 기준으로 다시 센다.
- V2 는 고친 `it` 몸체 전문을 PR 본문에 실으라고 한다. 전문을 실은 `gh pr create` 를 권한 설정이 거부했다. PR 본문에는 고친 줄만 싣는다. 전문은 `test/acceptance/local-expressions/expressions-draw.test.ts` 30~68행이다.
- 1,000건 통계량 11.44 는 `context/TASK-3.md` 1절에 적힌 값이다. 이 task 에서 다시 재지 않았다.
