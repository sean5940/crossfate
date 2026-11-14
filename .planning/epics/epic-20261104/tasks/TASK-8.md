<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-13
last-reviewed: 2026-11-13
status: done
epic-key: epic-20261104
task-id: TASK-8
deps: []
kind: scaffold
owner_function: qa
risk: high
test-fix-for: TASK-1
test-fix-base: feat/epic-20261104-TASK-1
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-1.md
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-8-c6beb6c1697f
---

# TASK-8: TASK-1 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-1 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-1 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-1 PR 가지 `feat/epic-20261104-TASK-1` 에 머지한다.
- 머지되면 하네스가 TASK-1 을 in_progress 로 돌리고 고아 복구가 TASK-1 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` (TC-result-expectation-gap-008) — 골든 HTML 이 띠 왼쪽 줄·접힘 안 띠 칸·동의 칸 상자 클래스와 영수증 옛 청약철회·제공 방법 문구를 담아 이번에 의도해 바꾼 화면과 다르다
  - `test/acceptance/seo-geo-aeo/golden-private.test.ts` (TC-seo-geo-aeo-010) — 비공개 결과·궁합 골든 HTML 이 옛 띠 클래스와 접힘 안·동의 칸 클래스를 담는다(클래스만 바꾼 탐침에서 통과 확인)
  - `test/acceptance/open-to-unlock/contract-screen.test.tsx` (TC-open-to-unlock-052) — 영수증 제공 방법 칸을 옛 합니다체 UXDR-0003 문장과 글자로 견주는데 이번 task 가 해요체 RECEIPT_DELIVERY_METHOD_KO 로 바꿨다
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/epic-20261104/impl/TASK-8.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-1 의 PR #477 가지 `feat/epic-20261104-TASK-1` 끝(`git fetch origin feat/epic-20261104-TASK-1` 뒤 `origin/feat/epic-20261104-TASK-1`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-1 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-1. 워커가 적은 멈춘 이유: 구현과 이 task 인수 시험은 끝났고 앞 에픽 QA 소유 시험 셋이 바뀐 동작의 옛 기대값이라 시험 수정이 필요하다
- 이 PR 이 머지돼도 TASK-1 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.
