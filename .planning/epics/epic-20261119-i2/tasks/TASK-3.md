<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-23
last-reviewed: 2026-11-23
status: done
epic-key: epic-20261119-i2
task-id: TASK-3
deps: []
kind: scaffold
owner_function: qa
risk: medium
test-fix-for: TASK-2
test-fix-base: feat/epic-20261119-i2-TASK-2
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
related:
  - .planning/epics/epic-20261119-i2/tasks/TASK-2.md
supersedes: null
superseded-by: null
evidence: verify-epic-20261119-i2-TASK-3-7bb84a2ce13f
---

# TASK-3: TASK-2 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-2 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-2 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-2 PR 가지 `feat/epic-20261119-i2-TASK-2` 에 머지한다.
- 머지되면 하네스가 TASK-2 을 in_progress 로 돌리고 고아 복구가 TASK-2 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` (TC-omikuji-draw-i2-007) — 공유 페이지 요소를 옛 Key 로 찾는다(ADR-0050 2.1 이 Key 를 ux.epic_20261119_i2 접두로 옮겼다). TC-020 도 같은 파일이다
  - `test/acceptance/omikuji-draw-i3/task1-server.test.ts` (TC-omikuji-draw-i3-008) — 공유 페이지 요소를 옛 Key 로 찾는다
  - `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` (TC-omikuji-draw-i3-001) — 결과·찾을 수 없음 화면 요소를 옛 Key 로 찾는다. TC-005 도 같은 파일이다
  - `test/acceptance/omikuji-draw-i3/task2-result.test.tsx` (TC-omikuji-draw-i3-003) — 결과 화면 요소를 옛 Key 로 찾고 흉 결과에서도 본편 길을 기대한다(ADR-0050 2.3 이 흉 결과의 본편 길을 뺐다)
  - `test/acceptance/omikuji-draw-i3/task3-events.test.tsx` (TC-omikuji-draw-i3-010) — 옛 Key 로 요소를 찾고 중흉 결과 픽스처에서 본편 길을 찾는다(161·235·333줄). 픽스처 단계를 길 단계로 바꿔야 한다
  - `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` (TC-omikuji-draw-i3-006) — 저장·공유 버튼과 저장 상태 문단을 옛 Key 로 찾는다. TC-007 도 같은 파일이다
  - `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts` (TC-omikuji-draw-i4-001) — 결과·찾을 수 없음 화면 요소를 옛 Key 로 찾는다. TC-002·003 도 같은 파일이다
  - `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx` (TC-omikuji-draw-i4-004) — 저장 버튼과 저장 상태 문단을 옛 Key 로 찾는다
  - `test/acceptance/omikuji-draw-i4/task2-verses.test.ts` (TC-omikuji-draw-i4-006) — 흉 공유 페이지의 풀이 요약을 옛 Key 로 찾는다
  - `test/acceptance/omikuji-draw-i4/task3-events.test.tsx` (TC-omikuji-draw-i4-008) — 옛 Key 로 요소를 찾고 중흉 결과 픽스처에서 본편 길을 찾는다(221·262줄). 픽스처 단계를 길 단계로 바꿔야 한다
  - `test/acceptance/omikuji-draw-i5/task1-events.test.tsx` (TC-omikuji-draw-i5-007) — 결과·공유 화면 요소를 옛 Key 로 찾는다. TC-008·009 도 같은 파일이다
  - `test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx` (TC-omikuji-draw-i5-003) — 저장 상태 문단을 옛 Key 로 찾는다
  - `test/acceptance/omikuji-draw-i2/support/constants.ts` (-) — Key 도우미가 옮긴 요소를 새 Key 로 내야 위 시험이 닫힌다
  - `test/acceptance/omikuji-draw-i3/support/constants.ts` (-) — Key 도우미가 옮긴 요소를 새 Key 로 내야 위 시험이 닫힌다
  - `test/acceptance/omikuji-draw-i4/support/constants.ts` (-) — Key 도우미가 옮긴 요소를 새 Key 로 내야 위 시험이 닫힌다
  - `test/acceptance/omikuji-draw-i5/support/constants.ts` (-) — Key 도우미가 옮긴 요소를 새 Key 로 내야 위 시험이 닫힌다
  - `test/acceptance/omikuji-draw-i3/env.test.ts` (-) — 지금은 통과하지만 도우미 값을 고정해 도우미를 고치면 함께 고쳐야 한다
  - `test/acceptance/omikuji-draw-i4/env.test.ts` (-) — 지금은 통과하지만 도우미 값을 고정해 도우미를 고치면 함께 고쳐야 한다
  - `test/acceptance/omikuji-draw-i5/env.test.ts` (-) — 지금은 통과하지만 도우미 값을 고정해 도우미를 고치면 함께 고쳐야 한다
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/epic-20261119-i2/impl/TASK-3.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-2 의 PR #828 가지 `feat/epic-20261119-i2-TASK-2` 끝(`git fetch origin feat/epic-20261119-i2-TASK-2` 뒤 `origin/feat/epic-20261119-i2-TASK-2`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-2 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-2. 워커가 적은 멈춘 이유: 구현은 끝났고 draft PR https://github.com/sean5940/crossfate/pull/828 을 열었다. 앞 증분 인수 시험 열두 파일이 옛 Key 와 중흉 결과의 본편 길을 기대해 실패하며 QA 소유 경로라 시험 수정이 필요하다.
- 이 PR 이 머지돼도 TASK-2 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.
