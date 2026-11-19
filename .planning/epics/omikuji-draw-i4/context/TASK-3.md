# TASK-3 설계 사본

TASK-3(소리 파일 받는 때·켜짐 표시·뽑기 화면 Key) 워커와 그 TC 를 쓰는 TASK-0d 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 6절 시그니처는 `context/TASK-0a.md` 3절, 테스트 계획 공통 규칙은 `context/TASK-0d.md` 1절에 있다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0044-lite-hardening.md | 764cef35a295455a4b38a41301e92485e1bc25c4 |
| decisions/uxdr/0036-past-result-ink-sound.md | 9a9821429147e33833bffbaba264af4d7934290e |
| epics/omikuji-draw-i4/ux/screens/UX-omikuji-draw-i4-01.md | 56233b7e02e2ad09383e368640425bc07ccfe0af |
| epics/omikuji-draw-i4/ux/keys.md | cfb03bc00393dedd7dba844b8c8b1fd4d35f1ab7 |
| epics/omikuji-draw-i4/test-plan.md | ca0bbe7dbfbc38106227af50713c8f3483397cee |

## 1. ADR-0044 2.4(원문)

### 2.4 소리 파일을 받는 때(REQ-005, AC-006)

> - 지금(i3 머지본 추정)은 `createSoundPlayer()` 가 만들 때 두 파일을 미리 받는다. 이 증분은 `createSoundPlayer(options?)` 가 만들 때 아무것도 받지 않게 하고 `prepare()` 를 더한다. `prepare()` 는 두 `HTMLAudioElement` 를 만들어(`options.create ?? (src => new Audio(src))`, `preload = 'auto'`, 음량 0.6) 받기를 시작하고 두 번째부터는 아무것도 하지 않는다. 「요청이 시작됐다」 는 `create(src)` 호출이고 `src` 는 `OMIKUJI_SOUND_SRC` 값이다.
> - `OmikujiDrawPanel`:
>   - 마운트 뒤 저장 값을 읽는다(ADR-0042 2.7 그대로 `readSoundPreference`, 서버 렌더는 늘 꺼짐). 값이 켜짐이면 곧바로 `prepare()` 를 부른다(화면이 열릴 때 미리 받아 첫 소리가 늦지 않게).
>   - 토글을 켜는 누름은 저장 뒤 `prepare()` 와 `unlock()` 을 이 순서로 부른다(사용자 동작 안). 켜는 누름은 소리를 내지 않는다. 끄면 키를 지우고 이미 만든 요소는 두되 `play`·`vibrate` 를 부르지 않는다.
>   - 꺼져 있으면 `prepare`·`unlock`·`play` 를 부르지 않는다. 그래서 꺼짐에서는 뽑기를 해도 요청이 0건이다.
>   - 문서 `<head>`·본문 어디에도 효과음 파일의 `<link rel="preload">`·`<audio>`·`<source>` 가 없다(요청이 늘 JS 로만 시작한다).
> - 늦게 와도 뽑기가 끝난다: `play(cue)` 는 요소가 아직 없으면(`prepare()` 전) 아무것도 하지 않고, 있으면 파일이 다 왔는지 기다리지 않고 한 번 부른 뒤 거부(`NotAllowedError`·`AbortError`)를 삼킨다. 발급 응답 뒤 `router.replace` 는 소리를 기다리지 않는다. 화면에 소리 파일의 실패·지연을 알리는 글이 없다.
> - 켜짐 표시(UXDR-0036): `SoundToggle` 이 두 상태 모두 `border`(1px)와 `px-4` 를 갖고, 켜짐일 때만 `shadow-[inset_0_0_0_1px_currentColor]` 와 `bg-ink-soft` 를 더한다. `border-2` 를 쓰지 않는다. 장밋빛(주 행동 색)을 쓰지 않는다. 색 값은 토큰 클래스·`currentColor` 만 쓴다.
> - 시험 연결부: 인수 시험은 `globalThis.Audio` 를 기록용 대역(`stubAudio()`, 6절)으로 바꿔 `new Audio(src)` 호출 수와 `play()` 호출 수를 센다. 지연 문맥은 `play()` 가 끝나지 않는 Promise 를 돌려주거나 reject 하는 대역이다.
> - 소리 파일(`public/omikuji/sound/shake.wav`·`open.wav`)과 재생·진동 규칙(ADR-0042 2.7)은 바꾸지 않는다. 실기기 확인(iOS 첫 누름 뒤 재생, 소리 크기)은 사람 서명이다(AC-007).

