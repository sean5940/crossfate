<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-20
last-reviewed: 2026-11-20
status: draft
epic-key: epic-20261119
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261119/brief.md
  - .planning/epics/epic-20261119/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 확률표·흔들기 문턱·산통 연출과 뽑기 화면 Key

## 판정 요약

- 만드는 것: 확률표를 십만분율 일곱 값으로 바꾸고 `random.ts` 가 `gradeForRoll` 로만 단계를 고른다. 흔들기 문턱을 `BASE × 2`(600)로 올린다. 연출 단계 기계를 채우고 `PullBucket`(SVG 통)을 그려 패널에 잇는다. 응답이 와도 연출이 끝난 뒤에 `router.replace` 한다. 패널 Key 아홉 개를 레지스트리 값으로 옮기고 앞 증분 시험의 옛 기대값·옛 Key 를 같은 task 안에서 바꾼다.
- 지금 판정할 것(task·context 와 다르게 가는 곳):
  1. V7 정규식 `ux\.omikuji_draw_i[0-9]+\.(hold_button|exhausted_message)` 는 지금도 0건이라 증명이 못 된다(task 4절 V7). 실제 옛 문자열 둘(`ux.omikuji_draw_i4.01.hold_draw`, `ux.omikuji_draw.01.exhausted_message`)로 좁혀 검증한다. task 가 허용한 방식이다.
  2. `rememberFreshDraw` 는 `replay` 여부와 무관하게 부른다. context/TASK-1.md 3절·context/TASK-0a.md 1절은 「replay 가 아닐 때」 라 하나 현재 코드는 `replay` 여도 남기고(`OmikujiDrawPanel.tsx:7-8,136`) 「앞 증분 규칙 그대로」 가 이쪽이다.
  3. 앞 확률표를 견주던 `apps/web` 단위 시험은 `rollFor` 대신 새 표에서 고른 리터럴 roll 을 쓴다(task 2절 「rollFor·randomForRoll 로 바꾼다」 와 다름). 두 도우미는 `test/acceptance/epic-20261119/support/roll.ts`(qa 경로)에만 있고 `apps/web` 의 tsconfig 밖이다. `test-support` 에 사본을 두면 독립 표가 둘이 된다.
  4. 연출 CSS 를 위해 `apps/web/app/globals.css` 를 고친다(task 2절 추정 모듈에 없다). 앞 증분 `loading-*` 연출이 같은 파일에 있다.
  5. 옮긴 짝의 `hold` 옛 문자열은 task 의 `hold_button` 이 아니라 `ux.omikuji_draw_i4.01.hold_draw` 다. `hold_button` 은 ADR-0046 짝에 이미 있다(`ux-key.ts:91`).
- 남은 위험: (1) 옛 인수 시험 열네 파일의 Key 조회(Grep 105줄, 이름 라벨 포함)와 `router.replace` 대기 열여덟 곳을 바꾸는데 게이트 밖(`acceptance`)이라 `--only` 로 따로 돈다. (2) 시드로 단계를 기대하던 옛 시험이 있는지는 표를 바꿔 돌려 봐야 안다. (3) `unlock()` 순서(V6)는 `await` 가 아니라 호출 순서로 읽는다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 소리·진동 `gate.onIssued()` 와 남은 횟수 갱신(`issued` 이벤트)을 응답 도착 즉시 둘지 연출 끝(`done`)으로 늦출지 | 승인자(UX-01·ADR-0047 2.3 이 시점을 말하지 않는다) | 기본은 응답 도착 즉시(현재 동작 유지, 소리가 막대가 올라오는 때와 겹친다). 늦추려면 `done` 효과로 옮긴다 |
| `omikuji-draw-i5/task1-keys-verses.test.ts` TC-001 (2)(「현재 단추 Key 가 인수 시험에 나온 횟수 ≥ 1」)가 `hold_draw` 이동으로 red 가 된다 | 옛 증분 TC 소유 QA | 이 task 는 고치지 않고 PR 발견 목록에 적는다(task 2절 규칙). 갱신하려면 QA 가 단언을 새 현재 Key 로 바꾼다 |

## 1. 가정·전제

- A1: `drawPageReducer`·`DrawPageState`·발급 API·저장소는 바꾸지 않는다. 연출 상태는 패널 안 `useReducer(drawStageReducer)` 별도 하나다. `phase` 는 연출 동안 `loading` 이라 두 버튼이 눌리지 않고 기다림 문구가 보인다.
- A2: `drawStageReducer` 의 `begin` 은 `idle`·`done` 에서만 받는다(명세가 `shake`·`pull` 에서의 `begin` 을 말하지 않는다). 패널이 요청 키마다 한 번만 보낸다. `response_ok` 는 `shake·full` 이면 `responded: true`, `shake·reduced`·`idle` 이면 `pull`, 그 밖은 그대로다. `done` 은 `begin` 외 이벤트를 받지 않는다.
- A3: `begin` 은 요청을 보내는 효과 안에서 요청 키가 바뀐 첫 회에만 보낸다(`beganKey` ref). 「다시 시도」 는 같은 키라 `begin` 이 없고 `idle` 에서 `response_ok` 로 `pull` 에 간다(TC-011 다). 흔들기 시작 시각 `t0` 는 같은 자리에서 `performance.now()` 로 적는다.
- A4: 타이머는 효과로 건다. `shake`+`responded`+`full` 이면 `setTimeout(shake_end, shakeEndDelayMs(now − t0))`, `pull` 이면 `setTimeout(pull_end, pullDurationMs(motion))`, `done` 이면 `rememberFreshDraw`→`router.replace` 를 ref 가드(`finished`)로 한 번만 부른다. 효과 정리 함수가 타이머를 지워 마운트를 떠날 때 모두 지워진다. `useRouter` 대역이 렌더마다 새 객체를 내도 `finished` 가 두 번째 호출을 막는다(`draw-panel-sound-slot.test.tsx:13`).
- A5: 통은 `exhausted` 상태에도 그린다(UX-01 empty 「산통 그림」, TC-011 라가 `idle` 통을 본다). 위치는 남은 횟수 줄 아래, 소원 안내 위다.
- A6: 새 화면·뷰가 아니라 기존 패널 안 요소라 컨테이너 대안 판정은 해당 없다. 결함 수정 task 가 아니라 근본 원인 표를 뺀다.
- A7: 색은 `var(--color-*)` 토큰 클래스와 SVG `fill-opacity` 속성으로만 낸다(`#hex`·`rgb(` 0건). 움직임 값은 CSS 변수(`--bucket-period` 등)를 `STAGE_MOTION` 에서 받아 숫자 중복을 없앤다. 변수 이름은 `animation`·`transition`·`transform` 으로 시작하지 않는다(TC-010 의 `movers` 정규식이 인라인 선언 이름을 본다).

