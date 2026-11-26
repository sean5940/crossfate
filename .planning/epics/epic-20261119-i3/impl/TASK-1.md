# TASK-1 구현 문서: 앞 증분 인수 시험을 지금 동작에 맞춘다 (QA)

- 에픽: epic-20261119-i3
- 역할: qa
- 판: 재계획 r2 (가지 `feat/epic-20261119-i3-TASK-1-r2`)
- cut base: `origin/epic/epic-20261119-i3` (48d3bb2b, TASK-2 머지 뒤)
- 결과: 시험 수정 0건. TC-001·002 가 cut base 그대로 green 이다.

## 판정 요약

- 지금 판정할 것: 없다. 앞 판이 멈춘 까닭(TC-epic-20261119-001 단언 (3)·(4)·(5))은 TASK-2 가 앱을 고쳐 닫았다.
- 이 task 가 고친 시험: 없다. 다섯 갈래(Key 이름·응답 뒤 이동·흉 본편 길·소진 남은 횟수·확률표)로 풀 실패가 기준 실행에 하나도 없었다.
- 미결 사안: 없음.

## 1. 기준 실행

명령: `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[12]"` (cut base 그대로, 2026-11-27)

| TC | 결과 | 내용 |
|---|---|---|
| TC-epic-20261119-i3-001 (must 넷) | green | `omikuji-draw-i2`~`-i5` 에 실패·로딩 실패·건너뜀·todo 0, 시험 수 기준 이상 |
| TC-epic-20261119-i3-002 (should 넷) | green | `omikuji-draw`·`epic-20261119`·`epic-20261119-i2`·`integration_test/acceptance/omikuji-draw` 실패·로딩 실패 0 |

- 출력: `Test Files 2 passed | 6 skipped (8)`, `Tests 2 passed | 7 skipped (9)`. 건너뛴 일곱은 `-t` 필터에 걸리지 않은 이 에픽의 다른 TC 다.
- 앞 판(가지 `feat/epic-20261119-i3-TASK-1`, b3d38f80)의 기준 실행에서는 TC-002 가 `epic-20261119` 의 `TC-epic-20261119-001` 하나로 red 였다. 재계획이 그 단언 (3)·(4)·(5)를 TASK-2 범위로 옮겼고 TASK-2 가 머지된 지금은 green 이다.

## 2. 실패 시험 분해

실패 시험이 없다.

## 3. 범위 지킴

- 시험 파일·지원 파일을 바꾸지 않았다. `skip`·`todo` 를 더하지 않았다(V2).
- 바꾼 파일은 이 구현 문서 하나다. `apps/web/`·`test/acceptance/epic-20261119-i3/` 변경이 없다(V3).
- QA 규칙대로 앱 구현 코드를 읽지 않았다. 판단 근거는 시험 출력과 task 명세·앞 판 구현 문서뿐이다.

## 6. 자가검증 기록

| batch | 테스트 | 명령 | 결과 |
|---|---|---|---|
| - | 없음(시험 수정 없음) | `corepack pnpm test test/acceptance/epic-20261119-i3 -t "TC-epic-20261119-i3-00[12]"` | TC-001 green, TC-002 green |
| - | 없음 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119-i3` | green(설치·관련 단위 시험·typecheck·lint, 4/4) |

- 게이트 래퍼는 task 모드로 돌아 전체 단위 시험과 빌드를 빼고 관련 시험만 돌렸다. 빠진 둘은 에픽 → main 머지 PR 의 CI 가 돈다.
- `verify_reported_tests.py` 결과: `REPORTED_TESTS=skipped reason=no-test-files`. 이 task 가 바꾼 시험 파일이 없다.

- 결정 기록: 기준 실행이 두 TC 모두 green 이라 task 2절 다섯 갈래 수정을 할 곳이 없다. ADR-0052 2.1 「담당」의 red → green 은 이 task 가 아니라 TASK-2 의 앱 수정으로 일어났다(앞 판 b3d38f80 구현 문서 1절이 red 기록).

## 발견 목록

없음.
