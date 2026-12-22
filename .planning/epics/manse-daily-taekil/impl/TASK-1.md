<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: manse-daily-taekil
task-id: TASK-1
input-docs:
  - .planning/epics/manse-daily-taekil/brief.md
  - .planning/epics/manse-daily-taekil/tasks/TASK-1.md
  - .planning/epics/manse-daily-taekil/context/TASK-1.md
  - .planning/epics/manse-daily-taekil/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 만세력·오늘의 일진·택일 계산과 글 표 구현

## 판정 요약

- 만드는 것: `date-tools` 스텁의 몸통(음력 변환·만세력 표·일진·택일)과 글 129개.
- 지금 판정할 것(task V·brief·ADR 과 다르게 간 결정은 없다. 아래 둘은 문서가 비워 둔 자리나 갈리는 값을 알리는 줄이다):
  1. `branchTenGod` 는 지지의 본기 천간으로 낸다. 기존 `computeSajuBirth` 의 `stages[].tenGod` 는 지지 음양으로 본다. 두 값은 자·사·오·해에서 갈린다. 한 화면에 둘을 함께 그리면 십신 이름이 서로 다르게 보인다.
  2. 택일 달 `1900-01` 은 `out_of_range` 다. 음력 변환이 1900-01-31 부터라 그 앞 서른 날의 음력을 채울 수 없다. 출생일로는 1900-01-01 부터 받는다.
- 남은 위험:
  - 야자시의 시주를 엔진은 그날 일간으로 세운다. 다음 날 일간으로 세우는 만세력과 시주가 다르다. 보정 규칙은 이 task 범위 밖이라 규칙 글에 그 차이만 밝혔다.
  - 갑 일간의 2027년 2월 이사처럼 고른 날의 십신이 모두 같으면 까닭 글도 같은 문장이 되풀이된다. 화면을 만드는 에픽이 어떻게 보일지 정한다.
  - 하루 글 100칸의 말맛은 시험이 보지 못한다. 화면을 만드는 에픽이 다시 읽는다.
  - 규칙 글의 십신 표는 `TAEKIL_RULES` 와 손으로 맞춘다. 어긋나면 `texts.test.ts` 가 깨진다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 글 표 | V3 충족 · unit `packages/engines/src/manse-texts/__tests__/texts.test.ts` | rebuild 함. 스텁 몸통만 채워 영향 질의는 하지 않았다 | 스텁 상태에서 red → 글을 채워 green | 테스트: `texts.test.ts` ← V3(100칸 십신 이름)<br>테스트 이름: 제목 대조, 고친 것 없음<br>케이스 판단: 옆 칸에 넣은 글, 겹친 글, 규칙 글과 고르는 표의 어긋남을 더했다<br>주석 문체: 직역·의인화 0건 |
| 2 계산 | V1 충족 · static·unit `aic-gate-verify run`<br>V2 충족 · integration `aic-tc-preview` 11건 green, skip 0<br>V3 충족 · unit 아래 시험 다섯<br>V4 충족 · static `git grep` 결과가 시험 밖 0줄<br>V5 충족 · static 바뀐 경로가 task 2절 범위 안 | rebuild 함. 기존 심볼을 바꾸지 않아 영향 질의는 하지 않았다 | 스텁 상태에서 새 시험 36건 red → 구현 뒤 green. 택일의 손 없는 날 정렬을 빼면 2건 red → 되돌림 | 테스트: `solar-to-lunar.test.ts`·`table.test.ts`·`new-paths.test.ts`·`daily.test.ts`·`pick.test.ts` ← V3<br>테스트 이름: 제목 대조, 고친 것 없음<br>케이스 판단: 없는 날짜·범위 밖·윤년 2월·시각과 성별 없음·담아 둔 음력 객체를 고친 경우를 더했다<br>주석 문체: 직역·의인화 0건 |

## N. Notes

- 날짜 검사는 `manse/types.ts` 의 `readDate` 하나가 맡는다. 만세력·일진·택일·음력 변환이 함께 쓴다. `date-tools.ts` 는 이 함수를 내보내지 않는다.
- 기존 계산은 없는 날짜를 받아도 던지지 않고 다른 날의 값을 낸다. 그래서 계산을 부르기 전에 거른다.