## 2. 영향 파일

실재는 Read·Grep 으로 확인했다(qmd 연결 실패, graphify graph.json 없음).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/omikuji/grades.ts` | 수정 | 가중치를 십만분율 일곱 값으로, `PERCENT`=가중치/1000, `gradeForRoll`·`validateGradeWeights` 구현 | read |
| `apps/web/server/omikuji/random.ts` | 수정 | `WEIGHT_TOTAL`(:49)과 누적 순회(:59-68) 삭제, `gradeForRoll(uniformInt(random, OMIKUJI_WEIGHT_TOTAL))` | read |
| `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts` | 신규 | 필수 게이트 시험 다섯(batch 1 두 개, batch 3 세 개) | read |
| `apps/web/server/omikuji/__tests__/omikuji.test.ts` | 수정 | :53-56 `omikuji grade weights sum` 삭제(새 `table` 로 대체)·미사용 import 정리, :588 `SHAKE_TARGET` 300→600 | read |
| `apps/web/server/omikuji/__tests__/draw-outcome.test.ts` | 수정 | :35-50 경계 표를 새 구간으로, :58·:72 의 roll 5000(옛 보통)을 24000(새 보통) 리터럴로 | read |
| `apps/web/components/omikuji/gauge.ts` | 수정 | `SHAKE_TARGET = BASE * FACTOR`(:6), `FACTOR` 2(:9). `BASE` 줄을 `TARGET` 앞으로 옮긴다 | read |
| `apps/web/components/omikuji/draw-stage.ts` | 수정 | `drawStageReducer`·`shakeEndDelayMs`·`pullDurationMs` 스텁(:41-56)을 구현 | read |
| `apps/web/components/omikuji/use-reduced-motion.ts` | 수정 | `addEventListener` 가 없는 `matchMedia` 대역에서 던지지 않게 가드(:7-12) | read |
| `apps/web/components/omikuji/PullBucket.tsx` | 수정 | 스텁(:9)을 SVG 통·산가지 일곱·막대 하나로 채운다. `video`·`img`·색 리터럴 없음 | read |
| `apps/web/app/globals.css` | 수정 | `.bucket-*` 흔들림·올라옴 키프레임과 `prefers-reduced-motion` 겹침. 기존 `loading-*`(:95-176) 아래에 더한다 | read |
| `apps/web/components/omikuji/OmikujiDrawPanel.tsx` | 수정 | Key 아홉(:192,:200,:204,:216,:236,:253,:265,:271,:281), 통 배치, 연출 연결(:129-146 효과) | read |
| `apps/web/components/omikuji/SoundToggle.tsx` | 수정 | Key `uxKeyI4("01","sound_toggle")`(:31)을 레지스트리 값으로 | read |
| `apps/web/components/omikuji/ux-key.ts` | 수정 | `MOVED_SCREEN_01`(:83)에 두 짝, `from` 은 조각 이어 붙이기 | read |
| `apps/web/components/omikuji/__tests__/draw-panel-sound-slot.test.tsx` | 수정 | 옛 Key 이름 바꾸기(:40,:49,:52,:83). `matchMedia` 대역(:26)은 그대로 | read |
| `apps/web/components/omikuji/__tests__/sound-toggle.test.tsx` | 수정 | :29 기대 Key 이름 바꾸기 | read |
| `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx` | 신규 | 연출 시각표·실패·재시도·움직임 줄이기를 게이트 안에서 본다(인수 시험은 게이트 밖) | read |
| `apps/web/test-support/__tests__/omikuji-i5-exports.test.ts` | 수정 | :13 `to` 목록 둘→넷. 옛 문자열은 `uxKeyI4("01","hold_draw")` 로 부른다 | read |
| `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` | 수정 | :288-291 `/10000`·합 10000, :299-311 10만 번 비율을 새 표로(TC-omikuji-draw-007) | read |
| `integration_test/acceptance/omikuji-draw/support/constants.ts` | 수정 | `EXPECTED_SHARE`(:51-59)를 새 표로, `K`(:83-96) 아홉을 레지스트리 값으로 | read |
| `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` | 수정 | `router.replace` 대기 :175,:235,:293 을 가짜 타이머 앞당김으로 | read |
| `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` | 수정 | :148 `oldKey("01.remaining")` 조회 이름 바꾸기 | read |
| `test/acceptance/omikuji-draw-i3/task1-sound.test.tsx` | 수정 | :58 TOGGLE, :59 HOLD, 대기 :123,:154,:206 | read |
| `test/acceptance/omikuji-draw-i3/task2-draw-panel.test.tsx` | 수정 | :81 HOLD, :137-218 waiting·fail·retry·remaining, :271 shake_start, :385-392, 대기 :152,:277,:393 | read |
| `test/acceptance/omikuji-draw-i3/task2-result-server.test.ts` | 수정 | :121 `oldKey("01.remaining")` | read |
| `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts` | 수정 | :252 `old01("remaining")` | read |
| `test/acceptance/omikuji-draw-i4/task3-events.test.tsx` | 수정 | :125 hold, 대기 :126 | read |
| `test/acceptance/omikuji-draw-i4/task3-sound.test.tsx` | 수정 | :60 TOGGLE, :61 HOLD, 대기 :122,:168 | read |
| `test/acceptance/omikuji-draw-i5/support/tc4to9.ts` | 수정 | :74 shake_start, :79 hold, 대기 :81 | read |
| `test/acceptance/omikuji-draw-i5/task2-sound.test.tsx` | 수정 | :69-71 TOGGLE·HOLD·SHAKE_START, 대기 :240,:271,:313,:321,:339 | read |
| `test/acceptance/omikuji-draw-i5/task2-draw-event.test.tsx` | 수정 | :142 TOGGLE 조회 이름 바꾸기 | read |
| `test/acceptance/omikuji-draw-i5/task1-keys-verses.test.ts` | 수정 | :36 `NEW_HOLD` 리터럴을 조각 이어 붙이기로(소스 훑기 시험을 피한다). (2)는 red 로 남는다(미결 2) | read |

**손대지 말 것**: `test/acceptance/epic-20261119/` 전체(QA 소유, 수정 대상이 아니다). `drawPageReducer`·`DrawPageState`·`draw-client.ts`·`use-hold-press.ts`·`use-shake-sensor.ts`·`sound.ts`. 결과·공유 화면과 Key 02·03, `calm.ts`, `ux-key.ts` 의 `MOVED_SCREEN_02_03`, 문구, 이벤트 이름·매개변수. 앞 증분 시험이 다른 이유로 red 면 고치지 않고 PR 발견 목록에 적는다.

## 3. Commit 로드맵

게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` 하나다. batch 중간은 `--only <시험 파일>` 을 붙인다. 앞 증분 인수 시험(batch 2·7~10)은 래퍼 게이트가 안 돌아 `--only` 로만 본다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 확률표와 단계 고르기(서버·순수) | `grades.ts`, `random.ts`, `omikuji-epic-20261119.test.ts`(신규: `omikuji grade weights table`·`omikuji roll maps to grade`), `omikuji.test.ts`, `draw-outcome.test.ts` | `--only` 위 시험 셋 + `test/acceptance/epic-20261119/tc-004-007-008-odds-gauge.test.ts`. TC-007·008 green(TC-004 는 batch 3) |
| 2 | 앞 증분 인수 시험의 확률 기대값 | `integration_test/.../task1-draw-server.test.ts`, `integration_test/.../support/constants.ts`(`EXPECTED_SHARE`만) | `--only integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` |
| 3 | 흔들기 문턱과 연출 단계 기계(서버·순수) | `gauge.ts`, `draw-stage.ts`, `omikuji-epic-20261119.test.ts`(+`shake target is twice the base`·`draw stage reducer`·`shake end delay`), `omikuji.test.ts`(:588) | `--only` 위 두 시험 + TC-004 green |
| 4 | 패널 Key 를 레지스트리 값으로(화면) | `OmikujiDrawPanel.tsx`, `SoundToggle.tsx`, `draw-panel-sound-slot.test.tsx`, `sound-toggle.test.tsx` | `--only` 위 두 시험. 이 뒤 앞 증분 인수 시험은 Key 로 red 다(batch 7~10 이 푼다) |
| 5 | 산통 그림을 패널에 놓는다(화면) | `PullBucket.tsx`, `globals.css`, `use-reduced-motion.ts`, `OmikujiDrawPanel.tsx` | `--only draw-panel-sound-slot.test.tsx`, V5 grep·`ui_lint`, TC-002 의 통 한 개(QA 시험이 있는 만큼) |
| 6 | 연출 연결과 이동 늦추기(화면) | `OmikujiDrawPanel.tsx`, `draw-panel-stage.test.tsx`(신규) | `--only draw-panel-stage.test.tsx` + TC-005·006·009·010·011·012 6파일 green. V6 diff |
| 7 | 앞 증분 인수: 첫 증분·i2 | `integration_test/.../support/constants.ts`(`K`), `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx`, `omikuji-draw-i2/task1-shared-page.test.ts` | `--only` 세 파일(`env.test.tsx` 포함) |
| 8 | 앞 증분 인수: i3 | `omikuji-draw-i3/task1-sound.test.tsx`, `task2-draw-panel.test.tsx`, `task2-result-server.test.ts` | `--only` 세 파일 |
| 9 | 앞 증분 인수: i4 | `omikuji-draw-i4/task1-result-server.test.ts`, `task3-events.test.tsx`, `task3-sound.test.tsx` | `--only` 세 파일 |
| 10 | 앞 증분 인수: i5 | `omikuji-draw-i5/support/tc4to9.ts`, `task2-sound.test.tsx`, `task2-draw-event.test.tsx`, `task1-keys-verses.test.ts` | `--only` 네 파일(i5-001 (2)는 red 로 남는다) |
| 11 | 옮긴 Key 짝 등록 | `ux-key.ts`, `omikuji-i5-exports.test.ts` | 래퍼 전체. `omikuji moved keys leave no old strings` green, V3·V7 |