S4a 주: 머지본 `sound.ts` 는 `createSoundPlayer(doc: Document = document)` 가 만들 때 `doc.createElement("audio")` 로 두 요소를 만들고 `el.src = OMIKUJI_SOUND_SRC[cue]` 를 넣는다(그 순간 브라우저가 파일을 받는다). 이 task 는 요소 만들기를 `prepare()` 로 옮기고 `options.create` 로 대체한다. 기본 `create` 는 `new Audio(src)` 라 `stubAudio()` 가 그 호출을 센다(`doc.createElement("audio")` 는 세지 못한다). `createFeedbackGate` 의 `player.play`·`onGauge`·`onIssued` 는 그대로다. `OmikujiDrawPanel` 은 지금 마운트 효과에서 `createSoundPlayer()` 로 `player` 를 만들고 `readSoundPreference` 로 켜짐을 읽으며(115~121줄) `onSoundChange` 에서 켜는 누름이 `unlock()` 을 부른다(148~152줄). 마운트에서 켜짐이면 `prepare()` 를 더하고, 켜는 누름은 `prepare()` → `unlock()` 순서로 바꾼다. `unlock()` 이 `prepare()` 를 먼저 부르므로 한 곳만 부르면 되지만 켜짐 저장 읽기에서 명시적으로 부른다. `SoundPlayer` 에 새 메서드가 늘므로 주입 대역(`sound?: SoundPlayer` prop)이 있는 기존 비인수 시험(`draw-panel-sound-slot.test.tsx`·`sound.test.ts`·`sound-toggle.test.tsx`)의 대역에 `prepare` 를 더한다.

## 2. UXDR-0036 소리 켜짐 표시(원문 발췌)

> - 소리 켜짐 표시: 꺼짐은 테두리 1px(border)·card 바탕·빗금 스피커. 켜짐은 테두리 1px(text) 안쪽에 같은 색 1px 고리(`box-shadow: inset`)와 ink-soft 바탕, 소리 물결 스피커. 가로 padding 은 두 상태가 같은 16px 이다. 앞 증분은 테두리를 1px→2px 로 바꿔 켤 때 버튼이 2px 넓어졌다.
> - 소리 파일을 받는 때: 꺼짐 0건, 켤 때부터 받음, 켜짐이 저장돼 있으면 화면이 열릴 때 받음. 파일이 늦거나 안 와도 화면은 아무 글도 보이지 않고 뽑기는 그대로 끝난다.

S4a 주: `SoundToggle` 은 이름 「소리·진동 켜기」 를 그대로 두고 `aria-pressed` 로 켜짐·꺼짐을 말한다. 장밋빛(주 행동 색)·`border-2` 를 쓰지 않는다. 화면 코드에 색 리터럴을 쓰면 `ui_lint` `raw_color` 로 막힌다(토큰 클래스·`currentColor` 만).

## 3. 이 task 의 TC 원문(테스트 계획 2절)

### TC-omikuji-draw-i4-007 소리를 꺼 두면 효과음 파일 요청이 0건이고 켜면 두 파일을 받으며 켠 채 뽑으면 재생이 나고 켜짐이 저장되면 화면이 열릴 때 받고 늦게 와도 뽑기가 끝난다
verifies: AC-omikuji-draw-i4-006; oracle: widget

