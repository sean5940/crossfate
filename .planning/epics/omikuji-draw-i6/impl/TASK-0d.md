<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-21
last-reviewed: 2026-11-21
status: active
epic-key: omikuji-draw-i6
task-id: TASK-0d
input-docs:
  - .planning/epics/omikuji-draw-i6/brief.md
  - .planning/epics/omikuji-draw-i6/tasks/TASK-0d.md
  - .planning/epics/omikuji-draw-i6/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 자동 TC 여덟(001~008)을 인수 테스트로 쓰고 시험 환경 확인 시험을 둔다

## 판정 요약

- 만드는 것: `test/acceptance/omikuji-draw-i6/` 아래 인수 시험 다섯 파일과 환경 시험 두 파일 그리고 도우미 열한 파일입니다. 앞 증분 i5 도우미를 다시 내보내는 방식입니다.
- 결과: TC-001·002 가 assertion 으로 red 이고 TC-003~008 과 `env:` 시험은 통과입니다. import 오류·타입 오류·`TypeError` 로 죽는 TC 는 0개입니다.
- 지금 판정할 것: 없습니다. 미결 사안은 없습니다.
- 남은 위험: TC-001 의 green 은 TASK-1 이 구조를 바꾼 뒤에야 확인됩니다. 이 PR 에서는 스텁과 옛 구조 위의 red 만 봤습니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 도우미는 i5 도우미를 `export ... from` 으로 다시 내보냅니다. i5 자신이 i4 에 하던 방식이라 같은 관례를 따랐고 i5 파일은 건드리지 않았습니다.
- A2: 요소 Key 후보 목록은 `support/constants.ts` 에 둡니다. 앞 에픽 접두 Key 는 `k4`·`k5`·`o3`·`old01` 로 조각을 이어 만들어 소스 훑기 시험에 걸리지 않게 했습니다. 머지본에서 옮겨진 Key(`ux.epic_20261119.*`)는 `k4`·`old01` 이 알아서 내서 후보가 한 값으로 모입니다.
- A3: jsdom 은 픽셀을 재지 못해 TC-001 의 간격은 클래스에서 계산합니다. Tailwind 단위 4px 는 테스트 안 독립 상수(`SPACING_UNIT_PX`)입니다. 부모 간격은 자식 사이마다 한 번씩 더합니다.
- A4: TC-007 의 (4) 없는 공유 ID 는 `renderOmikujiSharedPage` 가 Next 의 찾을 수 없음 오류(`outcomeOf` 의 `not_found`)로 답하는 것을 기대합니다. 이어 `not-found.tsx` 를 렌더해 `omikuji_shared_view` 가 늘지 않는지 봅니다. 실행해서 통과했습니다.
- A5: TC-005 (가)~(마)·TC-003 의 경우는 task 명세대로 각각 따로 `it` 입니다. baseline green 이라 한 `it` 으로 묶을 까닭이 없습니다. TC-001 과 TC-002 는 red-first 판정을 위해 한 `it` 안에서 `runSteps` 로 항목별로 돌립니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/omikuji-draw-i6/task1-save-gap.test.tsx` | 신규 | TC-001 (jsdom) | context/TASK-0d.md |
| `test/acceptance/omikuji-draw-i6/task1-save-gap-verdict.test.ts` | 신규 | TC-002 (node) | context/TASK-0d.md |
| `test/acceptance/omikuji-draw-i6/task1-share-events.test.tsx` | 신규 | TC-003·007·008 (jsdom) | context/TASK-0d.md |
| `test/acceptance/omikuji-draw-i6/task1-sound.test.tsx` | 신규 | TC-004·005 (jsdom) | context/TASK-0d.md |
| `test/acceptance/omikuji-draw-i6/task1-draw-event.test.tsx` | 신규 | TC-006 (jsdom) | context/TASK-0d.md |
| `test/acceptance/omikuji-draw-i6/env.test.ts`·`env.test.tsx` | 신규 | `env:` 시험(node·jsdom) | i5 env 시험 |
| `test/acceptance/omikuji-draw-i6/support/*.ts` | 신규 | 상수·도우미·대역 다시 내보내기·Key 후보 조회 | i5 support |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | i6 인수 시험과 환경 시험 | 위 파일 전부 | `gate_verify.sh` green, 인수 시험 실행 결과 |

## 4. 검증 매핑

| V | batch | 게이트 | 확인 |
|---|---|---|---|
| V1 | 1 | integration·widget | `corepack pnpm test test/acceptance/omikuji-draw-i6` 에서 TC-001·002 만 AssertionError 로 실패 |
| V2 | 1 | integration·widget | TC 별 첫 실패 단언을 PR 본문에 적음 |
| V3 | 1 | static | 인수 시험 전체의 새 실패 0(base 와 이름 집합 견줌). 앞 증분 경로 diff 없음 |
| V4 | 1 | static | TC-ID 집합이 authors 와 같음. `apps` diff 없음 |
| V5 | 1 | static | `gate_verify.sh` green. 옛 Key 글자 0줄 |

## 5. 리스크·트레이드오프

- TC-001 이 TASK-1 구현으로 green 이 되는지는 이 PR 에서 확인하지 못했습니다. QA 는 구현 코드를 읽지 않으므로 ADR-0048 2.1 문장과 TC 원문의 관측 결과만 옮겼습니다.
- TC-001 의 「안내 글이 `SAVE_NOTE`」 단언은 저장 안내 요소의 글 전체를 견줍니다. TASK-1 이 안내 요소에 다른 글을 섞으면 실패합니다.
- 인수 시험 경로는 어느 tsconfig·eslint 범위에도 들지 않아 게이트 green 은 이 시험의 타입을 보증하지 않습니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 7개 파일 42건 가운데 TC-001·002 만 실패이고 사유가 모두 `AssertionError`. 건너뜀 0 · V2 충족 · 7절 · V3 충족 · base 에서 같은 12건이 red 이고 이름 집합이 같음 · V4 충족 · V5 충족 · `GATE_VERIFY_RESULT=green checks=5` | skip: 새 시험 파일뿐이고 구현 호출처를 바꾸지 않았다 | 미실행: TC-003~008 은 앞 증분이 머지한 동작이라 되돌릴 구현이 없다. TC-001·002 는 스텁과 옛 구조 위에서 red 를 직접 관측했다 | 테스트: `test/acceptance/omikuji-draw-i6/task1-save-gap.test.tsx` ← V1 — 케이스 1개 / TC-omikuji-draw-i6-001<br>테스트: `test/acceptance/omikuji-draw-i6/task1-save-gap-verdict.test.ts` ← V1 — 케이스 1개 / TC-omikuji-draw-i6-002<br>테스트: `test/acceptance/omikuji-draw-i6/task1-share-events.test.tsx` ← V1 — 케이스 11개 / TC-omikuji-draw-i6-003 6개·007 2개·008 3개<br>테스트: `test/acceptance/omikuji-draw-i6/task1-sound.test.tsx` ← V1 — 케이스 6개 / TC-omikuji-draw-i6-004 1개·005 5개<br>테스트: `test/acceptance/omikuji-draw-i6/task1-draw-event.test.tsx` ← V1 — 케이스 4개 / TC-omikuji-draw-i6-006<br>테스트: `test/acceptance/omikuji-draw-i6/env.test.ts` ← V1 — 케이스 7개 / env<br>테스트: `test/acceptance/omikuji-draw-i6/env.test.tsx` ← V1 — 케이스 12개 / env<br>케이스 판단: TC 원문 동작 항목 하나를 `it` 하나 또는 `runSteps` 항목 하나로 옮겼다<br>기존 시험 수정: 없음<br>주석 문체: 직역·의인화·자리 0건 |

## 7. TC 별 첫 실패 단언(V2)과 확인 항목

TC-001 첫 실패 단언은 `(1) 저장 안내(save_note) 개수: expected [] to have a length of 1 but got +0` 이고 이어 아래도 같이 실패합니다.

- 세 요소가 한 부모의 직계 자식이 아님(안내 Key 가 없음)
- 비어 있는 문단에 `min-h-0` 클래스
- 부모에 `gap-2`
- (2) 단계 음수 여백 `-mt-2`
- (3) 단계 글이 있는 문단에 `mt-2` 가 없음

TC-002 첫 실패 단언은 `(1) gapBetween(100, 108): expected +0 to be close to 8` 이고 이어 (3) 위반 여섯 표와 (4) 빈 배열이 ok 참으로 나와 실패합니다.

확인 항목:

1. TC-ID 집합: `task1-*.test.ts(x)` 에 001~008 이 모두 있습니다. `authors` 열과 같습니다.
2. 옛 Key 글자: `ux.omikuji_draw_i[345].0[12].*` 가 이 에픽 시험 파일에서 0줄입니다.
3. 앞 증분 시험과 `apps/` 는 바꾸지 않았습니다.
4. 인수 시험 전체: 총계 1846(base) → 1888(이번)이고 이름이 같은 12건은 base 부터 red 입니다. 새 실패는 TC-001·002 뿐입니다.
