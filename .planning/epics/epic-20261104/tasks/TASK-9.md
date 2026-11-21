<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-13
last-reviewed: 2026-11-13
status: done
epic-key: epic-20261104
task-id: TASK-9
deps: []
kind: scaffold
owner_function: qa
risk: medium
test-fix-for: TASK-3
test-fix-base: feat/epic-20261104-TASK-3-r2
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-3.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-3.md
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-9-d57d7710f44b
---

# TASK-9: TASK-3 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-3 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-3 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-3 PR 가지 `feat/epic-20261104-TASK-3-r2` 에 머지한다.
- 머지되면 하네스가 TASK-3 을 in_progress 로 돌리고 고아 복구가 TASK-3 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` (TC-seo-geo-aeo-010) — 결과 화면 유형 그림 주소가 ADR-0029 2.10 대로 stone-bee.webp?v=1f5307ed7f 에서 stone-bee.svg?v=bd99a8e23e 로 바뀌어 골든을 다시 뽑아야 함
  - `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` (TC-fortune-calendar-025) — 같은 그림 주소 변경으로 골든 href·src 두 곳이 낡음
  - `test/acceptance/fortune-calendar/__golden__` (TC-fortune-calendar-050) — ar·en·id·ja·th·vi·zh-hans·zh-hant 결과 골든 여덟 개의 그림 주소가 낡음
  - `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` (TC-fortune-calendar-051) — 같은 fortune-calendar 골든과 비교하므로 골든을 다시 뽑으면 통과함(탐침 확인)
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/epic-20261104/impl/TASK-9.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-3 의 PR #484 가지 `feat/epic-20261104-TASK-3-r2` 끝(`git fetch origin feat/epic-20261104-TASK-3-r2` 뒤 `origin/feat/epic-20261104-TASK-3-r2`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-3 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-3. 워커가 적은 멈춘 이유: 멈춘 이유: 구현은 끝났고 앞 에픽 골든 HTML 열 개(QA 소유)의 그림 주소만 새로 뽑으면 되는 정지다
- 이 PR 이 머지돼도 TASK-3 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.
