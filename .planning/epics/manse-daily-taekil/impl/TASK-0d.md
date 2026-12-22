<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: manse-daily-taekil
task-id: TASK-0d
input-docs:
  - .planning/epics/manse-daily-taekil/brief.md
  - .planning/epics/manse-daily-taekil/tasks/TASK-0d.md
  - .planning/epics/manse-daily-taekil/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 만세력·일진·택일 인수 시험과 기준 표본 고정 파일

## 판정 요약

- 만드는 것: 자동 TC 열하나를 쓴 시험 파일 다섯, 공용 도우미, 손으로 계산한 기준 표본 32개.
- 지금 판정할 것:
  1. S11 의 날짜는 1984-02-04 다. 절입 표의 입춘이 1984-02-05 00:19 라 60분 앞은 전날 23:19 다.
  2. TC-009 는 목적 넷마다 까닭 글이 하나 이상 있는지도 본다. 원문의 「목적 넷이 모두 있다」 를 빈 객체로는 채울 수 없게 읽었다.
  3. 리뷰에서 찾은 빈틈 셋을 테스트 계획보다 더 본다. 택일 `days` 의 일진·관계가 기준값과 같은지, 고른 날 수가 후보 수와 상한 중 작은 값인지, 오늘의 일진에 참고용 문장이 있는지다. 후보 규칙은 `TAEKIL_RULES` 와 TASK-1 의 표를 따랐다.
- 남은 위험:
  - 시험 파일의 타입을 검사하지 못했다. 이 세션의 권한이 `tsc` 실행을 막았고 저장소의 `typecheck` 는 인수 시험 경로를 보지 않는다. vitest 는 타입을 지우고 돌린다.
  - 시험이 green 이 되는 모습은 보지 못했다. 스텁 위에서는 TC 마다 첫 단언에서 멈춘다. 뒤쪽 단언은 구현이 들어온 뒤 처음 돈다.
  - TC-002 와 TC-001 은 기존 기둥 계산이 바뀌면 함께 빨갛게 된다. 이때 표본의 `expected` 를 고쳐 맞추지 않고 사람이 규칙을 정한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static·unit `aic-gate-verify run`<br>V2 충족 · integration `aic-tc-preview`. TC 열하나 모두 단언 실패로 red, green 0<br>V3 충족 · static 001~011 이 하나씩, 012 없음<br>V4 충족 · integration `helpers.ts` 의 `assertSamplesFixture` 가 시험 머리에서 통과<br>V5 충족 · static 두 검색 모두 0줄<br>V6 충족 · static 시험 폴더와 이 문서만 바뀜 | rebuild 함. 기존 심볼을 바꾸지 않아 영향 질의는 하지 않았다 | 해당 없음. 시험 전체가 스텁 위에서 red 다 | 테스트: `lunar.test.ts` ← 006, `manse.test.ts` ← 001·002·003·010, `iljin.test.ts` ← 004·005, `taekil.test.ts` ← 007·008·011, `texts.test.ts` ← 009<br>테스트 이름: 테스트 계획의 TC 제목 그대로<br>케이스 판단: 표본의 일주가 그날 천문연 일진과 같은지 머리에서 함께 본다. 옮겨 적다 틀리는 것을 막는 자리다<br>주석 문체: 직역·의인화 0건 |

## N. Notes

- `expected` 는 천문연 일진·세차와 절입 표 시각, 오호둔·오서둔으로 손 계산했다. 표본마다 `note` 에 쓴 자료 줄을 적었다.
- 손 계산을 마친 뒤 기존 `computePillars` 와 한 번 대조했다. 32개가 모두 같았고 고친 값은 없다. 대조 시험은 커밋하지 않았다.
- 천문연 월건은 음력 달 기준이라 절기로 정한 월주와 다른 표본이 있다. 다른 까닭을 그 표본의 `note` 에 적었다.
- 독립 십신은 기존 `tenGod` 와 100조합 모두 같다.