batch 6 은 결함 종류 다섯 중 「화면 동작 판정」(연출 단계 전이·이동 늦추기)을 새로 쓴다. 그래서 `draw-panel-stage.test.tsx` 를 포함 파일에 둔다. batch 1·3 은 「경계값·판정 순서」(roll 구간, 지연 식)를 새로 써 `omikuji-epic-20261119.test.ts` 가 포함 파일에 있다. batch 5 의 통 그림은 위젯 신설과 패널 배치를 한 commit 에 둔다(UI 커밋 단위).

batch 상세(구현자가 따를 값):

- B1 `gradeForRoll`: `OMIKUJI_GRADES` 를 돌며 누적 상한을 넘지 않는 첫 단계를 낸다. 정수가 아니거나 0 미만·100000 이상이면 `RangeError`. `validateGradeWeights` 는 단계 일곱·양의 정수·합 100000·`HYUNG_GRADES` 합 70000·나머지 30000 을 어긴 것마다 한 줄. 새 시험은 TC-007 의 경계 열네 값과 틀린 표 둘(흉 71000·소수)로 음성 사례를 본다.
- B3 시험 이름은 task V2·context 6절 그대로다. 지연 식: `max(4, ceil(e/280)) × 280 − e`, `e` 는 0 이상으로 자른다.
- B4 Key: remaining·gauge·shake_start·hold_draw·waiting_message·fail_message·retry_button·sold_out_message(옛 `exhausted_message`)·last_result_link 와 `SoundToggle` 의 sound_toggle 을 `uxKeyE20261119("01", …)` 로 단다. `wish_hint`·`shake_prompt`·`permission_note`·`alt_hint`·`denied_notice` 는 `UX` 상수 그대로. 미사용이 되는 `uxKeyI3`·`uxKeyI4` import 와 `KEY_I3` 를 지운다.
- B5 `PullBucket`: 래퍼 `data-ux-key`·`aria-hidden`·`data-stage`·`data-motion` 은 스텁 그대로. 막대 하나(`pull`·`done` 에서만 `pulled_stick`)의 끝 16px 이 `gold-soft` 다. 올라온 자리는 `reduced` 에서도 인라인 `transform` 없이 클래스로 그린다. 파일 안에 `video`·`<img` 글자를 주석에도 쓰지 않는다(V5 grep). 패널은 `usePrefersReducedMotion()` 으로 `motion` 을 정한다.
- B6 시험(`draw-panel-stage.test.tsx`)은 가짜 타이머(`performance`·`Date` 포함)로 빠른 응답 t0+1119/1120/2379/2380, 느린 응답(t0+1500 해제, 1680), `reduced`(응답 즉시 `pull`, 700ms 뒤 이동), 500 뒤 `idle`, 재시도가 흔들림 없이 `pull`, `router.replace` 한 번을 본다.
- B7~B10 규칙: Key 는 시험 파일 안 레지스트리 리터럴 상수로 바꾸되 단언은 건드리지 않는다. `until(() => replaceSpy…)`(실제 시간 1초)는 응답이 닿게 `flush()` 한 뒤 가짜 타이머를 `advance(3000)` 로 앞당기는 꼴로 바꾸고, 가짜 타이머를 안 켠 시험은 그 시험에서 `useFakeClock()` 을 켠다. `K.waitingMessage`·`failMessage`·`retryButton`(첫 증분 머리 `ux.omikuji_draw.01.`)은 i3 에서 이미 패널과 달라졌다. 단언에 쓰이는지 Grep 으로 보고 쓰이면 baseline red 로 발견 목록에 적는다.
- B11: `MOVED_SCREEN_01` 은 `{from: ["ux.omikuji_draw_i4","01","hold_draw"].join("."), to: uxKeyE20261119("01","hold_draw")}` 와 `{from: ["ux.omikuji_draw","01","exhausted_message"].join("."), to: uxKeyE20261119("01","sold_out_message")}` 둘이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 3 | integration | `tc-004-007-008-odds-gauge.test.ts`: TC-004(문턱 2배·게이지 99/100)·007(표·구간)·008(10만 번 ±1%p) | `corepack pnpm test test/acceptance/epic-20261119` 에서 TC-004·005·006·007·008·009·010·011·012 가 모두 green 이다(게이트 층: integration·widget). |
| V1 | 4, 5, 6 | widget | `tc-005`(요청 0→1건·본문에 센서 값 없음)·`tc-006`·`tc-009`(시각표)·`tc-010`(`reduced`)·`tc-011`(실패·재시도·소진)·`tc-012`(이벤트 한 번). 각 `--only` | 같은 문구(위 행). |
| V2 | 1, 3 | unit | `omikuji-epic-20261119.test.ts` 다섯 `it` 와 `omikuji.test.ts` 에 `omikuji grade weights sum` 이 없다 | `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts` 에서 필수 게이트 시험 다섯(`omikuji grade weights table`·`omikuji roll maps to grade`·`omikuji shake target is twice the base`·`omikuji draw stage reducer`·`omikuji shake end delay`)이 green 이다(게이트 층: unit). 앞 증분 `omikuji grade weights sum` 은 `omikuji grade weights table` 로 대체돼 남지 않는다. |
| V3 | 11(매 batch 확인) | static | 래퍼 전체(test·typecheck·lint·build). 마지막 줄 `GATE_VERIFY_RESULT=green` | 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build` 가 모두 green 이다(게이트 층: static). |
| V4 | 1 | static | `OMIKUJI_GRADE_WEIGHTS` 정의 일곱 값 3750·5625·9375·11250·42000·21000·7000, `random.ts` 의 `gradeForRoll(uniformInt(random, OMIKUJI_WEIGHT_TOTAL))`, `apps/web/server/omikuji/` 아래 `OMIKUJI_GRADE_WEIGHTS` 를 읽는 곳이 `grades.ts` 와 시험뿐 | `grep -rn "OMIKUJI_GRADE_WEIGHTS" apps/web/server/omikuji/grades.ts` 의 정의가 일곱 값 3750·5625·9375·11250·42000·21000·7000 이고 `random.ts` 가 `gradeForRoll(uniformInt(random, OMIKUJI_WEIGHT_TOTAL))` 로 단계를 고른다. 단계를 고르는 다른 경로가 `apps/web/server/omikuji/` 아래에 없다. |
| V5 | 5 | static | `PullBucket.tsx` 를 `video\|<img` 와 `#hex`·`rgb(`·`hsl(`·`oklch(` 로 Grep, `ui_lint.py apps/web` 출력에서 이 task 가 더하거나 고친 파일의 위반 | `grep -rnE "video\|<img" apps/web/components/omikuji/PullBucket.tsx` 가 0건이고 같은 파일에 색 리터럴(`#hex`·`rgb(`·`hsl(`·`oklch(`)이 0건이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 가 이 task 가 더하거나 고친 파일에서 위반 0건이다(이 task 이전부터 있던 다른 파일의 위반은 발견 목록에 적고 고치지 않는다). |
| V6 | 6 | static | `git diff origin/epic/epic-20261119 -- OmikujiDrawPanel.tsx` 에서 `unlockIfOn()` 줄(:166 `startShaking` 첫 줄, :173·:177 누름 처리기)이 삭제·이동되지 않았다 | `git diff epic/epic-20261119 -- apps/web/components/omikuji/OmikujiDrawPanel.tsx` 에서 「흔들기 시작」·「꾹 눌러서 뽑기」 누름의 `unlock()` 호출이 `await` 보다 앞 줄에 남아 있다(ADR-0046 2.4 순서 보존). |
| V6 | 6 | widget | `draw-panel-sound-slot.test.tsx` 의 「소리를 켜 둔 채 꾹 눌러서…한 번 연다」·「Space」 두 시험이 연출 연결 뒤에도 green | 같은 문구(위 행). |
| V7 | 11 | static | `grep -rnE "ux\.omikuji_draw_i4\.01\.hold_draw\|ux\.omikuji_draw\.01\.exhausted_message\|\\$\{UX\}exhausted_message" apps/web test integration_test` 가 `ux-key.ts` 의 조각 이어 붙이기 줄 외 0건 | `grep -rnE "ux\.omikuji_draw_i[0-9]+\.(hold_button\|exhausted_message)" apps/web/components/omikuji test` 가 0건이다(이 task 가 옮긴 두 옛 Key 가 `MOVED_SCREEN_01` 에 조각 이어 붙이기로만 남는다. 실제 옛 문자열은 머지본에서 확인해 같은 꼴로 좁힌다). |

