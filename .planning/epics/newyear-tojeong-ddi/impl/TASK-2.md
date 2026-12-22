<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-tojeong-ddi
task-id: TASK-2
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/tasks/TASK-2.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 신년 글 조회 함수와 고정 글, 상괘 1~4 의 토정비결 글

## 판정 요약

- 만드는 것: 조회 함수 셋, 2027 띠 글 12, 삼재 단계 글 4, 갈림 글, 기준 글 2, 참고용 문장, 상괘 1~4 의 72괘 글(936 조각).
- 지금 판정할 것: 없다.
- 남은 위험: 글의 질은 기계가 보지 못한다. 시험은 분량·낱말·겹침·말투만 본다. 사람이 몇 괘를 골라 읽어야 한다.
- 정해지지 않은 것: 달 글의 「N월」 이 음력인지 양력인지 화면과 문서에 정한 곳이 없다. 달 글의 계절감은 대체로 양력에 가깝다. 음력으로 읽으면 한 달쯤 어긋나 보이는 장면이 있다. 화면을 만드는 task 가 기준을 정해야 한다. 명절 이름과 날짜는 쓰지 않았다.

### 글을 짓는 틀(TASK-3 도 이 틀로 잇는다)

- 괘 번호의 상·중·하 자리에 뜻을 두지 않는다.
- 괘마다 생활 주제 하나를 잡고 괘 위에 주석 한 줄로 적는다. 주제는 72괘가 서로 다르다.
- 총평은 한 해를 한 문장으로 연 뒤 이른 봄·봄·여름·가을·겨울을 차례로 말하고 한 문장으로 맺는다.
- 달 글은 네 문장이다. 장면, 일어나는 일, 작은 권유, 그 뒤의 장면 순서다.
- 달 이름은 첫 문장에 넣되 자리를 바꿔 같은 머리말이 되풀이되지 않게 한다.
- 모든 문장은 해요체로 끝낸다. 쉼표를 쓰지 않는다.
- 같은 문장을 두 글에 쓰지 않는다. 상괘 파일 사이에서도 같다.
- 달 글은 공백을 빼고 85자를 겨냥한다. 80자를 겨냥하면 한두 자 모자란 글이 많이 나온다.
- 금지 낱말은 부분 문자열로 걸린다. 「물건을 사고」·「회사고」·「반죽을」 도 걸리니 다른 말로 쓴다.

### 올해 운세 글과의 겹침 확인

- 방법: TC-008 (4)와 같다. `listYearFortuneTexts('ko')` 11개와 `listNewyearTexts()` 전부를 견줬다. 문장으로 잘라 같은 문장을 찾고 연속 20자 구간도 찾았다.
- 결과: 같은 문장 0건, 같은 20자 구간 0건이다.
- 임시 시험으로 돌리고 지웠다. narrate 의 시험이 `apps/web` 을 import 하면 의존 방향이 거꾸로 되기 때문이다. 이 뒤로는 TC-008 이 지킨다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 · V2 는 PR 본문의 확인 기록에 적는다<br>V3 충족 · unit packages/narrate/src/newyear/__tests__/fixed-texts.test.ts<br>V4 충족 · 명령 결과 0줄<br>V5 충족 · 상괘 5~8 파일과 `packages/engines/` 에 바꾼 파일 0개 | 공개 이름과 타입을 바꾸지 않았다. 스텁의 본문과 글만 채웠다 | 구현 전 실행에서 15개 가운데 8개가 실패했다(그때 시험은 14개였다). 구현 뒤 모두 통과했다 | 테스트: `packages/narrate/src/newyear/__tests__/fixed-texts.test.ts` 신규 16개(상괘 1~4 의 괘 빠짐 시험은 리뷰 뒤에 더했다)<br>케이스 판단: 인수 시험이 보지 않는 해요체, 연결어미 쉼표, 같은 문장 되풀이를 더 본다. 상괘 1~4 의 괘 빠짐도 본다<br>주석 문체: 점검했다 |

## N. Notes

- `readings.ts` 머리 주석에 상괘 5~8 이 비어 있다는 말이 있다. TASK-3 이 글을 채울 때 함께 지운다.
- `fixed-texts.test.ts` 는 `TOJEONG_READINGS` 에 든 글을 모두 본다. TASK-3 이 상괘 5~8 을 채우면 분량·낱말·말투 시험은 그 글까지 본다.
- 빠진 괘는 상괘 1~4 만 찾는다. TASK-3 이 그 시험의 상괘 목록을 1~8 로 넓힌다.
