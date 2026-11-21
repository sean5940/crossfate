<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-21
last-reviewed: 2026-11-21
status: draft
epic-key: epic-20261119-i2
task-id: TASK-0p
input-docs:
  - .planning/epics/epic-20261119-i2/brief.md
  - .planning/epics/epic-20261119-i2/tasks/TASK-0p.md
  - .planning/epics/epic-20261119-i2/context/TASK-0p.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0p 인수 테스트 (QA)

## 판정 요약

- 만드는 것: 자동 TC 열일곱(001~017)의 인수 테스트를 `test/acceptance/epic-20261119-i2/` 에 쓴다. 앞 증분 시험의 옛 Key 를 새 접두로 바꾼다. 진동 대역 `stubVibrate()` 를 새 시험 폴더의 지원 파일에 둔다.
- 지금 판정할 것: TC-016(라) 소진(409)의 남은 횟수 기대값이 테스트 계획 원문과 화면 명세에서 서로 다르다. 이 시험은 그 숫자를 견주지 않는다.
- 남은 위험: 앞 증분 시험 다섯 곳이 흉 결과에서 본편 길을 찾는다. 구현 task 가 흉 결과에서 본편 길을 빼면 그 시험이 red 가 된다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-016(라) 소진(409)의 남은 횟수가 계획 원문은 3 그대로이고 화면 명세 소진 상태는 0 이다 | S3 테스트 계획 | 계획 쪽에서 3 과 0 중 하나로 고친다 |

## 1. 가정·전제

