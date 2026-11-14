<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-13
last-reviewed: 2026-11-13
status: done
epic-key: epic-20261104
task-id: TASK-17
deps: []
kind: scaffold
owner_function: qa
risk: high
test-fix-for: TASK-5
test-fix-base: feat/epic-20261104-TASK-5
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-5.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-5.md
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-17-1fa08ef657eb
---

# TASK-17: TASK-5 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-5 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-5 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-5 PR 가지 `feat/epic-20261104-TASK-5` 에 머지한다.
- 머지되면 하네스가 TASK-5 을 in_progress 로 돌리고 고아 복구가 TASK-5 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `integration_test/acceptance/epic-20261104/task5-entry.test.ts` (TC-epic-20261104-014) — 골든 noticeKey 가 sale.* 이면 getMessages 가 아니라 그 키가 사는 사전(getSaleMessages, apps/web/i18n/sale.json)에서 지금 값을 읽는다. 계획의 「골든의 문구 사전 키의 지금 값」 그대로라 계획 변경이 아니다.
  - `integration_test/acceptance/epic-20261104/task5-result.test.ts` (TC-epic-20261104-001) — 「이 결과 지우기」 Key 는 승인된 S3 레지스트리에 없고 이번 증분에 더하지 않는다(다음 증분 발견). DELETE_KEY 는 null 로 두고 지우기 요소를 DeleteReading 의 뿌리 details(그 summary 글이 그 로캘 사전 deleteReading summary 값, ko 「이 결과 지우기」)로 찾아 문서 순서 단언은 그대로 한다. 「레지스트리에 Key 가 있어야 한다」 soft 단언은 계획 N절 2 의 디자이너 요청이지 AC 가 아니라 뺀다. 덧붙여 수리 결정 (2)로 성별 없이 만든 결과(P3)에는 안내 카드·paid_slot 이 없으므로 P3 의 guide_card 1개 기대와 paid_slot 조상·직계 자식 단언은 P1·P2 에만 건다.
  - `test/acceptance/seo-geo-aeo/golden-body-text.test.ts` (TC-seo-geo-aeo-015) — 수리 결정 (1)로 유형 해설 페이지에 「결과에서는 ~로도 보여요」 한 줄이 더해져 __golden__/body-text/{ko,en}/type-*.txt 를 지금 렌더로 다시 뽑아야 한다(diff 는 그 한 줄뿐).
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/epic-20261104/impl/TASK-17.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-5 의 PR #501 가지 `feat/epic-20261104-TASK-5` 끝(`git fetch origin feat/epic-20261104-TASK-5` 뒤 `origin/feat/epic-20261104-TASK-5`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-5 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-5. 워커가 적은 멈춘 이유: 구현은 끝났고 QA 소유 시험 셋만 고치면 된다(수리 세션 결정대로 TC-001·TC-014, 결정 (1)이 바꾼 유형 페이지 본문 골든 하나 추가).
- 이 PR 이 머지돼도 TASK-5 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.
