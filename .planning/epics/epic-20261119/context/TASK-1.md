# TASK-1 컨텍스트: 확률표·흔들기 문턱·산통 연출

원본과 해시(입력 매니페스트 git_blob):

- `decisions/adr/0047-calm-draw-odds-stage.md` 3d554eb8ff87f705cc6b1155c3a20dc1e7c5a734 (2.1~2.3 사본)
- `decisions/uxdr/0039-calm-draw-screens.md` 0666c51ad19b93c7c069f90dbadbb166c2a37ac8 (산통 연출 부연 사본)
- 이 task 가 green 으로 만드는 TC 원문은 `context/TASK-0a.md` 4절에 있다: TC-004·005·006·007·008·009·010·011·012. 시그니처 6절 사본도 `context/TASK-0a.md` 1절에 있다.

## 1. ADR-0047 2.1 확률표(REQ-003, AC-005)

- 새 표(PRD N절 가정, Q-epic-20261119-01 선조치 답 (a)): 대운 3.75%·중운 5.625%·소운 9.375%·보통 11.25%·소흉 42%·중흉 21%·대흉 7%. 흉 계열(소흉·중흉·대흉)은 합 70%, 나머지는 합 30%다.
- 단위를 만분율에서 십만분율로 올린다. 중운 5.625% 와 소운 9.375% 는 만분율 정수(562.5·937.5)로 쓸 수 없다. 반올림하면 PRD AC-005 가 요구한 표 값과 달라진다. 십만분율에서는 일곱 값이 모두 정수다. 합계 상수 `OMIKUJI_WEIGHT_TOTAL = 100000`.
- 누적 구간(`gradeForRoll(roll)`, roll 은 0 이상 100000 미만 정수): 대운 [0, 3750), 중운 [3750, 9375), 소운 [9375, 18750), 보통 [18750, 30000), 소흉 [30000, 72000), 중흉 [72000, 93000), 대흉 [93000, 100000). 단계 순서는 `OMIKUJI_GRADES` 그대로라 이 구간이 곧 누적 확률표다.
- `drawOutcome(random)` 은 `uniformInt(random, OMIKUJI_WEIGHT_TOTAL)` 로 roll 을 뽑아 `gradeForRoll` 에 대고 그 단계의 뽑을 수 있는 글 가운데 `uniformInt` 로 한 편을 고른다. 입력은 난수뿐이라 같은 시드면 같은 결과다(ADR-0035 2.5 그대로). 발급 API·저장소·응답 타입은 바뀌지 않는다.
- 읽기 쉬운 값 `OMIKUJI_GRADE_PERCENT`(= 가중치 / 1000, 단계마다 3.75·5.625·9.375·11.25·42·21·7. 모두 이진 부동소수로 정확히 표현된다)을 둔다. AC-005 시험이 표 값과 흉 합 70·나머지 30 을 이 값이나 정수 가중치로 단언한다. 정수 가중치 비교가 우선이다.
- 검증 `validateGradeWeights(weights?)` 가 어긴 것마다 한 줄을 낸다: 일곱 단계가 모두 있고 양의 정수이며 합이 `OMIKUJI_WEIGHT_TOTAL` 이고 `HYUNG_GRADES` 합이 70000 이고 나머지 합이 30000 이다. 필수 게이트 시험이 빈 배열을 본다.
- 이전 확률표를 글자로 견주는 시험이 바뀐다. 앞 증분 시험 `omikuji grade weights sum`(합 10000)과 앞 증분 AC-omikuji-draw-005 의 10만 번 비율·합 단언은 이 표로 기대값을 바꾼다. 시드나 난수 대역으로 특정 단계를 기대하던 시험은 시험 진입점 `rollFor(grade)`·`randomForRoll(roll)` 로 단계를 고르는 꼴로 바꾼다. 이 기대값 변경은 승인된 요구(PRD REQ-003)의 직접 결과이고 같은 커밋에서 이 기대값만 바꾼다. 다른 기대값은 고치지 않는다.
- AC-005 의 10만 번 시험은 `createSeededRandom` 고정 시드로 결정적으로 돈다. 단계별 비율이 표 값과 1%p 안인지 본다.
- 문구 풀은 바꾸지 않는다. 흉이 70% 가 되면 소흉(42%) 풀이가 자주 반복될 수 있다. 단계마다 3편 이상이라는 기준(ADR-0035 2.5)은 그대로이고 흉 풀이를 늘리는 일은 다음 증분이다(PRD 6절).

