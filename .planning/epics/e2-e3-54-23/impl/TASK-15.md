<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-08
last-reviewed: 2026-11-08
status: draft
epic-key: e2-e3-54-23
task-id: TASK-15
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-15.md
  - .planning/epics/e2-e3-54-23/context/TASK-15.md
  - .planning/epics/e2-e3-54-23/context/TASK-14.md
  - .planning/epics/e2-e3-54-23/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-15 새 판 TC 일곱을 고쳐 쓰고 골든 year-calendar 를 새 칸으로 다시 뽑는다

## 판정 요약

**CR/blocked 판정: 해당 없음. 이 task 는 진행할 수 있다.**

- 만드는 것: 테스트 계획 새 판(context/TASK-15.md)대로 TC-001·009·012·015·020·021·033 을 고쳐 쓰고 골든 `year-calendar.{ko,en}.json` 을 `YearCalendarSnapshot` 칸으로 다시 뽑는다.
  - 1절 「화면 유형 이름」 머리 단언은 `support/headers.ts` 의 `assertShownTypeNameHead()` 하나로 두고 001·020·021·033 몸체 첫머리에서만 부른다.
  - 1절 「운세 달력 묶음」 의 `pair` 는 `support/year-calendar.ts` 의 `fortunePairOf(label, input)` 가 만든다(`a` 그 입력, `b` 짝. 짝은 P3 이면 P1 아니면 P3). 옛 `calendarOf` 는 쓰는 곳이 없어져 지웠다.
- 지금 판정할 것: 없다. task·테스트 계획과 다르게 가는 결정이 없다.
- 확인한 것: 기준 커밋 `7734b7f6` 에 `computeWeeklyBasis`·`weeklyLine`·`kstWeekKey` 가 있다(N절 남은 위험은 일어나지 않았다). 옛 덤프 `legacy-results.json` 의 `before.typeName` 은 `typeNameFor(key, splits, 'ko').name`(앞말 포함, 화면에 보인 글)이라 다시 뽑아도 바이트가 같았다.
- 남은 위험: 골든 `weeklyLine` 은 기준 커밋 주간 문장 함수에 로캘 인자가 없어 en 골든에도 한국어 문장이 든다. 계획 원문이 「칸 이름은 `YearCalendarSnapshot` 과 같다」 만 정하고 로캘별 문장을 요구하지 않아 그대로 두었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- `FortunePair` 를 만드는 기존 함수는 `person-source.ts` 의 비공개 `toPerson`(머리 `server-only`)뿐이다. 시험과 뽑기 코드는 그 식(생년월일 + `computeSaju(...).raw.dayStem` 의 일간 순번)을 옮겨 쓴다. 일간은 기준 시각과 상관없어 R0 를 넘긴다.
- 골든 줄에 `pair_with`(짝 라벨)를 더했다. TC-012 가 골든의 짝이 1절 규칙과 같은지 먼저 단언한다.
- 무인 워커 절차의 impl-plan·impl-worker subagent 위임은 하지 않고 메인 세션이 직접 썼다. 바꾼 파일이 모두 시험·골든이고 이미 읽은 맥락이 커서 넘기는 비용이 더 컸다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `integration_test/acceptance/e2-e3-54-23/support/headers.ts` | 수정 | `assertShownTypeNameHead` 추가 |
| `integration_test/acceptance/e2-e3-54-23/support/year-calendar.ts` | 고쳐 씀 | `personOf`·`partnerLabelOf`·`fortunePairOf`. 옛 `calendarOf` 삭제 |
| `integration_test/acceptance/e2-e3-54-23/task2-type-stability.test.ts` | 수정 | TC-001 |
| `integration_test/acceptance/e2-e3-54-23/task2-deploy-precondition.test.ts` | 수정 | TC-033 |
| `integration_test/acceptance/e2-e3-54-23/task3-current-phase-words.test.ts` | 수정 | TC-015 |
| `integration_test/acceptance/e2-e3-54-23/task4-reference-time.test.ts` | 수정 | TC-009 |
| `integration_test/acceptance/e2-e3-54-23/task5-result-view.test.ts` | 수정 | TC-020·021 |
| `test/acceptance/e2-e3-54-23/task4-golden.test.tsx` | 수정 | TC-012 |
| `test/acceptance/e2-e3-54-23/__golden__/extract/extract-year-and-legacy.ts` | 수정 | 새 칸으로 뽑기 |
| `test/acceptance/e2-e3-54-23/__golden__/year-calendar.{ko,en}.json` | 다시 뽑음 | 새 칸 |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | TC 일곱 고쳐 쓰기와 골든 다시 뽑기 | 위 전부, 이 문서 | V1~V5 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration·golden | 이 에픽 인수 시험 JSON 리포트 | 일곱 TC 가 모두 AssertionError 로 실패 |
| V2 | 1 | integration | base·PR 전체 인수 시험 리포트를 이름으로 견줌 | 일곱 밖 결과가 같다 |
| V3 | 1 | golden | 기준 worktree 에서 뽑기 두 번, sha256 | 두 번 같은 해시 |
| V4 | 1 | static | 게이트 래퍼, 도움 함수 검색 | 호출이 네 TC 몸체 첫머리뿐 |
| V5 | 1 | static | `git diff --name-only origin/epic/e2-e3-54-23...HEAD` | 허용 경로뿐 |