- A1: 바꿀 파일이 많고 batch 가 여럿이라 이 세션이 시험 작성을 전경 subagent 다섯에 나눠 맡겼다(옛 Key 정리 하나, TC 묶음 넷). 구현 코드는 읽지 않았다.
- A2: 앞 증분 도우미(`test/acceptance/epic-20261119/support/*`, `omikuji-draw-i5/support/*`)는 import 로 재사용했다. 그 파일은 옛 Key 이름 바꾸기 외에는 바꾸지 않았다.
- A3: `stubVibrate()` 는 `test/acceptance/epic-20261119-i2/support/vibrate.ts` 에 둔다. 처음에는 `apps/web/test-support/omikuji.ts` 에 더했으나 그 경로가 이 역할의 소유 밖이라 검증이 막았다(task 명세 2절의 대비책). 그 파일은 base 와 같게 되돌렸다.
- A4: qmd MCP 가 연결에 실패해 Read 와 단일 경로 Grep 으로 조사했다.
- A5: TC-010 의 본편 길 Key 는 새 값, 옛 값(조각 이어 붙이기), 앞 증분 Key `ux.omikuji_draw_i3.02.saju_cta` 중 정확히 하나가 있으면 통과한다. 지금 앱이 본편 길을 마지막 Key 로 그려서 `baseline: green` 이 서려면 이 값이 필요했다.
- A6: TC-015~017 은 소리·진동·`callLog` 를 첫 발급 요청이 나간 시각 `t0` 부터 센다. 지금 앱이 꾹 누르는 동안에도 흔들기 소리·진동을 내기 때문이다. 소리는 무음이 아닌 재생만 센다.
- A8: TC-009 의 「오늘 해 볼 일」 글 비교는 `toContain` 이다. 화면 글이 `오늘 해 볼 일: <문구 풀 글>` 꼴이라 원문의 「같다」 를 그대로 견줄 수 없다. 단계 이름 비교도 `toContain` 이다.
- A7: TC-014·016(가)는 `t0 + 1120` 을 거쳐 `t0 + 2380` 으로 간다. 한 번에 뛰면 막대 단계 타이머가 늦게 걸려 이동이 밀린다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/epic-20261119-i2/tc-001-calm-source.test.ts` | 추가 | TC-001 |
| `test/acceptance/epic-20261119-i2/tc-002-keys-render.test.tsx` | 추가 | TC-002 |
| `test/acceptance/epic-20261119-i2/tc-003-draw-event.test.tsx` | 추가 | TC-003 |
| `test/acceptance/epic-20261119-i2/tc-004-page-view.test.tsx` | 추가 | TC-004 |
| `test/acceptance/epic-20261119-i2/tc-005-share-events.test.tsx` | 추가 | TC-005 |
| `test/acceptance/epic-20261119-i2/tc-006-event-privacy.test.tsx` | 추가 | TC-006 |
| `test/acceptance/epic-20261119-i2/tc-007-checkout-events.test.tsx` | 추가 | TC-007 |
| `test/acceptance/epic-20261119-i2/tc-008-main-path-verdict.test.ts` | 추가 | TC-008 |
| `test/acceptance/epic-20261119-i2/tc-009-hyung-result.test.tsx` | 추가 | TC-009 |
| `test/acceptance/epic-20261119-i2/tc-010-main-path-link.test.tsx` | 추가 | TC-010 |
| `test/acceptance/epic-20261119-i2/tc-011-ux-key-constants.test.ts` | 추가 | TC-011 |
| `test/acceptance/epic-20261119-i2/tc-012-no-old-keys.test.ts` | 추가 | TC-012 |
| `test/acceptance/epic-20261119-i2/tc-013-odds-gauge-baseline.test.ts` | 추가 | TC-013 |
| `test/acceptance/epic-20261119-i2/tc-014-stage-timeline.test.tsx` | 추가 | TC-014 |
| `test/acceptance/epic-20261119-i2/tc-015-effects-at-done.test.tsx` | 추가 | TC-015 |
| `test/acceptance/epic-20261119-i2/tc-016-effects-off-failure.test.tsx` | 추가 | TC-016 |
| `test/acceptance/epic-20261119-i2/tc-017-reduced-motion-effects.test.tsx` | 추가 | TC-017 |
| `test/acceptance/epic-20261119-i2/support/vibrate.ts` | 추가 | `stubVibrate()` 진동 대역. TC-015~017 이 import 한다 |
| `test/acceptance/epic-20261119/support/kit.ts`, `support/constants.ts` | 수정 | 옛 Key 를 새 접두로 이름만 바꿈 |
| `test/acceptance/epic-20261119/tc-002`·`tc-005`·`tc-009`·`tc-010`·`tc-011`·`tc-012`·`tc-014`·`tc-015`·`tc-016`·`tc-017` | 수정 | 옛 Key 이름 바꿈. tc-002·tc-017 은 흉 결과의 본편 길 기대를 0개로 |
| `test/acceptance/omikuji-draw-i2/env.test.ts`, `support/constants.ts` | 수정 | 옛 Key 이름 바꿈 |
| `test/acceptance/omikuji-draw-i3/env.test.ts`, `support/constants.ts` | 수정 | 옛 Key 이름 바꿈 |
| `test/acceptance/omikuji-draw-i3/task2-result.test.tsx` | 수정 | 흉 결과의 본편 길 기대를 0개로 |
| `test/acceptance/omikuji-draw-i4/env.test.ts`, `support/constants.ts` | 수정 | 옛 Key 이름 바꿈 |
| `test/acceptance/omikuji-draw-i5/task1-keys-verses.test.ts` | 수정 | 옛 Key 이름 바꿈 |
| `integration_test/acceptance/omikuji-draw/support/constants.ts` | 수정 | 옛 Key 머리 상수 이름 바꿈 |

## 6. 자가검증 기록

| 기준 | 결과 | 근거 |
|---|---|---|
| V1 | 통과 | 게이트 래퍼의 `corepack pnpm typecheck` 가 ok 다. 인수 시험 경로는 typecheck 범위 밖이라 새 코드의 타입은 읽어서만 확인했다 |
| V2 | 통과 | 래퍼의 `corepack pnpm test --exclude '**/acceptance/**'` 가 ok 다 |
| V3 | 통과 | `corepack pnpm test test/acceptance/epic-20261119-i2` JSON 리포트: 17건 수집, 실패 13건이 모두 `AssertionError`, 통과 넷은 004·007·010·013, skip·todo 0건, 수집 오류 0건. TC-014 는 새 Key 요소 개수 단언으로 red 다 |
| V4 | 통과 | `it` 이름 17개가 모두 `TC-epic-20261119-i2-<NNN>` 로 시작한다. 파일 머리가 001·008·011·012·013 은 `node` 이고 나머지는 `jsdom` 이다 |
| V5 | 통과 | `ux\.epic_20261119\.` 검색이 `test/`·`integration_test/` 에서 0건이다 |
| V6 | 확인 필요 | 변경 경로가 `test/`·`integration_test/` 와 이 구현 문서뿐이다(`apps/web/` 는 바꾸지 않는다). `integration_test/` 는 task 명세 V6 의 두 경로 밖이다(옛 Key 상수 한 파일) |

테스트 칸(파일과 결함 종류):

- `tc-001-calm-source.test.ts`: 소스의 음수 margin·`whitespace-nowrap` 위반을 잡는다.
- `epic-20261119-i2/tc-002-keys-render.test.tsx`: 세 화면에 레지스트리 Key 가 없으면 잡는다.
- `tc-003-draw-event.test.tsx`: `omikuji_draw` 의 시점·횟수·재방문 구분이 틀리면 잡는다.
- `tc-004-page-view.test.tsx`: 뽑기 화면 `page_view` 경로(baseline).
- `tc-005-share-events.test.tsx`: `omikuji_share` 의 방식·횟수·실패 때 0건이 틀리면 잡는다.
- `tc-006-event-privacy.test.tsx`: 허용 밖 키·값과 개인 값이 이벤트에 실리면 잡는다.
- `tc-007-checkout-events.test.tsx`: 결제 화면 이벤트(baseline).
- `tc-008-main-path-verdict.test.ts`: 흉 단계가 본편 길 참으로 나오면 잡는다.
- `tc-009-hyung-result.test.tsx`: 흉 결과 화면의 본편 길·불태우기·가격이 남으면 잡는다.
- `tc-010-main-path-link.test.tsx`: 길·보통 결과의 본편 길 이벤트(baseline).
- `tc-011-ux-key-constants.test.ts`: Key 상수·옛 이름·`MOVED_UX_KEYS` 도착 값이 틀리면 잡는다.
- `tc-012-no-old-keys.test.ts`: 소스·시험에 옛 Key 문자열이 남으면 잡는다.
- `tc-013-odds-gauge-baseline.test.ts`: 확률표·흔들기 문턱·구간 경계(baseline).
- `tc-014-stage-timeline.test.tsx`: 연출 뒤 이동 시각표(baseline 이지만 새 Key 미이동으로 red).
- `tc-015-effects-at-done.test.tsx`: 응답 직후 소리·진동·남은 횟수가 나가면 잡는다.
- `tc-016-effects-off-failure.test.tsx`: 꺼짐·오류·끊김·소진·다시 시도의 효과가 틀리면 잡는다.
- `tc-017-reduced-motion-effects.test.tsx`: 움직임 줄이기의 효과 시점이 틀리면 잡는다.
- 고친 앞 증분 시험은 새 시험이 아니라 기존 시험의 수정이다. 옛 Key 이름만 바꾼 것은 이름 바꾸기가 틀리면 그 시험이 새 Key 를 못 찾아 red 가 되는 것으로 잡는다. 이 칸은 파일마다 한 줄이다.
  - `epic-20261119/tc-002-keys-render.test.tsx`: 옛 Key 이름 바꿈과 흉 결과 본편 길 0개(소흉 화면에서 `main_path` 가 남으면 잡는다)
  - `epic-20261119/tc-005-shake-threshold.test.tsx`: 옛 Key 이름 바꿈
  - `epic-20261119/tc-009-stage-timeline.test.tsx`: 옛 Key 이름 바꿈
  - `epic-20261119/tc-010-reduced-motion.test.tsx`: 옛 Key 이름 바꿈
  - `epic-20261119/tc-011-failure-retry.test.tsx`: 옛 Key 이름 바꿈
  - `epic-20261119/tc-012-draw-event.test.tsx`: 옛 Key 이름 바꿈
  - `epic-20261119/tc-014-share-events.test.tsx`: 옛 Key 이름 바꿈
  - `epic-20261119/tc-015-saju-cta.test.tsx`: 옛 Key 이름 바꿈
  - `epic-20261119/tc-016-event-privacy.test.tsx`: 옛 Key 이름 바꿈
  - `epic-20261119/tc-017-hyung-result.test.tsx`: 옛 Key 이름 바꿈과 흉 결과 본편 길 0개
  - `omikuji-draw-i2/env.test.ts`: 옛 Key 도우미 값 이름 바꿈
  - `omikuji-draw-i3/env.test.ts`: 옛 Key 도우미 값 이름 바꿈
  - `omikuji-draw-i3/task2-result.test.tsx`: 흉 결과 본편 길 0개
  - `omikuji-draw-i4/env.test.ts`: 옛 Key 도우미 값 이름 바꿈
  - `omikuji-draw-i5/task1-keys-verses.test.ts`: 옛 Key 이름 바꿈과 `MOVED_UX_KEYS` 단추 짝의 도착 값을 현재(새 접두) 단추 Key 로 고침(TC-011(5)가 모든 `to` 를 새 목록 안으로 요구해서 옛 도착 값과 서로 막는다)

게이트: `GATE_VERIFY_RESULT=green checks=5 sha=f259954b`(설치·단위 테스트·타입 검사·린트·빌드).

## 7. 발견 목록

- 시험 도우미 경로: `apps/web/test-support/omikuji.ts` 는 QA 소유 밖이라 `stubVibrate()` 를 `test/acceptance/epic-20261119-i2/support/vibrate.ts` 에 두었다. 구현 task 가 도우미를 `test-support` 로 올리고 싶으면 그 쪽에서 옮긴다.
- 계획 불일치: TC-016(라) 소진(409)의 남은 횟수가 계획 원문은 3 이고 화면 명세는 0 이며 지금 앱도 0 이다. 시험은 이 숫자를 견주지 않고 효과 0·이동 0·소진 안내만 견준다.
- 앱 Key 가 아직 옛 값이다: 뽑기 화면에 앞 증분 Key 여섯이 남아 있고 본편 길은 `ux.omikuji_draw_i3.02.saju_cta` 로 그려진다. 앞 에픽의 이름 바꾸기가 앱에 다 들어가지 않았다. TC-002·003·005·006·009·011·014~017 이 이 때문에 red 다.
- 앞 증분 시험 다섯 곳이 흉 결과에서 본편 길을 찾는다. 이 시험 task 는 네 갈래 밖이라 고치지 않았다. 흉 결과에서 본편 길을 빼면 red 가 된다.
  - `omikuji-draw-i3/task3-events.test.tsx`: 중흉 결과로 줄 161·235·333 이 본편 길을 찾는다.
  - `omikuji-draw-i4/task3-events.test.tsx`: 중흉 결과로 줄 221·262 가 본편 길을 찾는다.
  - 이벤트 시험이라 0개로 바꾸면 뜻이 사라진다. 단계를 길·보통으로 바꾸는 쪽이 맞다.
- 응답 뒤 `router.replace` 를 기대하는 앞 증분 시험은 연출 시간을 앞당기는지 하나씩 확인하지 못했다(`omikuji-draw/task1-draw-panel.test.tsx`·`omikuji-draw-i3/task2-draw-panel.test.tsx`·`omikuji-draw-i4/task3-events.test.tsx`·`task3-sound.test.tsx`·`omikuji-draw-i5/support/tc4to9.ts`·`task2-sound.test.tsx`). 지금 앱은 연출 뒤에 이동하므로 지금은 통과한다고 본다.
- `apps/web` 안의 시험(`components/omikuji/__tests__/draw-panel-sound-slot.test.tsx`·`sound-toggle.test.tsx`, `test-support/__tests__/omikuji-i5-exports.test.ts`)에 옛 Key 문자열이 7건 남는다. 구현 task 가 고쳐야 TC-012 가 선다.
- `MOVED_UX_KEYS` 를 새 32쌍으로 바꾸면 `omikuji-i5-exports.test.ts` 의 기대값과 부딪친다. TC-011(5) 이 모든 항목의 도착 값을 보기 때문에 구현 task 가 두 시험을 함께 고친다.