## 2. ADR-0047 2.2 흔들기 문턱(REQ-002, AC-003·004)

- `gauge.ts` 에 `SHAKE_TARGET_BASE = 300`(앞 증분 값, ADR-0035 2.6), `SHAKE_TARGET_FACTOR = 2`, `SHAKE_TARGET = SHAKE_TARGET_BASE * SHAKE_TARGET_FACTOR`(600)를 둔다. 머지본의 앞 값이 300 이 아니면 첫 task 가 머지본 값을 `SHAKE_TARGET_BASE` 에 적고 N절에 적는다(2배 규칙이 승인 요구다).
- 게이지 식은 그대로다: `shakeStep` 이 노이즈 바닥(`SHAKE_NOISE_FLOOR` 3)을 뺀 가속도 변화를 쌓고 게이지는 `min(100, floor(total / SHAKE_TARGET × 100))` 이다. 그래서 같은 흔들림으로 게이지가 절반 속도로 찬다. 문구·화면 요소는 그대로다.
- AC-003 경계: 쌓인 값이 `2 × SHAKE_TARGET_BASE − 1` 이면 게이지 99 라 뽑기 요청이 0건이고 `2 × SHAKE_TARGET_BASE` 이면 게이지 100 이라 요청이 1건이다. 시험은 `SHAKE_TARGET_BASE` 를 import 해 쓴다. 요청 본문은 요청 키 하나뿐이라(ADR-0035 2.4) 가속도·회전 값이 0개다.
- 누르고 있기는 바꾸지 않는다: `HOLD_DURATION_MS` 1500, `SENSOR_SILENCE_MS` 3000 그대로다(AC-004). 시험은 앞 증분의 `HOLD_ADVANCE_MS`(= `HOLD_DURATION_MS` + 50, ADR-0041)로 시계를 앞당긴다. 문턱을 올린 것이 이 길을 바꾸지 않는다.
- 문턱을 다시 조정하는 길은 `SHAKE_TARGET_FACTOR` 하나다. 실기기에서 너무 힘들면 S5 서명 때 사람이 배수를 정한다.

## 3. ADR-0047 2.3 산통 연출(REQ-004, AC-006)

연출은 CSS 와 SVG 로 그린다(Q-epic-20261119-02 선조치 답 (a), UXDR-0039). 영상 요소와 이미지 파일을 쓰지 않는다.

