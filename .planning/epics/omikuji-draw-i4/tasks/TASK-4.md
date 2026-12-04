<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: done
epic-key: omikuji-draw-i4
task-id: TASK-4
deps: []
kind: scaffold
owner_function: qa
risk: medium
test-fix-for: TASK-2
test-fix-base: feat/omikuji-draw-i4-TASK-2
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/context/TASK-2.md
  - .planning/epics/omikuji-draw-i4/context/TASK-0a.md
related:
  - .planning/epics/omikuji-draw-i4/tasks/TASK-2.md
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-i4-TASK-4-a3275fa17b9f
---

# TASK-4: TASK-2 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-2 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-2 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-2 PR 가지 `feat/omikuji-draw-i4-TASK-2` 에 머지한다.
- 머지되면 하네스가 TASK-2 을 in_progress 로 돌리고 고아 복구가 TASK-2 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` (TC-omikuji-draw-i2-007) — 풀이 요약을 옛 Key ux.omikuji_draw_i2.03.reading_summary 로 찾아 sqlite·file 두 건 red 다. 이번 task 가 ADR-0044 2.6 대로 Key 를 i4 로 옮겼다. 184번 줄만 i4 Key 로 바꾸면 24건 모두 통과함을 탐침으로 확인했고 탐침은 원복했다.
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/omikuji-draw-i4/impl/TASK-4.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-2 의 PR #734 가지 `feat/omikuji-draw-i4-TASK-2` 끝(`git fetch origin feat/omikuji-draw-i4-TASK-2` 뒤 `origin/feat/omikuji-draw-i4-TASK-2`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-2 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-2. 워커가 적은 멈춘 이유: TEST_FIX path=test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts tc=TC-omikuji-draw-i2-007 why=풀이 요약을 옛 Key ux.omikuji_draw_i2.03.reading_summary 로 찾아 sqlite·file 두 건 red 다. 이번 task 가 ADR-0044 
- 이 PR 이 머지돼도 TASK-2 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.
