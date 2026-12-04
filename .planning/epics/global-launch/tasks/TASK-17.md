<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: done
epic-key: global-launch
task-id: TASK-17
deps: []
kind: scaffold
owner_function: qa
risk: medium
test-fix-for: TASK-12
test-fix-base: feat/global-launch-TASK-12
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-12.md
related:
  - .planning/epics/global-launch/tasks/TASK-12.md
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-17-ae12fb0e1436
---

# TASK-17: TASK-12 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-12 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-12 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-12 PR 가지 `feat/global-launch-TASK-12` 에 머지한다.
- 머지되면 하네스가 TASK-12 을 in_progress 로 돌리고 고아 복구가 TASK-12 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `test/acceptance/epic-20261102/__golden__/legal-pages.en.json` (TC-epic-20261102-018) — en 환불 정책 본문 골든이 이 task 가 화면 명세 UX-global-launch-05 3절대로 바꾼 옛 refundSameCurrency 문장을 담고 있다
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/global-launch/impl/TASK-17.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-12 의 PR #407 가지 `feat/global-launch-TASK-12` 끝(`git fetch origin feat/global-launch-TASK-12` 뒤 `origin/feat/global-launch-TASK-12`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-12 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-12. 워커가 적은 멈춘 이유: 구현은 끝났고 앞 에픽 QA 골든의 옛 환불 문장만 새 문장으로 고치면 된다
- 이 PR 이 머지돼도 TASK-12 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.

### blocked 사유 (2026-11-06)

멈춘 이유: 검증 행이 있는 앞선 task 의 TC 가 이 PR 에서 red 다(래칫) (`regression`)
재개 조건: 깨뜨린 TC 를 green 으로 돌린 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #416 · head 383961f · tests: {"assigned": [], "counts": {"TC-global-launch-001": {"run": 1, "skipped": 0}, "TC-global-launch-002": {"run": 1, "skipped": 0}, "TC-global-launch-003": {"run": 1, "skipped": 0}, "TC-global-launch-004": {"run": 1, "skipped": 0}, "TC-global-launch-005": {"run": 1, "skipped": 0}, "TC-global-launch-006": {"run": 1, "skipped": 0}, "TC-global-launch-007": {"run": 6, "skipped": 0}, "TC-global-launch-009"… · 검증: sdlc_task_verify (2026-11-06)
