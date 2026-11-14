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
- 판정 함수는 `~/.ai-config/scripts/sdlc/ui_lint.py`(`_check_hex`·`_check_nextjs`·`_is_ai_tell`·`_is_next_theme`)와 줄 단위로 맞췄다. 주석 줄은 두 규칙 모두 건너뛰고 import 줄은 `raw_color` 만 건너뛴다(도구도 `ai_tell_hex` 는 `_check_hex` 에서 import 줄을 본다).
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
| V3 | - | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | `GATE_VERIFY_RESULT=green checks=5`(단위 시험 `--exclude '**/acceptance/**'` 포함 다섯 게이트 통과) |
