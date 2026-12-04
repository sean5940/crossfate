<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: dropped
epic-key: epic-20261119
task-id: TASK-3
deps: []
kind: scaffold
owner_function: qa
risk: medium
test-fix-for: TASK-2
test-fix-base: feat/epic-20261119-TASK-2
input-docs:
  - .planning/epics/epic-20261119/brief.md
related:
  - .planning/epics/epic-20261119/tasks/TASK-2.md
supersedes: null
superseded-by: null
---

# TASK-3: TASK-2 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정)

하네스가 TASK-2 엔지니어 워커의 `BLOCK_REASON=needs_test_fix` 를 보고 만든 task 다(scripts/sdlc/test_fix.py). 계획 단계(S4a)가 만든 task 가 아니다.

## 1. 목적

- TASK-2 의 구현은 끝났는데 아래 시험이 낡았거나 테스트 계획과 달라 그 구현 위에서 red 다. 시험을 테스트 계획대로 고쳐 TASK-2 PR 가지 `feat/epic-20261119-TASK-2` 에 머지한다.
- 머지되면 하네스가 TASK-2 을 in_progress 로 돌리고 고아 복구가 TASK-2 PR 을 다시 검증한다.

## 2. 범위

- 고칠 시험(엔지니어 워커나 검증이 적은 것):
  - `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` (-) — 옛 공유 Key(03.grade_name·03.not_found_title)를 단언해 새 레지스트리 Key 로 옮긴 뒤 7건 실패한다
  - `test/acceptance/omikuji-draw-i3/task1-server.test.ts` (-) — 옛 공유 Key(03.grade_name)를 단언해 새 레지스트리 Key 로 옮긴 뒤 2건 실패한다
  - `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` (-) — 옛 결과 Key(02.grade_name·02.not_found_title)를 단언해 새 레지스트리 Key 로 옮긴 뒤 16건 모두 실패한다
  - `test/acceptance/omikuji-draw-i3/task2-result.test.tsx` (-) — 옛 결과 Key(02.grade_name·02.saju_cta)를 단언해 새 레지스트리 Key 로 옮긴 뒤 8건 모두 실패한다
  - `test/acceptance/omikuji-draw-i3/task3-events.test.tsx` (-) — 옛 결과 Key(02.save_image)를 단언해 새 레지스트리 Key 로 옮긴 뒤 7건 실패한다
  - `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` (-) — 옛 결과 Key(02.native_share)를 단언해 새 레지스트리 Key(02.share_button)로 옮긴 뒤 8건 실패한다
  - `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts` (-) — 옛 결과 Key(02.redraw·02.result_art)를 단언해 새 레지스트리 Key 로 옮긴 뒤 5건 모두 실패한다
  - `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx` (-) — 옛 결과 Key(02.save_image)를 단언해 새 레지스트리 Key 로 옮긴 뒤 1건 실패한다
  - `test/acceptance/omikuji-draw-i4/task2-verses.test.ts` (-) — 옛 공유 Key(03.reading_summary)를 단언해 새 레지스트리 Key 로 옮긴 뒤 1건 실패한다
  - `test/acceptance/omikuji-draw-i4/task3-events.test.tsx` (-) — 옛 결과 Key(02.not_found_title)를 단언해 새 레지스트리 Key 로 옮긴 뒤 4건 실패한다
  - `test/acceptance/omikuji-draw-i5/task1-events.test.tsx` (-) — 옛 결과 Key(02.saju_cta)를 단언해 새 레지스트리 Key(02.main_path)로 옮긴 뒤 10건 실패한다
  - `test/acceptance/omikuji-draw-i5/task1-save-status.test.tsx` (-) — 옛 저장 상태 문단 Key(i5 02.save_status)를 단언해 새 레지스트리 Key 로 옮긴 뒤 1건 실패한다
- 이 목록과 이 task 자신의 구현 문서(`.planning/epics/epic-20261119/impl/TASK-3.md`) 밖의 파일은 바꾸지 않는다.
- 명시적 제외: 구현 코드, 테스트 계획 문서, 목록 밖 TC 의 기대값.

## 3. 의존성

- 선행 task: 없음. worktree 는 TASK-2 의 PR #789 가지 `feat/epic-20261119-TASK-2` 끝(`git fetch origin feat/epic-20261119-TASK-2` 뒤 `origin/feat/epic-20261119-TASK-2`)에서 자르고 PR base 도 그 가지다. 이름 바꾸기처럼 epic root 에서는 컴파일되지 않는 시험도 원 task 구현 위에서 고치고 돌리려는 것이다. 이 PR 이 그 가지에 머지되면 TASK-2 PR 이 이 수정을 품고 에픽 브랜치로 간다.

## 4. 검증 기준

- [ ] V1 [static]: 바꾼 시험 줄마다 따르는 테스트 계획 원문(에픽 `brief.md`·`context/` 의 TC 사본) 줄을 구현 문서 6절과 PR 본문 확인 기록에 적는다. 계획 자체를 바꿔야 맞출 수 있으면 고치지 않고 멈춘 이유를 적은 뒤 `BLOCK_REASON=needs_human` 으로 끝낸다.
- [ ] V2 [integration]: 이 task worktree(원 task 가지 위에 고친 시험)에서 게이트 래퍼로 위 시험이 통과하는 것을 확인하고 명령과 결과 줄을 구현 문서 6절에 적는다. 골든은 이 worktree 에서 다시 뽑는다.
- [ ] V3 [static]: PR 변경 파일이 2절 목록과 이 task 구현 문서뿐이다.

## N. Notes

- 원 task: TASK-2. 워커가 적은 멈춘 이유: 구현과 draft PR(https://github.com/sean5940/crossfate/pull/789)은 끝났고 QA 소유 앞 증분 인수 시험 열두 파일만 옛 Key 기대값 때문에 실패한다. 임시 탐침은 편집 경계 훅 때문에 돌리지 못했다.
- 이 PR 이 머지돼도 TASK-2 의 V 판정은 그 task 의 다시 돈 검증이 한다. 이 task 는 시험만 고친다.

### 시간 상자로 뺌 (2026-11-21)

사유: timebox. 증분 기한 2026-11-20T10:25:46+09:00 에 이 task 가 끝나지 않아 하네스가 계획에서 뺐다(dropped)
다음 증분으로 미룬 AC: AC-epic-20261119-001, AC-epic-20261119-007, AC-epic-20261119-008