- 전제: 1절 「시험 세계」(memory)·「가짜 서버」·「이동」·「누르고 있기」·「소리 대역」. `SOUND_PREF_KEY` 가 `'omikuji:sound'`, `OMIKUJI_SOUND_SRC` 가 `{ shake: '/omikuji/sound/shake.wav', open: '/omikuji/sound/open.wav' }` 인지 먼저 본다. 매 경우 `localStorage` 를 비우고 새 세계·새 단지에서 시작하며 `audio = stubAudio()` 를 패널을 그리기 전에 놓는다. Key: `01.sound_toggle`·`01.hold_draw`.
- 동작: (가) 저장소가 빈 브라우저로 `remaining={3}` 패널(`OmikujiDrawPanel`)을 렌더하고 마운트 효과를 비운 뒤 적는다. 소리를 켜지 않은 채 `01.hold_draw` 로 한 번 뽑는다(`HOLD_ADVANCE_MS` 만큼 누른다). (나) 패널을 지우고 다시 렌더해 `01.sound_toggle` 을 `fireEvent.click` 으로 켠다. 적은 뒤 가짜 서버 `hold` 모드로 `01.hold_draw` 로 뽑는다. 요청이 붙잡힌 시점까지(게이지를 채우는 동안)와 응답을 풀어 `replaceSpy` 가 불리기까지로 `audio.plays` 를 나눠 적는다. (다) 저장소에 `localStorage.setItem(SOUND_PREF_KEY, 'on')` 을 둔 채 새로 렌더하고 마운트 효과를 비운 뒤 적는다(클릭 없음). (라) (나) 처럼 켠 뒤 `01.sound_toggle` 을 다시 눌러 끄고 `01.hold_draw` 로 뽑는다. (마) 지연 문맥: `play()` 가 끝나지 않는 대역으로 켜자마자(`01.sound_toggle` 클릭 직후) `01.hold_draw` 로 뽑는다. 응답 문맥에서 난 `console.error` 와 처리하지 않은 거부(`unhandledrejection`)를 모은다. 거부 문맥(`NotAllowedError`)으로 같은 것을 되풀이한다. (바) 렌더한 문서 전체(`document.documentElement.outerHTML`)를 읽는다.
- 관측 결과: (가) 렌더 직후와 뽑기 내내 `audio.created` 의 소리 파일 요청이 0건이고 `audio.plays` 가 0건이며 가짜 서버 `requests` 에 `/omikuji/sound/` 가 0건이고 `navigator.vibrate` 호출이 0번이다. 발급 요청은 1건이고 `replaceSpy` 가 1번 불린다. `01.sound_toggle` 이 1개 `button` 이고 `aria-pressed="false"` 다. (나) 클릭 직후 `audio.created` 에 `OMIKUJI_SOUND_SRC.shake`·`.open` 이 각 정확히 1번이고 `aria-pressed="true"` 이며 `localStorage.getItem(SOUND_PREF_KEY)` 가 `'on'` 이다. 클릭 뒤부터 요청이 붙잡힌 시점까지 `audio.plays` 의 증가분에 `OMIKUJI_SOUND_SRC.shake` 가 1번 이상이고, 응답을 푼 뒤 `replaceSpy` 가 불리기까지의 증가분에 `OMIKUJI_SOUND_SRC.open` 이 1번 이상이며 그 기록이 `replaceSpy` 호출보다 앞이다. `audio.created` 의 소리 파일 요청은 뽑은 뒤에도 각 1번 그대로다(다시 받지 않는다). 발급 요청이 1건이다. (다) 클릭 없이도 마운트 효과 뒤 `audio.created` 에 두 소리 파일이 각 1번이고 `aria-pressed="true"` 다. (라) 끈 뒤 뽑을 때 `audio.plays` 의 증가분이 0건이고 `navigator.vibrate` 호출이 0번이며 `localStorage.getItem(SOUND_PREF_KEY)` 가 `null` 이다. (마) 두 문맥 모두 모은 오류가 0개이고 발급 요청이 1건이며 `replaceSpy` 가 1번 불리고 화면 전체 글에 소리 파일의 실패·지연을 알리는 글(`소리`·`재생`·`불러오지` 가운데 어느 낱말이 든 `role="alert"` 요소)이 0개다. (바) 문서에 `link[rel="preload"]`·`audio`·`source` 요소 가운데 `src`·`href` 가 `/omikuji/sound/` 를 담은 것이 0개다. 모든 경우에 옛 Key `ux.omikuji_draw_i3.01.sound_toggle` 이 0개다.

### TC-omikuji-draw-i4-008 결과 화면 이벤트: 새로 받은 결과가 처음 그려질 때만 omikuji_draw 가 나가고 지난 날짜에 열어도 나가지 않으며 보기·본편 길 이벤트는 동의 뒤에만 나간다
verifies: AC-omikuji-draw-i4-002; oracle: widget; observes: EVT-omikuji-draw-i4-01, EVT-omikuji-draw-i4-02, EVT-omikuji-draw-i4-05, EVT-omikuji-draw-i4-06

