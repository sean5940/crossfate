<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: done
epic-key: epic-20261116
task-id: TASK-4
deps: []
kind: scaffold
owner_function: qa
risk: high
test-fix-for: TASK-3
test-fix-base: feat/epic-20261116-TASK-3
input-docs:
  - .planning/epics/epic-20261116/brief.md
  - .planning/epics/epic-20261116/context/TASK-3.md
  - .planning/epics/epic-20261116/context/TASK-0a.md
related:
  - .planning/epics/epic-20261116/tasks/TASK-3.md
supersedes: null
superseded-by: null
evidence: verify-epic-20261116-TASK-4-b3975fa0d6b3
---

# TASK-4: TASK-3 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-3 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-3 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-3 PR 가지 `feat/epic-20261116-TASK-3` 에 머지한다.
- 머지되면 하네스가 TASK-3 을 in_progress 로 돌리고 고아 복구가 TASK-3 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` (TC-fortune-calendar-025) — 결과 화면에 세부형 묶음 div 와 영어 세부형 문장이 더해져 `__golden__/*.closed.html` 스냅숏을 다시 뽑아야 한다
  - `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` (TC-fortune-calendar-050) — 영어 결과 렌더의 문장과 묶음이 바뀌어 `__golden__/en.result.html` 스냅숏을 다시 뽑아야 한다
  - `test/acceptance/seo-geo-aeo/golden-private.test.ts` (TC-seo-geo-aeo-010) — 한국어 개인 결과 HTML 의 성격·재물 문장과 묶음이 바뀌어 `private-result.ko.html` 스냅숏을 다시 뽑아야 한다
  - `test/acceptance/result-expectation-gap/selection-golden.test.ts` (TC-result-expectation-gap-026) — 영어 읽기의 대유형 판정 자리 문장 35개가 세부형 문장으로 바뀌어 골든 기대값이 옛 공용 문장이다
  - `integration_test/acceptance/result-expectation-gap/reaction-api.test.ts` (TC-result-expectation-gap-013) — 세부형 문장 항목 키가 `subtype32:<세부형 코드>:<자리>` 꼴이라 옛 판정 목록과 짝지어 견주는 단언이 36개에서 어긋난다
  - `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` (TC-fortune-calendar-051) — 영어 결과 렌더의 세부형 문장 변경으로 한국어가 아닌 렌더의 어긋난 점이 2개 나온다. 원인 단언을 지금 확인하지 못했고 구현이 아니라 시험 기대값 쪽인지 QA 가 가려 주세요
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/epic-20261116/impl/TASK-4.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-3 의 PR #730 가지 `feat/epic-20261116-TASK-3` 끝(`git fetch origin feat/epic-20261116-TASK-3` 뒤 `origin/feat/epic-20261116-TASK-3`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-3 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-3. 워커가 적은 멈춘 이유: 렌더 스냅숏 소유 목록을 확인하지 못했고 본문 단언 셋은 QA 소유 시험이라 엔지니어가 고칠 수 없다. PR 은 draft 로 열었다: https://github.com/sean5940/crossfate/pull/730
- 이 PR 이 머지돼도 TASK-3 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.
