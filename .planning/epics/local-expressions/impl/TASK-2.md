<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: local-expressions
task-id: TASK-2
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 흔들어 뽑는 운세와 새 기능 다섯의 영어·일본어 표현 자료

## 판정 요약

- 만드는 것: 영어·일본어 표현 자료 네 파일, 자료 검사 함수, 언어별 뽑기 함수를 채웠다. 한국어 뽑기와 확률표는 바꾸지 않았다.
- 지금 판정할 것: 없다. 앞 워커를 멈춘 TC-local-expressions-006 은 한국어 결과 1,000건만 세는 새 시험에서 통과한다.
- 남은 위험: 출처 주소는 task 가 준 아홉 개를 옮겨 적었다. 주소를 열어 내용을 확인하지는 않았다.
- 남은 위험: 영어·일본어 글을 그 언어를 쓰는 사람이 읽어 보지 않았다. 시험은 금지 낱말만 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 전체 게이트 통과. V2 TC-005·006·007·008 통과. V3 출처 주소가 표의 아홉 개와 같음. V4 앞 에픽 epic-20261220 인수 시험 통과. V5 변경 파일이 2절 경로 안에 있음. task 의 `corepack pnpm test` 대신 `aic-gate-verify --only` 로 같은 파일을 돌렸다 | 돌리지 않음 | 앞 워커가 구현 전에 `types.test.ts` 14건 중 10건 실패를 확인했다. 이번에는 다시 되돌려 보지 않았다 | 테스트: `apps/web/content/expressions/__tests__/types.test.ts`, `apps/web/test-support/__tests__/adr-0074-exports.test.ts`<br>결과: 두 파일과 인수 시험 네 파일 모두 통과<br>게이트: 단위 시험·타입 검사·린트·빌드 통과 |

## N. Notes

- 앞 워커가 커밋하지 않고 남긴 자료를 새 worktree 에 글자 그대로 옮겼다. `git diff --no-index` 로 차이가 없음을 확인했다.
- 한국어 뽑기 이름은 기존 화면 낱말인 「오미쿠지」를 썼다.
- 없는 막대 번호나 시 번호를 받으면 빈 글 대신 `RangeError` 를 던진다.
- 시험이 망가뜨린 자료를 넣어 볼 수 있게 `check.ts` 에서 `packViolations` 를 내보냈다.
- `adr-0074-exports.test.ts` 에서 스텁을 확인하던 묶음을 지웠다. 함수 몸통이 채워져 그 단언은 더 맞지 않는다.
- 코드 리뷰 지적으로 일본어 문장 열여섯 곳과 영어 시 두 줄을 고쳤다. 토정비결 소개에는 음력 생년월일과 보는 해를 함께 쓴다고 적었다. 이 설명은 출처를 열어 확인한 것이 아니다.
- 영어 금지어 검사는 `pills`·`doctors` 같은 활용형을 잡지 않는다. 테스트 계획 표의 낱말 경계 규칙을 그대로 따랐다. 지금 자료에는 그런 낱말이 없다.
- V3 명령은 `types.ts` 주석에 있는 `https://` 조각도 함께 낸다. 이 task 전부터 있던 주석이고 출처 주소가 아니다.
