---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-20
created: 2026-11-14
status: done
---

# TASK-20 구현 문서: 결과 화면 구획·폼 칸 골든 시험의 훅 한도를 올린다

## 판정 요약

- 래칫 red 인 TC-epic-20261104-005·026 은 단언이 틀려서가 아니었다. PR #520 head `caa6f08` 의 CI(run 43591904403) `CIC-0002 acceptance` 로그에서 TC-005 가 `Hook timed out in 10000ms.`(`beforeEach` 의 `resetFixtureWorld`, `task5-result-widget.test.tsx:80`)로 실패했다. 두 파일은 `testTimeout` 만 60초로 올리고 `hookTimeout` 은 vitest 기본 10초로 두었다.
- 같은 head 에서 로컬로 인수 시험 전체를 돌리면 1143건이 모두 통과했다(실패 0). 그래서 부하가 클 때만 훅이 10초를 넘는 시간 문제로 판정했다. TC-026 은 같은 `beforeEach(resetFixtureWorld)` 를 쓰고 파일 첫 시험이 가장 오래 걸려(CI 에서 2283ms) 검증 실행에서 같은 훅 한도에 걸린 것으로 본다. 검증 실행의 실패 본문은 볼 수 없어서 TC-026 의 원인은 추정이다.
- 고친 것은 두 파일의 `vi.setConfig` 한 줄에 `hookTimeout: 60_000` 을 더한 것뿐이다. 단언·기대값·골든 파일은 바꾸지 않았다. 다시 뽑을 골든은 없다.
- 계획 문서를 바꿀 일이 아니라서 `needs_human` 이 아니다.

## 1. 바꾼 파일

| 파일 | 바꾼 줄 |
|---|---|
| `test/acceptance/epic-20261104/task5-result-widget.test.tsx` | `vi.setConfig({ testTimeout: 60_000 })` → `vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })` 와 이유 주석 한 줄 |
| `test/acceptance/epic-20261104/task2-forms-golden.test.tsx` | 같은 변경 |

## 6. 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| V1 계획 원문 대조 | `test/acceptance/epic-20261104/task5-result-widget.test.tsx` | 계획 원문 `context/TASK-5.md:69` 「TC-epic-20261104-005 접힌 구획이 세 묶음 소제목 아래 있고 누름과 키보드로 펼치고 접힌다」 | 시험 단언은 그대로다. 바뀐 줄은 훅 시간 한도뿐이라 계획 원문과 어긋나는 단언이 생기지 않았다 |
| V1 계획 원문 대조 | `test/acceptance/epic-20261104/task2-forms-golden.test.tsx` | 계획 원문 `context/TASK-2.md:61` 「TC-epic-20261104-026 생년월일·초대 폼이 보내는 칸 이름 목록이 바꾸기 전과 같다」 | 위와 같다. 골든 파일 변경 없음 |
| V2 고친 시험 통과 | 두 파일 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1-r3 --only test/acceptance/epic-20261104/task2-forms-golden.test.tsx --only test/acceptance/epic-20261104/task5-result-widget.test.tsx` | `GATE_PARTIAL_RESULT=green checks=1 sha=caa6f085 files=2`(20건 통과) |
| V2 전체 게이트 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1-r3` | `GATE_VERIFY_RESULT=green checks=5 sha=caa6f085` |
| 한도 설정이 먹는지 | `test/acceptance/epic-20261104/task5-result-widget.test.tsx` | 임시로 `hookTimeout: 1` 로 바꿔 단독 실행 | 세 시험 모두 `Hook timed out in 1ms.` 로 실패. `vi.setConfig` 의 `hookTimeout` 이 이 파일 훅에 걸린다는 것을 확인하고 60초로 되돌렸다 |
| 인수 시험 전체 | - | `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --exclude '.worktrees/**' --exclude '**/node_modules/**'`(수정 전 head) | 1143 통과, 0 실패. 로컬에서는 부하가 낮아 시간 초과가 재현되지 않았다 |
| V3 변경 범위 | - | `git diff --name-only origin/feat/epic-20261104-TASK-1-r3` | 2절 목록 두 파일과 이 문서뿐 |

- CI 같은 실행에서 다른 파일(`integration_test/acceptance/epic-20261104/task5-result.test.ts` TC-001, `test/acceptance/epic-20261104/task6-events.test.tsx` TC-043, `integration_test/acceptance/fortune-calendar/weekly-line-repeat.test.ts`)도 시간 초과로 실패했다. 이 task 범위 밖이라 고치지 않았다.
