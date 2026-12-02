<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: epic-20261104-i2-redo
task-id: TASK-3
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/tasks/TASK-3.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-3.md
  - .planning/epics/epic-20261104-i2-redo/impl/TASK-3.md
related:
  - .planning/epics/epic-20261104-i2-redo/impl/TASK-3.md
supersedes: null
superseded-by: null
---

# Impl: TASK-3 세 번째 판 — TC-044 받은 사람 제출 입력을 P1′ 로 바꾸고 TC-010 `REQUIRED_TCS` 에 TC-044 를 더한다

## 판정 요약

- 만드는 것: `task6-events.test.tsx` 의 `runNewEventFlows` 받은 사람 제출 입력을 P1′ 로 바꾸고 노출 검사 목록에 `1990-05-18`·`19900518` 을 더한다. `tc-010-prior-acceptance.test.ts` 의 `REQUIRED_TCS` 에 `TC-epic-20261104-044` 를 더한다.
- 어느 길을 썼나: 재계획 세 번째 판이라 새 브랜치 `feat/epic-20261104-i2-redo-TASK-3-r3` 를 epic root `1839651a` 에서 잘랐다. 두 번째 판 기록 `impl/TASK-3.md` 는 고치지 않고 이 파일에 세 번째 판을 적는다(task N절 기본 갈래).
- P1′ 꼴(task N절 기본 갈래): 추출기 P1 값 꼴에서 `date` 만 바꾼 `{ date: "1990-05-18", time: "08:30", gender: "male", nickname: "별빛테스트" }` 를 썼다. 시험 파일의 `fillForm` 은 폼에 없는 칸 이름을 조용히 건너뛰어서 물러서는 갈래(P2 꼴에 P1 값)는 쓰지 않았다. 제출 뒤 `invite_submit` 이 나가 세 시험이 passed 다.
- 고치기 전 TC-044 세 건의 red 원인(V7): `corepack pnpm test test/acceptance/epic-20261104/task6-events.test.tsx -t TC-epic-20261104-044` 에서 셋 모두 `한 건도 나가지 않은 새 이벤트: expected [ 'invite_submit' ] to deeply equal []` 로 실패했다. 빠진 이벤트가 `invite_submit` 하나뿐이다. 고정물이 잠긴 궁합을 만든 P2 를 같은 초대에 다시 내 ADR-0060 2.2 의 3.3 대로 기존 궁합으로 간 것과 맞는다. 입력만 P1′ 로 바꾸자 세 건이 passed 라 같은 입력 거르기가 원인이었다.
- V1 실행에서 `REQUIRED_TCS` 밖 실패한 앞 에픽 시험(고치지 않음):
  - `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` :: TC-epic-20261104-034. 두 번째 판과 같은 밖 실패다. 새 밖 실패는 없다.
- TC-010 실행의 처리 안 된 오류: 두 번째 판과 같다. vitest 가 `[vitest-worker]: Timeout calling "onTaskUpdate"` 를 한 건 세어 종료 코드가 1 이다. 시험은 passed, 건너뜀 0 이다. 원인은 `support/child-run.ts` 의 `spawnSync` 이고 이 task 범위 밖이다.
- 다르게 간 결정: 없다.
- 남은 위험: TC-044 입력 고침은 S3 테스트 계획 N절 14 결정이다. 배포 뒤 사람이 확인한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-010 실행에 vitest `onTaskUpdate` 시간 초과 오류 한 건 | 사람(TASK-0d 시험 실행 환경 소유자) | `support/child-run.ts` 를 비동기 실행으로 바꿀지 정한다. 시험 판정은 passed 다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 커밋 1(시험 고침과 이 기록) | V1 충족: TC-010 단독 실행 1 passed, 건너뜀 0, 밖 실패는 TC-034 하나(처리 안 된 오류 1건은 판정 요약). V2 충족: `task6-events.test.tsx` 7 passed, 실패 0, 건너뜀 0, TC-044 셋 passed. V3 충족: 이 에픽 인수 시험 12파일 16 passed, 실패 0, 건너뜀 0(처리 안 된 오류 1건으로 종료 코드 1). V4·V5·V6 는 커밋 뒤 diff 로 확인(아래 결정 기록). V9 는 게이트 래퍼 결과(아래 결정 기록). | 시험 코드만 바꿔 실행하지 않음 | 고치기 전 같은 명령에서 TC-044 셋이 red 인 것을 봤다(판정 요약) | 테스트: 새 시험 없음, 기존 인수 시험 입력과 판정 목록 고침<br>고친 시험 파일: `test/acceptance/epic-20261104/task6-events.test.tsx`(입력 결함), `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts`(판정 범위)<br>테스트 이름: 바꾸지 않음<br>케이스 판단: TC-044 기대값과 TC-045 본문은 그대로<br>주석 문체: P1′ 상수에 근거 계획 절과 ADR 절을 한 줄로 적음 |

결정 기록:

- 실행한 명령과 결과
  - `corepack pnpm test test/acceptance/epic-20261104/task6-events.test.tsx -t TC-epic-20261104-044`(고치기 전): 3 failed, 4 skipped. 셋 모두 `invite_submit` 0건.
  - `corepack pnpm test test/acceptance/epic-20261104/task6-events.test.tsx`(고친 뒤): 7 passed.
  - `corepack pnpm test integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts`: 1 passed(328209ms), Errors 1(`onTaskUpdate` 시간 초과). 밖 실패 TC-epic-20261104-034 한 건.
  - `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo`: 12 files, 16 passed, Errors 1(같은 오류).

## N. Notes

- 고친 덩어리와 근거(context/TASK-3.md 줄, 출처)
  - `task6-events.test.tsx` P1′ 상수와 받은 사람 제출 입력: 3절 TC-044 줄, ADR-0060 2.2 의 3.3. S3 테스트 계획 N절 14 결정이다.
  - `task6-events.test.tsx` `forbidden` 에 `1990-05-18`·`19900518`: 3절 TC-044 줄.
  - `task6-events.test.tsx` `runNewEventFlows` 머리 주석 「P2」 → 「P1′」: 입력을 바꾼 데 맞춤.
  - `tc-010-prior-acceptance.test.ts` `REQUIRED_TCS` 에 TC-044, 머리 주석 「아홉」 → 「열」: 2절 TC-010 원문 초대 제출 묶음.
- 남은 임시 worktree: 두 번째 판의 `.worktrees/wt-epic-20261104-i2-redo-TASK-3-r2-base` 는 쓰지 않고 그대로 둔다.
