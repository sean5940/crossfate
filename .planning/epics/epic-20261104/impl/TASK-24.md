<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-14
last-reviewed: 2026-11-14
status: draft
epic-key: epic-20261104
task-id: TASK-24
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-24.md
  - .planning/epics/epic-20261104/context/TASK-24.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-24 홈 카드 파일의 raw_color·ai_tell_hex 판정 TC-039 를 인수 테스트로 쓴다

## 판정 요약

- 만드는 것: 시험 파일 하나 `integration_test/acceptance/epic-20261104/home-card-lint.test.ts`(TC-039 `it` 둘). 판정 함수 `uiLintColorViolations`·상수 `HOME_CARD_FILES` 를 그 파일 안에 둔다. 쓰기 범위는 이 시험 파일과 이 문서뿐이다.
- 결과: epic root(`3cdd221c`)에서 두 `it` 이 모두 통과한다. 홈 카드 두 파일의 위반이 0 이고 실제 `ui_lint` 도 0줄이다. 테스트 계획에 TC-039 `baseline: green` 이 없어 red-first 가 이 TC 를 막는다. task V2 대로 멈추고 사람 판단을 받는다.
- 지금 판정할 것:
  1. 테스트 계획 TC-039 에 `baseline: green` 을 달지(계획 N절 15 가 적은 길), 아니면 REQ-epic-20261104-035 가 바꿀 것이 없다고 보고 TC 를 다르게 둘지. PO 확인 거리다.
- 판정 함수는 `ui_lint.py` 실제 코드에 맞췄다. context 사본에 없는 두 가지를 코드에서 확인해 따랐다. (1) 주석 줄은 두 규칙 모두 건너뛴다. (2) import 줄은 `raw_color` 만 건너뛰고 `ai_tell_hex` 는 본다.
- 이 task 는 시험 파일 하나라 impl-plan·impl-worker 위임 없이 메인이 직접 썼다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-039 가 작성 직후 green 이라 red-first 를 통과하지 못한다 | PO·테스트 계획 소유자(S3) | 계획에 `baseline: green` 을 달거나 TC 를 고친다 |

## 1. 가정·전제

- `HOME_CARD_FILES` 는 context 2절의 두 경로(TASK-0a 대응표 22행)다.
- QA 규칙대로 홈 카드 구현 코드는 읽지 않았다. 시험이 파일 글을 읽어 판정하고 실제 `ui_lint` 를 디렉터리에 돌린 출력만 봤다.

## 2. 영향 파일

| 경로 | 변경 |
|---|---|
| `integration_test/acceptance/epic-20261104/home-card-lint.test.ts` | 새 파일 |
| `.planning/epics/epic-20261104/impl/TASK-24.md` | 새 파일(이 문서) |

## 3. Commit 로드맵

1. `test`: TC-039 시험 파일과 구현 문서

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | `corepack pnpm test integration_test/acceptance/epic-20261104/home-card-lint` 실행과 판정 함수를 늘 0건으로 바꾼 탐침 |
| V2 | epic root 위 전체 판정 결과와 실제 `ui_lint` 출력 |
| V3 | TC-ID 집합, 게이트 래퍼, `git diff --name-only` |

## 5. 리스크·트레이드오프

- 인수 경로는 typecheck·lint 밖이라 시험 코드의 타입 오류를 게이트가 못 잡는다. vitest 가 변환해 돌리는 것까지만 확인했다.
- 판정 함수가 `ui_lint` 와 갈리면 실제 도구 결과가 드러낸다(계획 N절 15). 견본 다섯 줄로 한 번 맞춰 봤다(6절).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `corepack pnpm test integration_test/acceptance/epic-20261104/home-card-lint` 가 2건 통과(견본 넷이 0건·`raw_color`·`raw_color`+`ai_tell_hex`·`raw_color`). V2 멈춤 조건 해당 · 홈 카드 두 파일(`HomeCardLink.tsx`·`HomeDashboard.tsx`) 위반 0, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py --stack nextjs --json apps/web/components/home` 출력 `[]`. 실제 도구 대조: 저장소 밖 견본 파일(견본 넷 + import 줄 `#F4F1EA` + 주석 줄 `#F4F1EA`)에 `ui_lint` 를 돌려 `2 raw_color`·`3 ai_tell_hex`·`3 raw_color`·`4 raw_color`·`5 ai_tell_hex` 를 받았고 판정 함수 규칙과 같다. V3 · TC-ID 집합은 `TC-epic-20261104-039` 하나 | skip: 새 시험 파일 하나라 export 된 공용 심볼 수정이 없다 | 판정 함수 머리에 `return out` 을 임시로 넣자 견본 `it` 이 `AssertionError: expected [] to deeply equal [ 'raw_color' ]` 로 실패했다. 탐침을 지웠다(커밋하지 않음) | 테스트: `home-card-lint.test.ts` ← V1·V2 — 케이스 2개 / 판정 견본 1·파일 판정 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개(견본·파일) = 케이스 2개<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- TC-039 는 epic root 에서 이미 green 이다. 테스트 계획 N절 15 와 task V2 가 예고한 경우다.
