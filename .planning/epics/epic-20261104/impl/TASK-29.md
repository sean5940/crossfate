---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-29
created: 2026-11-15
status: done
---

# TASK-29 구현 문서: TC-036 시험의 hook 한도를 올린다

## 판정 요약

- 고친 파일은 `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` 한 줄(과 그 위 주석 한 줄)이다. 단언·기대값은 바꾸지 않았다.
- 시험의 단언은 테스트 계획 원문(`context/TASK-3.md` TC-036·037)과 이미 같았다. 기대값을 고칠 곳이 없었다.
- 검증이 PR #540 head `d846e9e` 에서 TC-036 을 래칫 red 로 봤지만 같은 head 에서 이 파일 단독 실행과 인수 시험 전체 실행 모두 TC-036 6건이 통과했다. 검증 쪽 실패 메시지는 남아 있지 않아 원인을 확정하지 못했다.
- 가장 그럴듯한 원인은 hook 시간 초과다. 파일 머리가 `testTimeout` 만 60초로 올리고 `hookTimeout` 은 기본 10초다. `beforeEach` 의 `resetFixtureWorld` 가 첫 시험에서 `@/test-support/epic-20261104` 진입점 전체를 import 하므로 병렬 부하에서 10초를 넘기면 TC-036 시험이 단언과 무관하게 red 가 된다. 같은 폴더의 `task22-preview-opacity.test.ts` 는 이미 `hookTimeout: 60_000` 을 둔다.
- 그래서 `vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })` 로 고쳤다. 시험 환경 설정이라 테스트 계획을 바꾸지 않는다.
- 가정: 검증의 red 가 hook 시간 초과였다는 것은 탐침으로 실패 모양을 재현했을 뿐 검증 실행에서 확인하지 못했다. 다른 원인이었다면 TASK-6 의 다시 돈 검증이 다시 red 를 낸다.

## 6. 자가검증 기록

| batch | 테스트 | 명령 | 결과 |
|---|---|---|---|
| 1 | `integration_test/acceptance/epic-20261104/task3-pastel.test.ts` (TC-epic-20261104-036 6건, TC-epic-20261104-037 2건) | `corepack pnpm test integration_test/acceptance/epic-20261104/task3-pastel.test.ts --reporter=json` | 고치기 전·후 모두 8건 통과 |

### 바꾼 줄과 따른 계획 원문

| 바꾼 줄 | 따른 계획 원문 |
|---|---|
| `vi.setConfig({ testTimeout: 60_000 })` → `vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })` | 기대값을 바꾸지 않는 실행 설정이다. TC-036 원문 `context/TASK-3.md` 30~35줄(견본 SVG·`PASTEL_TOKENS` 와 테마 변수·32개 키·경로·색·sha256)의 단언은 그대로다. |

### 확인

- 고치기 전 head `d846e9e0` 에서 래퍼 `--only` 실행: `GATE_PARTIAL_RESULT=green checks=1 sha=d846e9e0 files=1`.
- 고치기 전 head 에서 인수 시험 전체 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json`: 1147건 통과·0건 실패, TC-036 6건과 TC-037 2건 모두 `passed`. 리포트 `success: true` 인데 프로세스 종료 코드는 1 이었다(실패 시험이 리포트에 없어 이 task 범위 밖으로 둔다).
- 탐침: `hookTimeout: 1` 로 임시로 바꿔 단독 실행하자 TC-036 시험들이 `at beforeEach` 실패로 `failed` 가 됐다. 탐침은 되돌렸다.
- 고친 뒤 단독 실행: 8건 통과.
- 게이트 래퍼 전체 실행 결과는 PR 본문 확인 기록에 적는다.
