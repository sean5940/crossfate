<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-14
last-reviewed: 2026-11-14
status: dropped
epic-key: epic-20261104
task-id: TASK-19
deps: []
kind: scaffold
owner_function: qa
risk: high
test-fix-for: TASK-1
test-fix-base: feat/epic-20261104-TASK-1-r2
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-1.md
supersedes: null
superseded-by: null
---

# TASK-19: TASK-1 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-1 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-1 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-1 PR 가지 `feat/epic-20261104-TASK-1-r2` 에 머지한다.
- 머지되면 하네스가 TASK-1 을 in_progress 로 돌리고 고아 복구가 TASK-1 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `integration_test/acceptance/epic-20261104/task6-loading.test.ts` — 워커가 needs_test_fix 로 밝힌 QA 소유 시험이 이 PR 에서 red 다(래칫 red TC-epic-20261104-043, TC-epic-20261104-046)
  - `test/acceptance/epic-20261104/task6-events.test.tsx` — 워커가 needs_test_fix 로 밝힌 QA 소유 시험이 이 PR 에서 red 다(래칫 red TC-epic-20261104-043, TC-epic-20261104-046)
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/epic-20261104/impl/TASK-19.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-1 의 PR #509 가지 `feat/epic-20261104-TASK-1-r2` 끝(`git fetch origin feat/epic-20261104-TASK-1-r2` 뒤 `origin/feat/epic-20261104-TASK-1-r2`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-1 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-1. 워커가 적은 멈춘 이유: 검증이 래칫 red 를 needs_test_fix 로 다시 읽었다(worker_declared)
- 이 PR 이 머지돼도 TASK-1 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.

### blocked 사유 (2026-11-14)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-043·046 시험은 계획과 일치하고 같은 head 에서 세 방식 모두 green 이며, red 는 TASK-1 검증이 다른 검증 둘과 겹쳐 돈 때만 나왔다. 고칠 시험 줄이 없어 단독 재검증이나 계획 판단이 필요하다 · 세션 041cbc78-048c-45e2-8504-e85275859929 · 기록: ultra_run_one (2026-11-14)

### 수리 세션 닫음 (2026-11-14)

무슨 일: 이 task 가 고칠 시험 줄이 없다. TASK-1 PR #509 head 468a631 에서 TC-043·046 을 단독으로 돌리면 12건 모두 green 이다(수리 세션 확인). red 는 TASK-1·2·3 검증이 16:47~16:55 에 겹쳐 돈 때만 나왔다
한 일: 하네스가 red TC 를 한 번 다시 돌려 두 번 다 red 일 때만 막게 고쳤다(ai-config 235c50a6). 이 task 는 dropped 로 닫고 TASK-1 은 model-task-unblock 으로 다시 검증한다
근거: 수리 보고 ~/.local/state/sdlc/crossfate/repairs/epic-20261104-20261114172630.md