- 단계 기계 `apps/web/components/omikuji/draw-stage.ts`(순수). 단계는 `idle`(서 있음)·`shake`(흔들림)·`pull`(막대가 올라옴과 머묾)·`done`(결과로 넘어감)이고 통 요소의 `data-stage` 가 그 값을 말한다. 움직임 값은 DESIGN.md 움직임 토큰을 옮긴 상수 `STAGE_MOTION` 이다: 기울임 8°, 한 번 오가는 데 280ms, 덜컥 2px, 적어도 4번, 막대 52px 올라옴 560ms, 700ms 머묾. 막대 곡선은 `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- 전이는 타이머가 끈다. CSS `animationend`·`transitionend` 를 기다리지 않는다. 그래야 시험이 가짜 타이머(`vi.useFakeTimers`)로 단계를 한 걸음씩 볼 수 있고 렌더 환경(jsdom)에 CSS 애니메이션이 없어도 전이가 같다. CSS 는 모양만 맡는다.
- 흔들림 단계의 끝: 흔들기 시작 시각에서 잰 경과를 `elapsed` 라 하면 흔들림은 `max(4, ceil(elapsed / 280)) × 280` ms 에 끝난다(`shakeEndDelayMs(elapsedMs)` 가 남은 ms 를 낸다). 응답이 매우 빨라도 4번(약 1.1초)을 흔들고, 응답이 늦으면 응답 뒤 지금 흔들림 한 번을 마저 오간 끝에서 선다. 막대 단계는 560ms 올라온 뒤 700ms 머물고(`pullDurationMs('full')` = 1260) 그 뒤 `done` 이다. 응답이 바로 와도 연출은 보통 2.4초 안팎이다.
- 막대 하나: 통 속 산가지는 일곱이고 `pull` 단계에서만 가운데 산가지가 위로 52px 올라온다. 올라오는 산가지가 UX Key 가 붙는 `pulled_stick` 이다. 그 밖의 단계에서는 가운데 산가지가 평범한 산가지로 통 속에 있고 `pulled_stick` 요소는 0개다. `pull` 과 `done` 에서는 정확히 1개다.
- 움직임 줄이기: 패널이 `prefers-reduced-motion: reduce` 를 읽어 `begin` 이벤트에 `motion: 'reduced'` 를 싣는다. 통 요소의 `data-motion` 이 `full`·`reduced` 를 말하고 CSS 의 기울임·덜컥·올라옴 애니메이션은 `data-motion="full"` 일 때만 걸린다(미디어 질의도 겹쳐 쓴다). `reduced` 에서는 흔들림 단계에 통이 서 있고(`data-stage="shake"`, 「뽑기를 받는 중이에요」만 보임) 응답이 오면 최소 흔들림 횟수를 기다리지 않고 바로 `pull` 이 되어 막대 하나가 올라온 자리에 정지해 보이며 700ms(`pullDurationMs('reduced')`) 뒤 `done` 이다. 이동 애니메이션이 0개다. 막힘 없이 결과까지 간다(AC-006).
- 센서가 없는 기기(꾹 눌러서 뽑기만)도 같은 단계 기계를 탄다. 입력 방식은 연출에 영향이 없다(`input` 은 `shake`·`alt` 그대로다).
- 오류·연결 끊김: 응답이 오류이면 `response_failed` 로 `idle` 로 돌아가 흔들림이 멈추고 통이 선다. 막대는 올라오지 않는다(UX-01 error·offline). 「다시 시도」 를 누르면 흔들림 없이(`idle` 유지) 기다림 문구만 보이고 응답이 성공하면 `idle` 에서 바로 `pull` 이 된다(UX-01 error 절 「흔들림 없이 막대 단계부터」). 409(소진)는 `idle` 로 돌아가 앞 증분의 소진 상태가 된다.
- 패널 연결(`OmikujiDrawPanel`): 게이지가 100 에 닿아 `drawPageReducer` 가 `loading` 으로 가는 같은 순간 요청을 한 번 보내고 `begin` 을 보낸다. 발급 응답(`issued`)이 오면 지금처럼 곧바로 `router.replace` 하지 않고 응답을 붙잡아 `response_ok` 를 보낸 뒤, 단계가 `done` 이 될 때 `rememberFreshDraw`(`replay` 가 아닐 때, 앞 증분 규칙 그대로)와 `router.replace(resultPath)` 를 부른다. 소리 `unlock()` 은 지금처럼 「흔들기 시작」·「꾹 눌러서 뽑기」 누름의 첫 줄(`await` 앞)에서 부르고 이 증분이 그 순서를 바꾸지 않는다(ADR-0046 2.4). 타이머는 마운트를 떠날 때 모두 지운다. `drawPageReducer`·`DrawPageState` 는 바꾸지 않는다(`phase` 는 연출 동안 `loading` 으로 남아 두 버튼이 눌리지 않고 기다림 문구가 보인다).
- `omikuji_draw` 이벤트는 앞 증분대로 결과 화면이 처음 그려질 때 한 번 난다(`OmikujiDrawTracker`). 연출이 그 시점을 약 1.1~2.4초 늦출 뿐이다. 연출 중에 탭을 닫으면 이벤트가 나지 않는다. 결과는 서버에 이미 기록돼 있다.
- 시험 관측: 인수 시험은 통 요소의 `data-stage`·`data-motion` 과 `pulled_stick` 요소 수, `router.replace` 호출, `video` 요소 0개로 AC-006 을 본다. 시계는 가짜 타이머로 앞당긴다. 필수 게이트 시험은 `drawStageReducer`·`shakeEndDelayMs` 를 순수 함수로 본다.
- 색은 테마 토큰 클래스만 쓰고 SVG 에도 색 리터럴을 쓰지 않는다(`ui_lint` 의 `raw_color` 와 `design_color_drift` 를 지킨다). 산통 그림은 DESIGN.md 「뽑기 화면의 차분한 판」 의 산통 줄(선 text, 통 card 면, 열린 입 text 28%, 산가지 ink-soft 면, 바닥 그림자 text 10%, 막대 끝 16px gold-soft)이다. 별·반짝임 같은 장식을 더하지 않는다. 통 요소는 장식이라 `aria-hidden`.

## 4. UXDR-0039 연출 부연

- 산통은 먹 한 색의 선 그림이다(SVG). 바로 선 통에 산가지 일곱이 꽂혀 있다. 통은 바닥 가운데를 중심으로 ±8° 로 280ms 마다 오가며 덜컥이고(응답이 올 때까지 적어도 4번) 응답이 오면 통이 서고 막대 하나가 52px 위로 올라온다(560ms, 이어 700ms 머묾). 막대 끝에 gold-soft 표지가 있다. 움직임 줄이기면 기울임과 이동이 없고 막대 하나가 바로 올라온 자리에 보이다가 같은 때 결과로 넘어간다.
- 문구는 바꾸지 않는다. 앞 증분 인수 시험이 정확한 문구를 읽기 때문이다.

## 5. Key 01 (이 task 가 패널에 단다)

레지스트리 열두 개: `remaining`, `sound_toggle`, `bucket`, `pulled_stick`, `gauge`, `shake_start`, `hold_draw`, `waiting_message`, `fail_message`, `retry_button`, `sold_out_message`, `last_result_link` (`ux.epic_20261119.01.<element>`). 옛 → 새 짝(ADR-0035 6절 기준, 머지본 실제 옛 문자열을 먼저 확인한다): `hold_button`/`hold_draw`, `exhausted_message`/`sold_out_message`. 레지스트리에 없는 요소(`wish_hint`·`shake_prompt`·`permission_note`·`alt_hint`·`denied_notice` 등)는 앞 Key 를 그대로 둔다. 옮긴 짝은 `ux-key.ts` 의 `MOVED_SCREEN_01`(TASK-0a 가 만든 빈 배열)에 이 task 가 더하고, 앞 증분 시험이 옛 Key 로 같은 요소를 찾던 곳은 같은 커밋에서 새 Key 로 이름만 바꾼다(단언은 바꾸지 않는다). 옛 문자열은 조각 이어 붙이기로 만든다.

## 6. 필수 게이트 시험 다섯 (이 task 가 `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts` 에 쓴다)

- `omikuji grade weights table`: 정수 가중치 일곱이 표와 같고 합 100000·흉 합 70000·나머지 합 30000. `validateGradeWeights()` 가 빈 배열. (앞 증분 `omikuji grade weights sum` 은 이 시험으로 대체한다)
- `omikuji roll maps to grade`: `gradeForRoll` 의 경계(0·3749·3750·9374·9375·18749·18750·29999·30000·71999·72000·92999·93000·99999)와 범위 밖 RangeError
- `omikuji shake target is twice the base`: `SHAKE_TARGET === SHAKE_TARGET_BASE × 2`, `shakeStep` 로 쌓은 값이 2×BASE−1 이면 gauge 99, 2×BASE 이면 gauge 100
- `omikuji draw stage reducer`: begin→shake, 응답 먼저→shake_end→pull→pull_end→done, reduced 에서 response_ok 즉시 pull, 실패 뒤 idle, 재시도 성공 idle→pull
- `omikuji shake end delay`: `shakeEndDelayMs(0)=1120`, `(1)=1119`, `(1120)=0`, `(1121)=279`, `(2000)=240`