- 전제: 1절 「GA4 대역」·「화면에 들어옴」·「시험 세계」(memory)·「가짜 서버」(`createSeededRandom(5)`)·「이동」·「누르고 있기」·「결과 화면 렌더」·「시각과 날짜」. `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `['grade', 'draw_index', 'input', 'visit']`, `.omikuji_share_view`·`.omikuji_saju_cta_view`·`.omikuji_saju_cta_click` 이 `['grade']` 인지, `ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw.visit` 이 `{'first','return','repeat'}` 인지 먼저 본다. 이 TC 는 이 증분이 이벤트 모양을 바꾸지 않는다는 것(analytics-spec 1절)과 지난 날짜 갈래가 이벤트를 만들지 않는다는 것을 본다.
- 동작: (가) granted 문맥·시계 `T0`. 패널(`remaining={3}`)을 렌더하고 `01.hold_draw` 로 채운다. `replaceSpy` 가 불리면 패널을 지우고 그 경로의 날짜·회차와 단지 토큰으로 결과 화면을 렌더한다(G1 = 저장소 행의 단계). 결과 화면을 새로고침한다(새 발급 표시는 `sessionStorage` 에서 한 번 쓰였다). (나) 같은 세계에서 시계를 `T1` 로 옮기고 새 패널로 한 번 더 뽑아(`visit` 구분이 `return` 이 되는 날) 결과를 렌더한다(G2). (다) 새 세계·granted 문맥에서 `rec = seed(TOKEN_A, DAY0, 1, 'junghyung')` 를 시계 `T0` 로 시드한 뒤 시계를 `T1` 로 옮기고 `sessionStorage` 를 비운 채 결과 화면(지난 날짜)을 렌더한다. 적은 뒤 `reveal(02.save_image, 0.6)` 을 두 번, `reveal(o3.02.saju_cta, 0.6)` 을 두 번 하고 `o3.02.saju_cta` 를 `fireEvent.click` 으로 누른다. (라) 거부 문맥(`renderWithConsent` 의 `initialConsent: 'denied'`)에서 (다) 를 되풀이한다. (마) 기록에 없는 뽑기(`{ day: '2000-01-01', n: '1' }`)의 찾을 수 없음 화면을 granted 문맥에서 렌더한다.
- 관측 결과: (가) 패널 단계에서는 `omikuji_draw` 가 0건이다. 결과 첫 렌더 뒤 정확히 1건이고 사용자 정의 매개변수가 `{ grade: G1, draw_index: '1', input: 'alt', visit: 'first' }` 넷뿐이다. 새로고침 렌더 뒤 더 늘지 않는다. (나) 1건 더 늘고 `{ grade: G2, draw_index: '1', input: 'alt', visit: 'return' }` 다(첫 날 다음 날의 다른 KST 날짜 첫 뽑기). `omikuji_draw` 매개변수 값이 단지 토큰·행의 `drawId`·시조 세 줄·`reading` 가운데 어느 것과도 같지 않고 담지도 않는다. (다) 렌더 직후 `omikuji_draw`·`omikuji_share_view`·`omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이 모두 0건이다. 첫 `reveal` 뒤 `omikuji_share_view` 1건 `{ grade: 'junghyung' }`, `omikuji_saju_cta_view` 1건 `{ grade: 'junghyung' }` 이고 두 번째 `reveal` 에서도 누적 1건이다. 누름 뒤 `omikuji_saju_cta_click` 이 1건 `{ grade: 'junghyung' }` 이고 그 기록이 이동 기록보다 앞이며 이동한 경로의 `pathOf` 가 `BIRTH_KO` 다. 이 지난 날짜 결과 렌더 전체에서 `omikuji_draw` 가 0건이다. (라) 네 이벤트의 GA4 요청 합이 0 이고 이동은 1번이다. (마) 어느 이벤트도 0건이다. 모든 매개변수 값에 `leaks(rec)` 과 `ss` 가 0번 나온다.

