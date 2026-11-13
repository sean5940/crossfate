<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-06
last-reviewed: 2026-11-06
status: done
epic-key: e2-e3-54-23
task-id: TASK-12
deps: []
kind: scaffold
owner_function: qa
risk: high
test-fix-for: TASK-11
test-fix-base: feat/e2-e3-54-23-TASK-11
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-11.md
  - .planning/epics/e2-e3-54-23/context/TASK-2.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-11.md
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-12-a966d2dabff8
---

# TASK-12: TASK-11 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-11 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-11 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-11 PR 가지 `feat/e2-e3-54-23-TASK-11` 에 머지한다.
- 머지되면 하네스가 TASK-11 을 in_progress 로 돌리고 고아 복구가 TASK-11 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` (TC-fortune-calendar-025) — E2·E3 재정의로 유형 이름 앞말과 고른 문장이 바뀌어 __golden__ 의 closed 렌더 골든을 다시 뽑아야 한다
  - `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` (TC-fortune-calendar-050) — 같은 까닭으로 8개 언어 result·match 골든 16개를 다시 뽑아야 한다
  - `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts` (TC-fortune-calendar-051) — 위 fortune-calendar 골든과 견주는 시험이라 그 골든을 다시 뽑으면 통과한다(탐침 확인)
  - `test/acceptance/seo-geo-aeo/golden-private.test.ts` (TC-seo-geo-aeo-010) — 한국어 private-result·private-match 골든이 옛 유형 이름과 문장을 박고 있어 다시 뽑아야 한다
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/e2-e3-54-23/impl/TASK-12.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-11 의 PR #403 가지 `feat/e2-e3-54-23-TASK-11` 끝(`git fetch origin feat/e2-e3-54-23-TASK-11` 뒤 `origin/feat/e2-e3-54-23-TASK-11`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-11 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-11. 워커가 적은 멈춘 이유: 구현은 끝났고 앞 에픽 QA 소유 렌더 골든 4건만 E2·E3 재정의에 맞춰 다시 뽑으면 된다(PR https://github.com/sean5940/crossfate/pull/403)
- 이 PR 이 머지돼도 TASK-11 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.