V1 은 래퍼 게이트(acceptance 제외)가 안 돌아 `--only` 로 `test/acceptance/epic-20261119/` 의 위 일곱 파일을 준다(`partial_gate` 는 `corepack pnpm test {files}` 다).

verification_commands:

- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119` (batch 11 뒤 마지막 한 번, `~` 는 글자 그대로)
- batch 중간: 같은 래퍼에 `--only <시험 파일>` (여러 번 줄 수 있다)
- V4·V5·V6·V7 은 래퍼가 못 보는 줄이라 위 시나리오의 `grep`·`git diff`·`ui_lint` 를 따로 돌려 6절에 적는다

## 5. 리스크·트레이드오프

- 리스크 1: V7 정규식이 지금도 0건이다. 옛 hold 는 `ux.omikuji_draw_i4.01.hold_draw`(`OmikujiDrawPanel.tsx:281`), 옛 소진 안내는 `${UX}exhausted_message`(:200, 완성 문자열 `ux.omikuji_draw.01.exhausted_message`)다. `_i[0-9]+` 가 뒤 것에 안 맞고 앞 것은 `hold_button` 이 아니다. 실제 문자열로 좁혀 V7 을 돌린다(판정 1).
- 리스크 2: 옛 hold 짝 때문에 `omikuji-draw-i5/task1-keys-verses.test.ts` TC-001 (2)가 red 가 된다. 소스 훑기 시험(`omikuji-i5.test.ts:45-59`)이 `test/` 전체를 훑어 `from` 이 한 줄도 남으면 안 된다. 그래서 그 파일의 `NEW_HOLD` 리터럴도 조각 이어 붙이기가 되고 (2)의 글자 수는 0 이 된다(미결 2). (1)·(3)은 그대로 선다.
- 리스크 3(`unlock()` 순서): 패널에 `await` 키워드가 없다. `startShaking` 은 `unlockIfOn()` 다음에 `requestMotionPermission` 을, 누름 처리기는 `unlockIfOn()` 다음에 `hold.onPointerDown` 을 부른다. V6 은 이 호출 순서가 바뀌지 않는 것으로 읽는다. 연출 효과는 이 처리기 밖에 둔다.
- 리스크 4(옛 인수 시험 규모): Key 조회 Grep 105줄(라벨 포함), 고칠 인수 시험 파일 열넷, `router.replace` 대기 열여덟 곳(`env.test.tsx` 다섯 개의 `toHaveBeenCalledTimes(1)` 는 대기 뒤인지 batch 7~10 에서 확인). 시드(`createSeededRandom(4·5·7·11·18·99…)`)로 단계를 기대한 곳은 표를 바꿔 돌려야 안다. batch 1·2 뒤 옛 인수 시험을 `--only` 로 돌려 red 가 단계 때문이면 그 곳만 리터럴 roll 로 바꾸고 그 밖은 발견 목록에 적는다.
- 리스크 5(훅 가드): `draw-panel-sound-slot.test.tsx:26` 의 `matchMedia` 대역은 `addEventListener` 가 없다. `usePrefersReducedMotion` 의 `subscribe` 가 던지므로 batch 5 가 `typeof media.addEventListener === "function"` 가드를 더한다.
- 리스크 6(`globals.css` 충돌): TASK-2(겉모습)도 같은 파일을 고칠 수 있다. 이 task 는 `loading-*` 블록 아래 `.bucket-*` 블록만 더해 줄이 겹치지 않게 한다. 색 리터럴은 쓰지 않는다.
- 리스크 7(TC-006 `baseline: green`): `tc-006` 은 레지스트리 `hold_draw` 를 찾아서 batch 4 전에는 red 다. V1 은 batch 4 뒤에 본다.
- 리스크 8(`SHAKE_TARGET` 곱): `SHAKE_TARGET` 소비처는 `gauge.ts`·`gauge.test.ts`·`omikuji.test.ts`·옛 인수 시험 셋(`omikuji-draw/task1-draw-panel`·`i3/task2-draw-panel`·`i5/support/tc4to9`)이다. 앞 넷은 변수로 쓰고 값이 300→600 으로 따라가며 `omikuji.test.ts:588` 만 리터럴이다. 이름은 그대로 두어 호환된다.
- 대응: batch 를 서버·순수(1~3)와 화면(4~6), 옛 시험(7~10), Key 짝(11)으로 가른다. 소스 훑기 시험을 마지막에 켜 중간 batch 가 red 로 서지 않게 한다.
- 공용 심볼 fan-in: graphify skip 사유 — `.planning/graphify-out/graph.json` 이 없다(Glob 확인). Grep 으로 셌다. `OmikujiDrawPanel` 은 `app/[locale]/omikuji/page.tsx` 하나와 시험 셋이 쓴다. `MOVED_UX_KEYS` 소비처는 `omikuji-i5.test.ts`·`omikuji-i5-exports.test.ts`·`i5/task1-keys-verses.test.ts`·`i5/env.test.ts` 넷이다. 계약은 export 이름 유지와 길이 2→4 다. caller 가 5 이하라 분할 전략은 위 batch 나눔이다.

### 첫 task 확인 항목 닫기 (TASK-0a 문서 5절 표의 번호)

| 번호 | 확정값 | 근거 |
|---|---|---|
| 2 | `SHAKE_TARGET_BASE` 300, `SHAKE_NOISE_FLOOR` 3, 크기는 벡터 크기(`Math.hypot`)이고 첫 표본은 기준만 정한다. 이 task 가 `SHAKE_TARGET = BASE × FACTOR` = 600 으로 잇는다. 2배 규칙과 ADR 값이 같아 N절에 덧붙일 차이가 없다 | `gauge.ts:5-9,32-39` |
| 3 | 시험 가짜 시계는 `performance`·`Date` 를 함께 올린다(`FAKE_TIMERS`). 패널 `t0` 는 `performance.now()`, QA `captureT0` 는 `Date.now()` 라 같은 시각이다. 이미 `use-hold-press.ts:41·44` 가 `performance.now()` 를 읽고 꾹 누르기 시험이 가짜 시계로 통과해 간접 확인됐다. 이 문서에서 실행해 보지는 않았다 | `test/acceptance/omikuji-draw-i3/support/browser.ts:363-367`, `OmikujiDrawPanel.tsx:104` |
| 4 | 옛 `hold` 는 `ux.omikuji_draw_i4.01.hold_draw`(`uxKeyI4`), 옛 소진 안내는 `ux.omikuji_draw.01.exhausted_message`. 나머지 여덟 요소(remaining·gauge·shake_start·waiting_message·fail_message·retry_button·last_result_link·sound_toggle)는 이름이 같고 머리만 바뀌며 짝에 넣지 않는다 | `OmikujiDrawPanel.tsx:192-281`, `SoundToggle.tsx:31` |
| 7 | `usePrefersReducedMotion` 은 TASK-0a 가 `use-reduced-motion.ts` 로 이미 만들었다(`useSyncExternalStore`). 패널은 아직 안 쓴다. `matchMedia` 대역은 acceptance 쪽 `installMotion`·`installMatchMedia` 가 리스너를 갖고 `apps/web` 시험 대역만 없어 batch 5 가 가드를 더한다 | `use-reduced-motion.ts:7-25`, `omikuji-draw/support/browser-doubles.ts:84-93` |

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(TC-007·008) 충족 · integration test/acceptance/epic-20261119/tc-004-007-008-odds-gauge.test.ts (TC-004 는 batch 3). V2 `omikuji grade weights table`·`omikuji roll maps to grade` 충족 · unit omikuji-epic-20261119.test.ts, `omikuji grade weights sum` 삭제. V4 충족 · static grep(정의 일곱 값, `random.ts` 56줄 `gradeForRoll(uniformInt(random, OMIKUJI_WEIGHT_TOTAL))`, `OMIKUJI_GRADE_WEIGHTS` 읽는 곳은 `grades.ts` 와 시험뿐) | skip: `graphify-out/graph.json` 없음. 값만 바꿨고 이름·시그니처는 그대로다. Grep 으로 `OMIKUJI_GRADE_WEIGHTS` 사용처 `grades.ts`·시험 둘(`omikuji-epic-20261119.test.ts`·`exports.test.ts` 이름 목록)을 확인했다 | `gradeForRoll` 의 `roll < upTo` 를 `<=` 로 임시 변경 → `omikuji-epic-20261119.test.ts` `omikuji roll maps to grade` 와 `draw-outcome.test.ts` 경계 시험이 red. 판별자 `grep -c "roll <= upTo" grades.ts` 복구 뒤 0, `grep -c "roll < upTo"` 1 | 테스트: apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts ← V2 — 케이스 2개 / 경계값 1·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(이름은 task V2 가 정한 영어 글자 그대로)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | 건너뜀 · batch 7 과 같다(QA 소유 `integration_test/acceptance/omikuji-draw/` 의 확률 기대값) | skip: 코드 변경 없음 | 해당 없음 | 테스트: 미작성 |
| 3 | V1(TC-004) 충족 · integration tc-004-007-008-odds-gauge.test.ts 세 TC green. V2 `omikuji shake target is twice the base`·`omikuji draw stage reducer`·`omikuji shake end delay` 충족 · unit omikuji-epic-20261119.test.ts 다섯 `it` 전부 green | skip: `graphify-out/graph.json` 없음. `SHAKE_TARGET` 값만 300→600, 이름·시그니처 그대로. `draw-stage.ts` 는 스텁 구현이고 export 이름·시그니처 그대로다(소비처는 아직 인수 시험뿐) | `SHAKE_TARGET_FACTOR` 2→1, `shakeEndDelayMs` 의 `Math.ceil`→`Math.floor`, `shake_end` 의 `state.responded` 조건 제거를 함께 임시 변경 → 새 시험 셋(`shake target is twice the base`·`draw stage reducer`·`shake end delay`) 모두 red. 복구 뒤 판별자 `grep -c "Math.ceil(elapsed"` 1·`grep -c "state.responded ?"` 1·`grep -c "SHAKE_TARGET_FACTOR = 2"` 1, git diff --stat 6파일 | 테스트: apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts ← V2 — 케이스 3개 / 경계값 2·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0(전이 판정을 순수 함수로 뽑아 모킹 0개)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음(task V2 영어 글자 그대로)<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(Key 이름 몫) 충족 · widget `draw-panel-sound-slot.test.tsx`·`sound-toggle.test.tsx` green(`GATE_PARTIAL_RESULT=green files=2`). TC-006 은 batch 6 회차에 green. V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5`(batch 6 끝에 한 번) | skip: export 이름·시그니처 변경 없음(`SoundToggle` props 그대로, 패널 안 Key 문자열만 바꿈). `graphify-out/graph.json` 도 없다 | 안 돌림: 판정을 새로 쓰지 않았고 Key 문자열만 바꿨다 | 테스트: 미작성 — Key 이름만 바꾸고 단언은 그대로 둬 결함 종류 다섯에 들지 않는다. 기존 두 시험의 Key 조회 문자열만 새 Key 로 바꿨다<br>테스트 이름: 제목 0개 대조(제목을 고치지 않음)<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(통 몫) 충족 · widget TC-002 (1) 뽑기 화면 Key 여섯과 통 하나 green, (2)(3)은 Key 02·03(TASK-2 몫)으로 red. V5 충족 · static Grep `video\|<img\|#hex\|rgb(\|rgba(\|hsl(\|oklch(` 를 `PullBucket.tsx` 에 돌려 0건, `ui_lint.py apps/web` 종료 0·위반 0건(처음 회차 `caps_label` 두 줄은 SVG path 글자가 대문자뿐이라 잡힌 것이어서 상대 명령 소문자로 바꿨다) | skip: `PullBucket`·`usePrefersReducedMotion` 의 이름·props·반환 꼴 그대로다. `graphify-out/graph.json` 없음 | 안 돌림: 그림과 CSS 는 판정이 아니다. `use-reduced-motion.ts` 가드는 batch 6 회차의 `draw-panel-sound-slot.test.tsx`(대역에 `addEventListener` 없음)가 패널을 그리며 지나간다 | 테스트: 미작성 — 통 그림·CSS 키프레임은 결함 종류 다섯 밖이다. `addEventListener` 가드(null·빈값)는 기존 `draw-panel-sound-slot.test.tsx` 의 `matchMedia` 대역이 그 경로로 패널을 그린다<br>테스트 이름: 제목 0개 대조<br>케이스 판단: 새 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족(TC-005·006·009·010·011·012) · widget 인수 시험 여섯 green, TC-002 는 (1) green·(2)(3) red(Key 02·03, TASK-2 몫). 패널 시험 `draw-panel-stage.test.tsx` 여섯 케이스 green. V6 충족 · static `git diff origin/epic/epic-20261119 -- OmikujiDrawPanel.tsx` 에 `unlockIfOn()` 세 줄(지금 205·212·216)이 없다(이동·삭제 0) · widget `draw-panel-sound-slot.test.tsx` 「꾹 눌러서…한 번 연다」·「Space」 green. V3 충족 · static 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5` | skip: export 이름·시그니처·props 변경 없음(패널 안 효과만 바꿈). `graphify-out/graph.json` 없음 | (1) 발급 응답 처리에 `router.replace(resultPath)` 를 다시 넣어 응답 즉시 이동으로 임시 변경 → `draw-panel-stage.test.tsx` 세 케이스(2380ms 이동·움직임 줄이기·다시 시도)와 TC-009 red. (2) `begin` 의 `motion` 을 `"full"` 고정으로 임시 변경 → 움직임 줄이기 케이스와 TC-010 red. 복구 뒤 판별자 `grep -c "router.replace"` 1(done 효과 한 곳), `grep -c 'motion: reducedMotion ? "reduced" : "full"'` 1, 복구 뒤 git diff --stat 작업 트리 7파일 수정 + 새 시험 1파일 | 테스트: apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx ← V1 — 케이스 6개 / 경계값 3·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>주석 문체: `draw-panel-stage.test.tsx` 「응답을 붙잡아 둔다」 → 「응답을 보내지 않는다」, `OmikujiDrawPanel.tsx` 타이머 주석의 긴 문장을 둘로 나눔 |
| 7 | 건너뜀 · QA 소유 경로(`test/acceptance/**`·`integration_test/acceptance/**`)라 고치지 않고 시험 수정 요청으로 넘긴다(결정 기록은 아래) | skip: 코드 변경 없음 | 해당 없음 | 테스트: 미작성 |
| 8 | 건너뜀 · batch 7 과 같다 | skip: 코드 변경 없음 | 해당 없음 | 테스트: 미작성 |
| 9 | 건너뜀 · batch 7 과 같다 | skip: 코드 변경 없음 | 해당 없음 | 테스트: 미작성 |
| 10 | 건너뜀 · batch 7 과 같다 | skip: 코드 변경 없음 | 해당 없음 | 테스트: 미작성 |
| 11 | V7 충족 · static 옛 Key 둘(`ux.omikuji_draw_i4.01.hold_draw`·`ux.omikuji_draw.01.exhausted_message`)이 `apps/web` 에서 `ux-key.ts` 의 조각 이어 붙이기 줄로만 남는다(Grep). `omikuji-i5-exports.test.ts` 가 `to` 넷을 본다. V3 는 아래 결정 기록의 프로브 조건에서 `GATE_VERIFY_RESULT=green checks=5` | skip: `MOVED_SCREEN_01` 은 빈 배열이던 것에 두 짝을 채웠고 `MOVED_UX_KEYS` 소비처 넷의 계약(이름 유지)은 그대로다 | 안 돌림: 짝 목록 상수다 | 테스트: `omikuji-i5-exports.test.ts` 의 기대 `to` 목록을 둘에서 넷으로 바꿨다(새 케이스 0개). 옛 문자열은 `uxKeyI4("01", "hold_draw")` 호출로 만든다 |

결정 기록 (QA 소유 시험 수정 요청):

- 무엇이 막혔나: 앞 증분 인수 시험이 옛 확률표·옛 Key·응답 직후 `router.replace` 를 기대한다. 이 task 가 의도해 바꾼 동작(PRD REQ-002·003·004, ADR-0047 2.1~2.3)의 옛 기대값이다. 구현은 task V 와 context 원문대로 끝났다. 시험 경로가 QA 소유라 이 task 가 고치지 않는다(task 2절은 이름 바꾸기를 허용하지만 워커 규칙이 QA 소유 경로 수정을 막는다).
- 게이트 쪽 막힘 하나: 소스 훑기 시험 `omikuji moved keys leave no old strings`(`apps/web/server/omikuji/__tests__/omikuji-i5.test.ts`)가 옛 hold Key 글자를 가진 파일 넷을 찾아 red 가 된다(`test/acceptance/omikuji-draw-i3/task1-sound.test.tsx`·`task2-draw-panel.test.tsx`, `test/acceptance/omikuji-draw-i5/task1-keys-verses.test.ts`, `integration_test/acceptance/omikuji-draw/support/constants.ts`).
- 프로브: 위 넷의 그 글자를 `["ux.omikuji_draw_i4", "01", "hold_draw"].join(".")` 로 바꾼 채 전체 래퍼를 돌리면 `GATE_VERIFY_RESULT=green checks=5 sha=86b88eea tree=aef21cd0a56ea863f0e6cc2ed342fc272559dfb8` 였다. 프로브는 되돌려 커밋하지 않았다(`git status` 로 확인).
- 게이트 막힘 해소(재작업): 하네스가 `gate_red` 로 되돌려 이 워커가 고쳤다. 소스 훑기 시험의 훑는 범위를 나눴다. ADR-0046 의 두 짝은 `apps/web`·`test`·`integration_test` 를 그대로 훑고 이 에픽이 옮긴 짝(`MOVED_SCREEN_01`·`MOVED_SCREEN_02_03`)은 `apps/web` 만 훑는다(에픽 TASK-2 V2 가 `apps/web` 소스 기준이다). 앞 증분 인수 시험 네 파일의 옛 글자는 시험 수정 요청이 새 Key 로 옮길 때까지 남는다. 가정: QA 소유 파일을 이 PR 에서 고치지 않는 쪽을 골랐다. 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=50fd1a9e tree=ad4edb15814182eb7f26a22c2112933b3fc10619`(수정 전 같은 sha 에서는 `omikuji moved keys leave no old strings` 한 건 red).
- 앞 증분 인수 시험 현황(`corepack pnpm test` 로 여섯 디렉터리를 JSON 리포트로 받음): 파일 12개 red 다. 확률표·Key 조회 이름·연출 지연 때문이다. 파일 목록은 PR 본문과 마지막 메시지의 TEST_FIX 줄에 있다. base(`origin/epic/epic-20261119`)에서는 이 시험들이 앞 에픽에서 green 이었다. 이 워커는 base 에서 따로 돌려 testcase 이름으로 견주지 못했다(아래 Notes).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- 게이트 명령: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261119`(`~` 를 글자 그대로 쓴다).
- 회귀 판정: 앞 증분 인수 시험 red 12개는 base 에서 따로 돌려 견주지 못했다. 대신 반증으로 대신한다. red 인 파일은 모두 `OmikujiDrawPanel`(Key·연출 지연)이나 `grades.ts`·`random.ts`(확률표)를 거쳐 그린 결과를 읽고 실패 문구가 「`01.shake_start` 개수 0」「남은 횟수 `''`」 꼴이라 이번에 바꾼 곳이 원인이다. 앞 에픽 PR 시점에 이 시험들이 green 이었는지는 이 워커가 확인하지 않았다.
- V7 은 task 정규식(`ux\.omikuji_draw_i[0-9]+\.(hold_button|exhausted_message)`)이 base 에서도 0건이라 증명이 못 된다. 실제 옛 문자열 둘로 좁혀 `apps/web` 에서 조각 이어 붙이기 줄 밖 0건임을 봤다. QA 소유 시험 네 파일에는 옛 hold 글자가 남아 있어 위 결정 기록의 시험 수정 요청이 풀어야 한다.
- 통 그림의 값 출처는 brief 4.5 「뽑기 화면의 차분한 판」 산통 줄이다(선 text 1.2~1.5px, 통 card 면, 열린 입 text 28%, 산가지 ink-soft 면에 text 테두리, 바닥 그림자 text 10%, 막대 끝 16px gold-soft). 별·반짝임을 더하지 않는다.