S4a 주: TC-008 은 `01.hold_draw`(이 task 가 단다)·`02.save_image`(TASK-1)을 함께 쓴다. TASK-3 이 TASK-1 뒤에 도는 까닭이다. 결과 화면의 `omikuji_draw`(`OmikujiDrawTracker`)·`TrackOnFirstView` 는 앞 증분 그대로라 이 task 는 이벤트 코드를 바꾸지 않는다.

### TC-omikuji-draw-i4-010 판정 기준이 쓰는 결제 화면 이벤트가 앞 에픽 정의 그대로 나간다
verifies: AC-omikuji-draw-i4-002; oracle: widget; observes: EVT-omikuji-draw-i4-07, EVT-omikuji-draw-i4-08; baseline: green

- 전제: 본편 길이 연 생년월일 입력 뒤의 길(결과 → 결제 화면)에서 MET-omikuji-draw-i4-04 의 분자(criteria.json 의 `purchase_button_click`)와 해석 값(`checkout_view`)이 기대는 이벤트가 그대로 나는지 본다. 이 에픽은 두 이벤트를 바꾸지 않아 쓰자마자 green 이다. 결과 화면이 지난 날짜 갈래를 더해도 본편 길(`o3.02.saju_cta`)이 지난 날짜 결과에서 그대로 서는 길의 끝을 이 TC 가 지킨다(AC-002 가 그 아래 본편 길이 그대로라고 정한다). GA4 대역(granted, `callbackDelayMs: 0`). 결제 화면은 앞 증분 TC-omikuji-draw-i3-013 과 같은 진입점(epic-20261102 테스트 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)을 쓴다.
- 동작: 결제 화면을 렌더한 뒤 `ux.open_to_unlock.04.consent_checkbox` 를 체크하고 `ux.open_to_unlock.04.pay_button` 을 누른다.
- 관측 결과: 렌더 뒤 `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다. 두 이벤트 어디에도 `grade`·`draw_index`·`visit`·`method`·`surface` 키가 섞이지 않는다.

### TC-omikuji-draw-i4-011 실기기에서 소리를 켜고 첫 누름 뒤 뽑으면 소리가 재생되고 거슬리지 않는다
verifies: AC-omikuji-draw-i4-007; oracle: device_manual; web-path: /omikuji

- 전제: HTTPS 로 열리는 미리보기 배포(또는 운영과 같은 로컬 운영 빌드를 HTTPS 로 연 주소)에 이 에픽 커밋(앞 증분 코드 포함)이 올라가 있다. iPhone(iOS Safari 최신 판) 한 대와 Android 폰(Chrome 최신 판) 한 대. 기기의 무음 스위치·방해 금지를 끄고 미디어 음량을 중간 이상으로 둔다. 각 기기에서 그 브라우저의 사이트 데이터를 지운 뒤 시작한다. 서명에 기기·OS·브라우저 판을 적는다. 이 서명이 ADR-0044 2.7 배포 전 ① 과 앞 증분 ADR-0042 2.10 배포 전 3 의 소리 실기기 기록을 겸한다.
- 동작: (1) `/omikuji` 를 연다. 소리·진동 버튼이 꺼진 모양인지 본다. (2) 그대로 흔들어 한 번 뽑는다. (3) 뽑기 화면으로 돌아가 「소리·진동 켜기」 를 누르고(첫 누름) 흔들어 한 번 더 뽑는다. (4) 뽑기 화면을 새로고침하고 켜진 모양이 남아 있는지 본 뒤 「꾹 눌러서 뽑기」 로 한 번 더 뽑는다. (5) 서명자가 소리 크기가 거슬리는지 한 줄로 적는다.
- 관측 결과: (1) 버튼이 꺼진 모양이다. (2) 소리가 없다. (3) 게이지가 차는 동안 마른 산가지 소리가 들리고 결과가 열릴 때 종이 펴는 소리가 한 번 들린다(iOS 도 첫 누름 뒤 재생된다). 켜는 순간에 소리가 나지 않는다. 버튼 너비가 켜기 전후로 눈에 띄게 바뀌지 않고 한 줄에 들어간다. (4) 켜진 모양 그대로이고 화면이 열린 뒤 첫 흔들기에서 소리가 늦지 않고 난다. (5) 서명에 「소리 크기가 거슬린다/거슬리지 않는다」 와 한 줄 근거가 있다. 기기 이름·브라우저 이름·pass 나 fail 이 서명에 있다.
