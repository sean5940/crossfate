---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-28
created: 2026-11-15
status: done
---

# TASK-28 구현 문서: 홈 카드 파일의 raw_color·ai_tell_hex 판정 TC-039 를 baseline green 인수 테스트로 쓴다

## 판정 요약

- 시험 파일은 TASK-24 draft PR #529 가지(`feat/epic-20261104-TASK-24`)의 같은 파일 초안을 출발점으로 썼다. 머리 주석을 TASK-28 몫으로 고쳤고 `raw_color` 판정에서 전역 정규식 `lastIndex` 를 손으로 되돌리던 두 줄을 앞서 모은 hex 목록 길이로 바꿨다. 판정 결과는 같다.
- 판정 함수는 `~/.ai-config/scripts/sdlc/ui_lint.py`(`_check_hex`·`_check_nextjs`·`_is_ai_tell`·`_is_next_theme`)와 같게 썼다(남은 차이는 아래 줄 나누기 하나). 주석 줄은 두 규칙 모두 건너뛰고 import 줄은 `raw_color` 만 건너뛴다(도구도 `ai_tell_hex` 는 `_check_hex` 에서 import 줄을 본다).
- 리뷰가 찾은 갈림 하나를 고쳤다. Python `re` 의 `\w`·`\b` 는 한글도 단어 문자로 보는데 JS 는 ASCII 만 봐서 `색#3a3a3a` 같은 줄을 시험만 잡았다. hex·`rgb(` 정규식 경계를 `u` 플래그와 `[\p{L}\p{N}_]` 로 바꿨다. 남은 차이는 줄 나누기다(Python `splitlines()` 는 ` ` 같은 문자에서도 나눈다). tsx 파일에서는 사실상 나오지 않아 두었다.
- 견본 둘째(`#3a3a3a`)는 규칙 이름만이 아니라 `{ line: 1, rule, text }` 전체를 견준다. 실패 메시지의 `path:line rule text` 를 만드는 값을 지키려는 것이다.
- 테스트 계획이 이 TC 에 `baseline: green` 을 달아 작성 직후 통과가 정상이다. 거짓 통과는 견본 단언 넷이 막는다.
- 파일 하나를 쓰는 크기라 impl-plan·impl-worker subagent 를 띄우지 않고 워커 세션이 직접 썼다. 구현 코드(`apps/web/**`)는 읽지 않았고 고치지 않았다.

## 1. 바꾼 파일

| 파일 | 바꾼 것 |
|---|---|
| `integration_test/acceptance/epic-20261104/home-card-lint.test.ts` | 새 인수 시험. `HOME_CARD_FILES`·`uiLintColorViolations` 와 TC-039 시험 둘(견본 넷, 홈 카드 두 파일 위반 0) |

## 6. 자가검증 기록

| 항목 | 테스트 | 명령 | 결과 |
|---|---|---|---|
| V1 | `integration_test/acceptance/epic-20261104/home-card-lint.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/home-card-lint` | 2/2 통과 |
| V1 반증 | `integration_test/acceptance/epic-20261104/home-card-lint.test.ts` | 판정 함수 첫 줄에 늘 빈 배열을 돌려주는 줄을 임시로 넣고 같은 명령 | 견본 시험이 `AssertionError: expected [] to deeply equal [ 'raw_color' ]` 로 실패(1 실패 1 통과). 확인 뒤 지움, 커밋하지 않음 |
| V2 | - | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` | 9줄(`group/[id]/opengraph-image.tsx` 3, `globals.css` 2, `CheckoutForm.tsx` 1, `pastel-tokens.ts` 2, `geo/blocked.ts` 1). `components/home/HomeCardLink.tsx`·`components/home/HomeDashboard.tsx` 줄은 0 이라 V1 의 파일별 판정 수(둘 다 0)와 같다 |
| V3 | - | Grep `TC-epic-20261104-[0-9]{3}` (시험 파일) | `TC-epic-20261104-039` 하나 |
| 리뷰 수정 | `integration_test/acceptance/epic-20261104/home-card-lint.test.ts` | `색#3a3a3a 가rgb(1,2,3) #fff한글` 이 0건이라는 단언을 임시로 넣고 V1 명령 | 2/2 통과(도구도 이 줄을 넘긴다). 확인 뒤 지움 |
| V3 | - | `git diff --name-only origin/epic/epic-20261104...HEAD` | 시험 파일과 이 구현 문서 두 줄뿐 |
| V3 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `GATE_VERIFY_RESULT=green checks=5`(단위 시험 `--exclude '**/acceptance/**'` 포함 다섯 게이트 통과). V3 의 `corepack pnpm test --exclude '**/acceptance/**'` 종료 코드 0 은 래퍼 둘째 게이트가 같은 명령으로 확인했다 |