## 5. 리스크·트레이드오프

- 머리 단언을 몸체 첫머리에 둔 까닭: 파일 머리에 두면 같은 파일 002·034·014·016·024 가 TASK-16 몫 앞말 값에 묶여 함께 red 가 된다(`plan-qa-07`).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1~V5 충족(아래) | 해당 없음(시험만 바꿈) | 스텁 위 red 가 곧 확인 | `TC-e2-e3-54-23-001 세 기준 시각에서 입력마다 유형 이름과 유형 키가 같다`, `TC-e2-e3-54-23-009 실행 시각을 바꿔도 같은 기준 시각 인자면 올해 운세 문장과 운세 달력이 같다`, `TC-e2-e3-54-23-012 같은 기준 시각이면 올해 운세 문장과 운세 달력이 바꾸기 전과 같고 해를 바꾸면 그해 값이 된다`, `TC-e2-e3-54-23-015 E2·E3 특징 문장과 시기 문장과 시기 유형 이름에 현재 국면 낱말이 0번이다`, `TC-e2-e3-54-23-020 바꾸기 전에 만든 결과를 열면 새 정의의 유형 이름과 유형 키와 시기 문장이 보인다`, `TC-e2-e3-54-23-021 결과 페이지는 화면 유형과 같은 유형 키로 결과 보기 추적을 하나 둔다`, `TC-e2-e3-54-23-033 604명 표본을 세 기준 시각으로 돌리면 유형이 바뀐 사람이 0명이다` |

- V1: 일곱 TC 테스트 각 1개, 모두 `AssertionError`. 001·020·021·033 은 머리 단언 `ko 갈림 5 의 앞말이 빈 글이 아닌 글: expected false to be true`, 015 는 `ko 앞말 수: expected 0 to be greater than 0`, 009 는 `시험 시계에 따라 달라졌거나 기대와 다른 칸: expected [ …(24) ] to deeply equal []`, 012 는 `골든과 다른 올해 운세 문장(yearText): expected [ 'ko P1', … ] to deeply equal []`.
- V2: 전체 918건. base 실패 15, PR 실패 20. 차이는 001·009·012·015·033 다섯뿐이다. 020·021 은 base 부터 실패(TASK-17 전). 나머지 13건(014·016·017·018·019·022·023·024·025·026·028·029, `TC-epic-20261102-040 ko`)은 두 판에서 같이 실패하고 그 밖은 모두 통과.
- V3: 기준 커밋 `7734b7f6a19685e34d3bdad4f0d56bcdd0e89255` worktree 에서 두 번 뽑음. 두 번 모두 `year-calendar.ko.json a3de7ee933bac2adc0bb427f7b2f50bb1ceb0a6acc19d51bce2fa0e07b361d0d`, `year-calendar.en.json 212c8953d91eac6afca1b360a6d48a77f8669d20a8e964986253c943ff5d167b`, `legacy-results.json e5c0e2b4e12d50baa9495d8b86b01bfa9282290f50f58afc3ccad845d620e602`. 옮긴 파일은 `git diff --no-index` 로 바이트 동일 확인. 옛 `sentence` 와 새 `yearText` 는 ko·en P1~P6 열두 줄 모두 같다(같은 식 `thisYearLine(computeAll(input, R0), locale)`). `week` 는 모두 `2026-08-31`.
- V4: `gate_verify.sh --base origin/epic/e2-e3-54-23` 결과 `GATE_VERIFY_RESULT=green checks=5`. `assertShownTypeNameHead` 호출은 task2-type-stability:100(001), task2-deploy-precondition:31(033), task5-result-view:108(020)·157(021) 넷과 import 줄, 정의(headers.ts:49)뿐.

## N. Notes

- 기준 worktree 는 TASK-0b 가 남긴 `.worktrees/wt-e2-e3-54-23-TASK-0b-golden-base` 를 다시 썼다. 그 안의 뽑기 사본을 이 판으로 바꿔 두었다.
