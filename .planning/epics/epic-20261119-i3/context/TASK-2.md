# TASK-2 정본 사본

워커는 Product 를 읽지 못하므로 이 task 가 따르는 TC 원문과 ADR 절, 화면 명세의 컨트롤 표를 그대로 옮겼다.

- 원본: `product:epics/epic-20261119-i3/test-plan.md` (입력 매니페스트 `git_blob` 656312941d8b71fa47b7ace356190896ad3da634)
- 원본: `product:decisions/adr/0052-close-i2-discoveries.md` (`git_blob` 191d2ec8b103b8f4f550a9562d1985c71d90cbf7)
- 원본: `product:epics/epic-20261119-i3/ux/screens/UX-epic-20261119-i3-01.md` (`git_blob` 6d335fa3475863b714a22bb6dd9e082512cea7ca), `-02.md` (`git_blob` 750ed14f0ed673c077bf40923ce7fdc846c7014f), `-03.md` (`git_blob` b793decc4c0e387753a73b9085af1b1b122570c4)
- TC 가 쓰는 공통 규칙(Key 표기 `e.<NN>.<element>` = `ux.epic_20261119_i2.<NN>.<element>`, `G`, 시간표 상수, `PRICE`·`BUY_PARTS`·`BUY_WORDS`·`MAIN_PATH_TEXT`·`POLICY_WORDS`)은 `context/TASK-0p.md` 1절에 있다.

## 1. TC 원문(테스트 계획 2절 사본)

### TC-epic-20261119-i3-003 소흉·중흉·대흉 결과 페이지는 사이트 바닥까지 가격·구매 링크·본편 길·본편 안내 문단이 0개이고 끝까지 내려도 본편 길 보기 이벤트가 나지 않는다
verifies: AC-epic-20261119-i3-003; oracle: widget; observes: EVT-epic-20261119-i3-02

- 전제: 「GA4 대역」(granted)·「시험 세계」(memory, `T0`)·「결과 화면 렌더」·「화면에 들어옴」. `HYUNG` 각각에 기록 `rec_g = seed(TOKEN_A, DAY0, 1, g)` 를, 비교용으로 `rec_ok = seed(TOKEN_A, DAY0, 1, 'daeun')` 을 경우마다 새 세계에 만든다. 페이지 전체는 `render(await renderSiteChrome(out.element))` 로 그린다(`out` 은 `resolveOmikujiResultPage` 의 `found` 결과). Key: `E_MAIN = 'ux.epic_20261119_i2.02.main_path'`, `G`, `e.02.save_image`, `e.02.redraw`.
- 동작: 흉 셋과 `daeun` 을 각각 새로 렌더하고 `revealAll()` 을 두 번 한 뒤 `document.body.textContent`, 문서의 모든 `a`·`button` 의 `href`·글, `E_MAIN`·`G` 요소, `omikuji_saju_cta_view` 기록을 읽는다.
- 관측 결과: 네 렌더 모두에서 먼저 (0) `main` 이 정확히 1개이고 `main` 밖에 `footer` 가 1개 이상이고 그 안에 `a` 가 1개 이상이다(바닥이 실제로 그려졌다). `e.02.save_image`·`e.02.redraw` 가 `main` 안에 각 정확히 1개다. 흉 셋 모두에서 (1) 문서 전체 글에 `PRICE` 일치가 0건이다. (2) 「바닥의 안내 링크」 를 뺀 문서 전체의 `a` 가운데 `href` 에 `BUY_PARTS` 조각이 든 것이 0개이고, `a`·`button` 가운데 글에 `BUY_WORDS` 가 든 것이 0개다. (3) `E_MAIN` 이 0개, `G` 가 0개이고 문서 전체 글에 `MAIN_PATH_TEXT` 가 0번이다. `daeun` 렌더에서 읽은 `G` 의 글이 흉 문서 글에 0번이다. (4) `revealAll()` 두 번 뒤에도 `omikuji_saju_cta_view` 가 0건이다. `daeun` 에서는 (5) `E_MAIN` 이 정확히 1개, `G` 가 정확히 1개이고 글이 비어 있지 않으며 둘 다 `main` 안에 있고 문서 순서로 `G` 가 `E_MAIN` 보다 앞이다. `revealAll()` 뒤 `omikuji_saju_cta_view` 가 1건 `{ grade: 'daeun' }` 이다(대역이 이벤트를 실제로 잡는다). 바닥 때문에 (1)(2) 가 어긋나면 화면을 고치지 않고 상류 결함으로 올린다(PRD N절 발견 2).

### TC-epic-20261119-i3-004 대운·중운·소운·보통 결과에는 본편 길이 정확히 하나 있고 절반 이상 보이면 보기 이벤트가, 누르면 누름 이벤트가 grade 하나만 싣고 한 번씩 나간 뒤 생년월일 입력 화면으로 간다
verifies: AC-epic-20261119-i3-004; oracle: widget; observes: EVT-epic-20261119-i3-02, EVT-epic-20261119-i3-06; baseline: green

- 전제: 길·보통 결과의 본편 길과 두 이벤트는 앞 증분이 만든 동작이고 이 증분이 바꾸지 않아 쓰는 시점에 green 이다(`baseline: green`, 까닭은 N절). 「GA4 대역」(granted, `callbackDelayMs: 0`)·「시험 세계」(memory, `T0`)·「결과 화면 렌더」·「화면에 들어옴」·「이동」. `NON_HYUNG` 각 단계에 `rec = seed(TOKEN_A, DAY0, 1, g)` 를 새 세계에 만들고 결과 화면(`out.element`)을 머리·바닥 없이 렌더한다. 이 TC 는 새 Key `G` 와 `renderSiteChrome` 을 쓰지 않는다. Key: `E_MAIN`.
- 동작: (가) 네 단계 각각 렌더 직후, `reveal(E_MAIN, 0.6)` 뒤, 같은 `reveal` 을 한 번 더 한 뒤, `E_MAIN` 을 `fireEvent.click` 한 뒤의 이벤트와 이동 기록을 적는다. (나) 거부 문맥(`renderWithConsent` 의 `initialConsent: 'denied'`)에서 `daeun` 으로 (가) 를 되풀이한다.
- 관측 결과: (가) `E_MAIN` 이 정확히 1개이고 글이 `MAIN_PATH_TEXT` 이며 렌더한 글 전체에 `MAIN_PATH_TEXT` 가 정확히 1번이다. 렌더 직후 `omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이 0건이다. 첫 `reveal` 뒤 `omikuji_saju_cta_view` 가 정확히 1건이고 사용자 정의 매개변수의 키 집합이 정확히 `{grade}`, 값이 그 단계다. 두 번째 `reveal` 뒤에도 누적 1건이다. 누름 뒤 `omikuji_saju_cta_click` 이 정확히 1건이고 키 집합이 정확히 `{grade}`, 값이 그 단계이며 그 기록이 이동 기록보다 앞이다. 이동 기록은 1건이고 `E_MAIN` 의 `href` 와 같은 주소이며 그 주소에 `BUY_PARTS` 조각이 없다(생년월일 입력 화면이다). (나) 두 이벤트의 GA4 요청 합이 0 이다.

### TC-epic-20261119-i3-005 같은 토큰으로 같은 KST 날짜에 세 번 발급받은 뒤 네 번째 요청은 409 소진 응답을 받고 그날 기록은 회차 1·2·3 세 건 그대로다
verifies: AC-epic-20261119-i3-005; oracle: integration; baseline: green

- 전제: 하루 세 번 한도는 첫 증분부터 있는 서버 동작이고 이 증분이 서버를 바꾸지 않아 쓰는 시점에 green 이다(`baseline: green`, 까닭은 N절). Node 환경. 「시험 세계」 `world = createOmikujiTestWorld({ now: new Date(T0), db })` 를 `db` 가 `'sqlite'` 와 `'file'` 인 두 구현에서 같은 단언으로 돌리고 테스트 이름 끝에 `(sqlite)`·`(file)` 을 붙인다. 「토큰·요청 키」 `TOKEN_A`·`TOKEN_B`·`rk(n)`, 「발급 요청」 `drawReq({ requestKey, cookie })`(본문 칸은 머지본 발급 요청 꼴을 따른다). 처리기는 `handleDrawRequest(request, { store: world.store, clock: world.clock, random })` 로 부른다. 「그날 기록」 은 `world.store.listDrawRows()` 에서 토큰 `TOKEN_A`·날짜 `DAY0` 인 행이다.
- 동작: (가) `TOKEN_A` 쿠키로 `rk(1)`·`rk(2)`·`rk(3)`·`rk(4)` 를 차례로 보낸다. (나) 같은 쿠키로 `rk(5)` 를 한 번 더 보낸다. (다) `TOKEN_B` 쿠키로 `rk(6)` 을 보낸다. (라) 시계를 `T1` 로 옮기고 `TOKEN_A` 쿠키로 `rk(7)` 을 보낸다. 요청마다 응답과 그날 기록을 읽는다.
- 관측 결과: (가) 앞 세 응답은 `status` 200 이고 본문의 `kstDay` 가 `DAY0`, `drawIndex` 가 차례로 1·2·3 이다. 네 번째는 `status` 409 이고 본문이 `status: 'exhausted'`, `kstDay: DAY0`, `remaining: 0` 이며 `lastResultPath` 가 `/omikuji/result/2026-12-01/3` 으로 끝난다. 그날 기록은 정확히 3건이고 회차가 1·2·3 하나씩이다. (나) 다시 409 이고 그날 기록이 (가) 뒤와 같은 3건(같은 행)이다. (다) 200 이고 `drawIndex` 1 이다(한도는 토큰마다다). `TOKEN_A` 의 그날 기록은 3건 그대로다. (라) 200 이고 `kstDay` 가 `DAY1`, `drawIndex` 1 이다(한도는 KST 날짜마다다). `TOKEN_A`·`DAY0` 기록은 3건 그대로다.

### TC-epic-20261119-i3-006 남은 뽑기 3번인 화면에서 뽑기를 확정했는데 소진 응답이 오면 남은 횟수가 0번으로 바뀌고 소진 상태 화면이 되며 효과·이동·이벤트·발급 표시가 없다
verifies: AC-epic-20261119-i3-006; oracle: widget

- 전제: 「GA4 대역」(granted)·「시험 세계」(memory, `T0`)·「가짜 서버」·「이동」(`replaceSpy`)·「누르고 있기」·「시각 대역」·「남은 횟수 읽기」. 다른 탭이 먼저 세 번을 채운 상황을 만든다: 세계에 `seed(TOKEN_A, DAY0, n, 'sohyung')` 를 `n = 1·2·3` 으로 넣고 가짜 서버 쿠키 단지에 `TOKEN_A` 를 둔 채 패널을 `remaining={3}`, `lastResultPath={null}` 로 렌더한다(가짜 서버가 실제 처리기의 409 본문을 돌려준다). 소리 켜기를 켠다. Key: `E_REMAINING = e.01.remaining`, `E_SOLD = e.01.sold_out_message`, `E_LAST = e.01.last_result_link`, `E_BUCKET = e.01.bucket`, `E_STICK = e.01.pulled_stick`, `E_FAIL = e.01.fail_message`, `E_SOUND = e.01.sound_toggle`, `E_GAUGE = e.01.gauge`, `E_SHAKE = e.01.shake_start`, `E_HOLD = e.01.hold_draw`. 문구 상수(UX-01 3절): `SOLD_COPY = '오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.'`, `LAST_COPY = '오늘 마지막 결과 다시 보기'`.
- 동작: (가) 확정 전 `E_REMAINING` 숫자를 적고 뽑기를 확정해 `t0` 로 삼고 응답을 즉시 푼 뒤 시계를 `t0 + SETTLE` 까지 앞당긴다. (나) 새 렌더에서 패널을 처음부터 `remaining={0}`, `lastResultPath={'/omikuji/result/2026-12-01/3'}` 로 연다. (다) 새 세계(기록 0건)·새 패널(`remaining={3}`)에서 가짜 서버가 500 을 내게 하고 (가) 와 같이 한다.
- 관측 결과: (가) 확정 전 숫자는 3 이다. 응답 뒤 `E_REMAINING` 의 글이 「오늘 남은 뽑기 0번」 에 맞고 숫자가 0 이다. `E_SOLD` 가 정확히 1개이고 `role="status"` 이며 글이 `SOLD_COPY` 다. `audio.plays` 0, `vibrate.calls.length` 0, `replaceSpy` 0번, GA4 기록에 `omikuji_draw` 0건(다른 이벤트도 0건), 발급 표시 없음, 보낸 요청은 정확히 1건이다. `E_BUCKET` 의 `data-stage` 가 `idle` 이고 `E_STICK` 0개, `E_FAIL` 0개, `role="alert"` 요소 0개다. `E_LAST` 가 정확히 1개인 `a` 이고 글이 `LAST_COPY`, `href` 가 `/omikuji/result/2026-12-01/3` 으로 끝난다(응답 본문의 `lastResultPath`). `E_SOUND`·`E_GAUGE`·`E_SHAKE`·`E_HOLD` 가 각 0개다. `document.activeElement` 가 `E_LAST` 요소다. (나) 화면 요소가 (가) 와 같은 꼴이다(`E_REMAINING` 숫자 0, `E_SOLD` 1개, `E_LAST` 1개, `E_SOUND`·`E_GAUGE`·`E_SHAKE`·`E_HOLD` 0개). 포커스는 옮기지 않아 `document.activeElement` 가 `E_LAST` 요소가 아니다. (다) `E_REMAINING` 숫자가 3 그대로이고 `E_FAIL` 이 1개, `E_SOLD` 가 0개다(0번으로 바뀌는 것은 소진 응답뿐이다).

### TC-epic-20261119-i3-007 연출이 끝나기 전에는 남은 횟수 갱신·효과·발급 표시·이동이 없고 이동이 불리는 순간에는 셋이 이미 한 번씩 끝나 있으며 결과 화면에서 omikuji_draw 가 한 번 나간다
verifies: AC-epic-20261119-i3-007; oracle: widget; observes: EVT-epic-20261119-i3-01

- 전제: 「GA4 대역」(granted)·「시험 세계」(memory, `T0`)·「가짜 서버」(`createSeededRandom(5)`)·「이동」·「누르고 있기」·「시각 대역」·「남은 횟수 읽기」·「결과 화면 렌더」. 패널은 `remaining={3}` 이고 소리 켜기를 켠다. `replaceSpy` 는 불리는 그 순간의 값을 `atReplace = { remaining: <E_REMAINING 의 숫자>, plays: audio.plays, vibrates: vibrate.calls.length, fresh: <발급 표시> }` 로 적어 둔다(ADR-0052 2.4 의 관측 기준). Key: `E_REMAINING`·`E_BUCKET`·`E_HOLD`.
- 동작: (가) 뽑기를 확정해 `t0` 로 삼고 응답을 즉시 푼다. `t0` 직후, `t0 + 1119`, `t0 + 1120`, `t0 + 1120 + 1259`, `t0 + 1120 + 1260` 에서 `E_REMAINING` 숫자·`audio.plays`·`vibrate.calls.length`·발급 표시·`replaceSpy` 호출 수·`E_BUCKET` 의 `data-stage` 를 적는다. 이어 시계를 `SETTLE` 더 앞당긴다. (나) (가) 의 이동 주소(`/omikuji/result/2026-12-01/1`)의 결과 화면을 같은 `sessionStorage` 와 가짜 서버 쿠키 단지의 토큰으로 렌더하고 이어 새로고침한다. (다) 「움직임 줄이기 대역」 을 `reducedMotion: true` 로 놓은 새 세계·새 패널에서 (가) 를 시각표 `t0` 직후, `t0 + 699`, `t0 + 700` 으로 되풀이한다.
- 관측 결과: (가) `t0` 직후부터 `t0 + 1120 + 1259` 까지 `E_REMAINING` 숫자 3, `audio.plays` 0, `vibrate.calls.length` 0, 발급 표시 없음, `replaceSpy` 0번이다(`t0 + 1120` 의 `data-stage` 는 `pull`). `t0 + 1120 + 1260` 에 `replaceSpy` 가 정확히 1번 불리고 인자가 `/omikuji/result/2026-12-01/1` 로 끝나며 `atReplace` 가 `remaining` 2, `plays` 1, `vibrates` 1, `fresh` 있음이다(셋이 이동보다 먼저 끝났다). `SETTLE` 을 더 앞당겨도 `audio.plays` 1, `vibrate.calls.length` 1, `replaceSpy` 1번 그대로다. (나) 결과 화면을 렌더하기 전까지 `omikuji_draw` 가 0건이다. 첫 렌더 뒤 정확히 1건이고 `grade` 가 그 행의 단계, `draw_index` 가 `'1'`, `input` 이 `'alt'`, `visit` 이 `'first'` 이며 키 집합이 `{grade, draw_index, input, visit}` 안이다. 발급 표시는 지워져 없다. 새로고침 뒤에도 누적 1건이다. (다) `t0 + 699` 까지 넷 모두 0·3 이고 `t0 + 700` 에 `replaceSpy` 가 1번 불리며 `atReplace` 가 (가) 와 같은 값이다.

### TC-epic-20261119-i3-008 뽑기·결과·공유 세 화면의 상태마다 본문의 버튼·버튼 꼴 링크·토글이 모두 calm 상수 꼴이고 반경 8·주 버튼 높이 52 이며 알약 낱말이 없다
verifies: AC-epic-20261119-i3-008; oracle: widget

- 전제: 「시험 세계」(memory, `T0`)·「결과 화면 렌더」·「페이지 deps」·「가짜 서버」·「누르고 있기」. calm.ts 에서 `calmControlKind`·`CALM_CONTROL_PX` 를 import 하고 먼저 `CALM_CONTROL_PX` 가 `{ radius: 8, primaryMinHeight: 52, outlineMinHeight: 44, toggleMinHeight: 44 }` 이고 `calmControlKind('')`·`calmControlKind('rounded-full')` 이 null 인지 본다. 기대 px 는 테스트 안 독립 상수다(`RADIUS = 8`, `H = { primary: 52, outline: 44, toggle: 44 }`). 낱말은 요소 `className` 을 공백으로 나눈 것이다. 범위 `scope` 는 렌더한 것 안의 `main` 요소이고 없으면 렌더 컨테이너다. 대상은 `scope` 안의 `button` 전부, `role="button"` 요소 전부, `a` 가운데 변형 접두(`:`)가 없는 낱말에 `bg-` 로 시작하는 것이나 `border`·`border-` 로 시작하는 것이 있는 것 전부다. 본편 길 `e.02.main_path` 는 글자 링크라 대상에서 뺀다.
- 동작: 아래 상태를 각각 새로 렌더해 대상과 기대 종류를 읽는다. 뽑기 화면(`OmikujiDrawPanel`, `remaining={3}`): (1) 처음 연 화면. (2) 소리 켜기를 켠 화면. (3) 뽑기를 확정하고 응답을 붙잡아 둔 화면. (4) 가짜 서버가 500 을 낸 화면. (5) `remaining={0}` 과 마지막 결과 주소로 연 화면. 결과 화면: (6) 같은 날의 `daeun`. (7) 같은 날의 `sohyung`. (8) `DAY0` 에 뽑은 `daeun` 을 시계 `T1` 에서 연 화면(지난 날짜). (9) `omikujiNotFoundElement('result')`. 공유 페이지: (10) `renderOmikujiSharedPage({ locale: 'ko', shareId }, pd(world, null))` 의 `junghyung`. (11) `omikujiNotFoundElement('shared')`.
- 관측 결과: 상태마다 (ㄱ) 대상이 1개 이상이고 대상 모두 `calmControlKind(className)` 이 null 이 아니다. `e.02.main_path` 는 null 이다. (ㄴ) 대상마다 `rounded` 로 시작하는 낱말(변형 접두가 붙은 것 포함)이 정확히 `rounded-[8px]` 하나이고 거기서 읽은 숫자가 `RADIUS` 다. `min-h-[<n>px]` 꼴 낱말이 정확히 하나이고 그 숫자가 `H[종류]` 이며 `h-` 로 시작하는 낱말이 없다. (ㄷ) `scope` 안에 `rounded-full` 낱말(변형 접두가 붙은 것 포함)을 가진 요소가 0개다. (ㄹ) Key 로 찾은 컨트롤이 정확히 1개씩 있고 종류와 글이 화면 명세의 컨트롤 표·문구 표와 같다: (1) `e.01.sound_toggle` toggle 「소리·진동 켜기」(`aria-pressed="false"`), `e.01.shake_start` primary 「흔들기 시작」, `e.01.hold_draw` outline 「꾹 눌러서 뽑기」. (2) `e.01.sound_toggle` 이 `aria-pressed="true"` 이고 toggle 이며 낱말 집합이 (1) 과 같다. (3) 남아 있는 `e.01.shake_start`·`e.01.hold_draw` 는 `disabled` 이고 종류가 (1) 과 같다. (4) `e.01.retry_button` primary 「다시 시도」, `e.01.sound_toggle` toggle. (5) `e.01.last_result_link` 가 `a` 이고 primary 「오늘 마지막 결과 다시 보기」. (6)(7) `e.02.save_image` primary 「이미지로 저장」, `e.02.share_button` outline 「공유」, `e.02.copy_link` outline 「링크 복사」, `e.02.redraw` 가 `a` 이고 outline 이며 글이 `/^다시 뽑기\(오늘 [0-9]번 남음\)$/` 에 맞는다. (8) `e.02.redraw` 0개이고 글이 「오늘의 운세 뽑으러 가기」 인 `a` 가 정확히 1개이며 outline 이다. (9) `e.02.not_found_link` 가 `a` 이고 primary 「오늘의 운세 뽑으러 가기」. (10) `e.03.join_draw` 가 `a` 이고 primary 「나도 뽑아 보기」. (11) `e.03.not_found_link` 가 `a` 이고 primary 「오늘의 운세 뽑으러 가기」. AC 가 이름을 든 주 버튼 셋(「흔들기 시작」·「이미지로 저장」·「나도 뽑아 보기」)의 최소 높이 낱말은 `min-h-[52px]` 다.

## 2. ADR-0052 결정 사본

### 2.2 본편 길 묶음(REQ-002, AC-003·004)

- 판정은 `showsMainPath(grade)`(ADR-0050 6절) 그대로다. 대운·중운·소운·보통은 본문 맨 끝에 묶음(위쪽 선·본편 안내 문단·본편 길 글자 링크) 한 벌, 소흉·중흉·대흉은 셋 모두 0개다.
- 본편 안내 문단에 `data-ux-key="ux.epic_20261119_i3.02.main_path_guide"` 를 단다(`UX_KEY_MAIN_PATH_GUIDE`, 6절). 속성 하나를 더하는 일이고 `EPIC_20261119_I2_KEYS` 에는 넣지 않는다(그 목록은 32개로 남아야 앞 증분 시험이 선다). 본편 길 링크의 Key `ux.epic_20261119_i2.02.main_path` 는 그대로다.
- 이벤트는 앞 정의 그대로다. `omikuji_saju_cta_view` 는 본편 길이 처음 절반 이상 보일 때 페이지 보기마다 한 번(`TrackOnFirstView`), `omikuji_saju_cta_click` 은 누를 때 한 번 보낸 뒤 생년월일 입력 화면으로 간다(`trackEventThen`). 둘 다 `grade` 하나만 싣는다. 흉 결과에는 묶음이 없어 추적기도 없다.
- 머리·바닥은 이번 증분이 바꾸지 않는다. 거기에 가격 표시(숫자와 「원」)나 구매로 가는 링크가 실제로 있으면 고치지 않고 상류 결함으로 올린다(PRD N절 발견 2).

### 2.3 하루 세 번 한도와 소진 응답(REQ-003, AC-005·006)

- 서버는 바꾸지 않는다. 같은 뽑기 토큰·같은 KST 날짜의 네 번째 요청은 `handleDrawRequest` 가 409 `{ status: 'exhausted', kstDay, remaining: 0, lastResultPath }` 로 답하고 행을 만들지 않는다(ADR-0035 2.4).
- 패널: `postDraw` 가 `{ kind: 'exhausted', body }` 를 내면 `drawPageReducer` 에 `{ type: 'exhausted', lastResultPath: body.lastResultPath }` 를 보내고 연출 단계에는 `response_failed` 를 보낸다(통 `data-stage` 는 `idle`). `phase` 가 `exhausted` 가 되고 `remaining` 이 0 이 된다. 화면이 알던 값이 무엇이었든 0 이다. 소진 응답만 받은 화면이 마지막 결과 주소를 아는 방법은 이 응답 본문의 `lastResultPath` 다.
- `exhausted` 화면은 화면을 열 때 이미 소진인 경우(`initialDrawPageState(0, lastResultPath)`)와 같은 꼴이다. 남은 횟수 줄 「오늘 남은 뽑기 0번」, 소진 안내(`role="status"`), 주 버튼 꼴 링크 「오늘 마지막 결과 다시 보기」 가 있고 소리·진동 켜기·게이지·「흔들기 시작」·「꾹 눌러서 뽑기」·기다림 문구·권한 안내·대체 조작 안내·실패 안내 상자는 0개다. 지금 구현이 눌리지 않는 버튼을 남기는 꼴이면 이 꼴로 고친다.
- 소진 응답에서는 효과음·진동 요청, `rememberFreshDraw`, `router.replace`, `trackEvent` 가 모두 0건이다(`done` 에 닿지 않는다).
- 남은 횟수 줄은 `CALM_REMAINING_ROW`(낱말 `min-h-[44px]`)를 써서 토글이 사라져도 높이가 같다.
- 포커스: `shouldFocusLastResult(prev, next)`(6절)가 참일 때(`loading` → `exhausted`) 「오늘 마지막 결과 다시 보기」 로 포커스를 옮긴다. 처음부터 소진으로 열린 화면에서는 옮기지 않는다(페이지를 열자마자 포커스를 가져가지 않는다).
- 서버 오류·연결 끊김은 앞 증분 그대로다(남은 횟수 그대로, 실패 안내 상자, 「다시 시도」).

### 2.4 연출 뒤 효과 순서(REQ-004, AC-007)

- 한 곳·한 번은 ADR-0050 2.2 그대로다(`resultEffectsDue`, 요청 키마다 `effectsFiredFor`). 구현의 순서(남은 횟수 → 소리·진동 → 발급 표시 → 이동)를 받아들인다(발견 6).
- 이번에 못박는 것은 관측 기준 하나다. `router.replace` 가 불리는 순간에 ① 남은 횟수 줄이 이미 줄어든 값으로 그려져 있고 ② 소리·진동 켜기가 켜져 있으면 소리 재생 요청과 진동 요청이 각 한 번 나갔고 ③ `sessionStorage` 의 `FRESH_DRAW_KEY`(`omikuji:fresh`)에 발급 표시가 있다. 셋 사이의 앞뒤는 묶지 않는다.
- ① 을 지키려면 남은 횟수 갱신이 커밋된 뒤에 이동을 불러야 한다. 단계를 `done` 으로 만드는 갱신과 같은 묶음에서 `drawPageReducer` 에 `issued` 를 보내고(남은 횟수 갱신) `done` 이 커밋된 뒤의 효과에서 ②③과 `router.replace` 를 한다. 머지본이 이미 이 꼴이면 건드리지 않는다. 머무는 시간은 더하지 않는다.
- 발급 표시의 이름과 지우는 때는 ADR-0035 2.8 그대로다. 뽑기 화면이 `rememberFreshDraw` 로 적고 결과 화면의 `OmikujiDrawTracker` 가 마운트 때 `takeFreshDraw(kstDay, drawIndex)` 로 꺼내 지운 뒤 `omikuji_draw` 를 한 번 보낸다.
- 연출이 끝나기 전(`shake`·`pull`)에는 넷 모두 0건이고 남은 횟수 줄은 뽑기 전 값이다. 움직임 줄이기에서도 순서가 같다.

### 2.5 컨트롤 모양(REQ-005, AC-008)

- 대상은 뽑기 화면·결과 화면·결과별 공유 페이지의 `main` 안 버튼(`button`), 버튼 꼴 링크(채움이나 테두리가 있는 `a`), 토글(`aria-pressed` 버튼) 전부다(UXDR-0045 결정 1). 본편 길 글자 링크, 링크 상자와 주소 줄, 게이지, 실패 안내 상자, 화선지 판·낙관, 직접 복사 칸은 대상이 아니다.
- 세 종류는 `calm.ts` 상수 하나씩만 쓴다. 주 버튼 `CALM_PRIMARY`(「흔들기 시작」·「다시 시도」·「오늘 마지막 결과 다시 보기」·「이미지로 저장」·찾을 수 없음 화면의 「오늘의 운세 뽑으러 가기」·「나도 뽑아 보기」), 테두리 버튼 `CALM_OUTLINE`(「꾹 눌러서 뽑기」·「공유」·「링크 복사」·「다시 뽑기(오늘 N번 남음)」·지난 날짜의 「오늘의 운세 뽑으러 가기」), 토글 `CALM_TOGGLE`(「소리·진동 켜기」). 사이트 공통 알약 상수(`ui.ts` 의 `buttonPrimary` 류)는 이 세 화면에서 쓰지 않는다. `ui.ts` 는 바꾸지 않는다(세 화면 밖은 알약 그대로다).
- 상수는 반경과 최소 높이를 px 임의값 낱말로 적는다. 반경은 `rounded-[8px]`, 최소 높이는 주 버튼 `min-h-[52px]`, 테두리 버튼과 토글 `min-h-[44px]` 다. 값은 DESIGN.md `rounded.calm`·`button-primary-calm`·`button-outline-calm`·`toggle-calm` 그대로이고 색은 테마 토큰 클래스만 쓴다(새 색 없음). 문구가 한 줄일 때 잰 높이가 최소 높이와 같도록 세로 안 여백과 글줄 높이의 합이 최소 높이를 넘지 않게 둔다. `a` 는 가운데 정렬 flex 로 같은 높이를 갖는다.
- 컨트롤 요소의 `rounded-` 로 시작하는 낱말은 `rounded-[8px]` 하나뿐이다. 눌리지 않는 꼴(연출 중의 두 뽑기 버튼, 「이미지를 만드는 중이에요」)은 같은 상수에 `disabled:` 변형으로 넣어 높이와 반경이 같다. `CALM_OUTLINE` 에는 바탕 낱말을 넣지 않는다. 링크 상자 안 한 쌍은 쓰는 곳이 card 바탕을 더하고 상자 밖 버튼은 바탕이 없다(UX-02).
- 문구·순서·색·포커스 고리·누름 표시는 바꾸지 않는다.
- 동의 띠는 사이트 공통 부품(조용한 버튼, 반경 6)이고 `main` 밖에 그려진다고 본다. `main` 안에 그려지면 띠를 고치지 않고 상류 결함으로 올린다(UXDR-0045 N절).

### 2.9 서비스 이름 줄(UXDR-0047)

- 사이트 틀(`[locale]/layout.tsx`)에 머리가 없어 세 화면은 본문 열 맨 앞에 서비스 이름 「교차운세」 한 줄을 둔다. 사이트 틀은 바꾸지 않는다. 세 화면 밖은 범위가 아니다.
- 그리는 곳은 부품 하나다. `OmikujiServiceNameLine`(6절)이 `p` 요소 하나에 글자 「교차운세」 를 그린다. 링크(`a`)도 버튼도 제목(`h1`~`h6`)도 아니고 `data-ux-key`·`tabIndex`·누름 처리가 없다. 머지본에 사이트 이름 문구 상수나 번역 키가 이미 있고 값이 같으면 그것을 읽는다.
- 모양은 `calm.ts` 의 `CALM_SERVICE_NAME_LINE` 한 상수다. DESIGN.md `service-name-line` 그대로 제목 서체(`font-display`, Gowun Dodum) 17px 400·행간 1.5·text 색·위아래 여백 10·아래 line 1px 구분선·아래 바깥 여백 16 이고 px 는 2.5 와 같이 임의값 낱말로 적는다. 색은 테마 토큰 클래스만 쓴다(새 색 없음). `rounded-` 낱말이 없어 `calmControlKind` 는 null 을 낸다.
- 자리: 뽑기 화면(모든 상태), 결과 화면(길·보통·흉, 지난 날짜, 찾을 수 없음), 결과별 공유 페이지(보기, 찾을 수 없음)에서 각 화면 본문의 첫 요소다. 그 뒤에 각 화면의 첫 줄(뽑기 제목, 회차 줄, 날짜 줄, 찾을 수 없음 제목)이 온다. 페이지가 그리는 본문 열 안이고 `main` 이 레이아웃 쪽에 있어도 `main` 의 내용 가운데 맨 앞이다. 한 화면에 정확히 하나다. 상태가 바뀌어도(뽑기 화면 loading·stick·error·offline·exhausted) 그대로 남는다.
- 머지본 페이지가 이미 맨 위에 서비스 이름을 따로 보이고 있으면 그것을 이 부품으로 바꾸고 둘을 두지 않는다.
- 숫자·「원」·링크가 없어 AC-003 에 걸리지 않고 AC-008 의 측정 대상이 아니다. 이벤트를 보내지 않는다.

## 3. ADR-0052 6절 사본(이 task 가 채우는 것)

```text
apps/web/components/omikuji/calm.ts
  export const CALM_PRIMARY: string   // 주 버튼. 낱말에 'rounded-[8px]' 과 'min-h-[52px]' 이 있다. gold 채움·ink 글자 17px 600·테두리 없음·열 폭 100%. disabled: 변형은 ink-soft 바탕·muted 글자. 다른 rounded- 낱말 없음
  export const CALM_OUTLINE: string   // 테두리 버튼. 낱말에 'rounded-[8px]' 과 'min-h-[44px]' 이 있다. border 1px·text 글자 14px 600. 바탕 낱말 없음(쓰는 곳이 더한다). disabled: 변형은 ink-soft 바탕·line 테두리·muted 글자
  export const CALM_TOGGLE: string    // 토글. 낱말에 'rounded-[8px]' 과 'min-h-[44px]' 이 있다. aria-pressed 로 켜짐 꼴(ink-soft 바탕·text 테두리·안쪽 1px 고리). 켜고 꺼도 테두리 굵기가 같다
  export const CALM_REMAINING_ROW: string   // 남은 횟수 줄. 낱말에 'min-h-[44px]' 이 있다
  export const CALM_CONTROL_PX: { readonly radius: 8; readonly primaryMinHeight: 52; readonly outlineMinHeight: 44; readonly toggleMinHeight: 44 }
  export type CalmControlKind = 'primary' | 'outline' | 'toggle'
  export function calmControlKind(className: string): CalmControlKind | null   // className 을 공백으로 나눈 낱말이 CALM_PRIMARY·CALM_OUTLINE·CALM_TOGGLE 가운데 하나의 낱말을 모두 가지면 그 종류, 아니면 null. 둘 이상에 맞으면 primary·toggle·outline 순서로 먼저 맞는 것
  export const CALM_SERVICE_NAME_LINE: string   // 서비스 이름 줄(2.9). 낱말에 'font-display'·'text-[17px]'·'font-normal'·'leading-[1.5]'·'py-[10px]'·'border-b'·'mb-4' 가 있다. 글자색 text·구분선 line 은 테마 토큰 클래스. 'rounded-'·'min-h-' 낱말 없음

apps/web/components/omikuji/OmikujiServiceNameLine.tsx
  export const OMIKUJI_SERVICE_NAME: '교차운세'
  export function OmikujiServiceNameLine(): ReactElement
    // <p className={CALM_SERVICE_NAME_LINE}>{OMIKUJI_SERVICE_NAME}</p> 하나. props 없음. a·button·h1~h6·data-ux-key·tabIndex·role·onClick 없음
    // 쓰는 곳: 뽑기 화면 본문, 결과 화면 본문(찾을 수 없음 포함), 결과별 공유 페이지 본문(찾을 수 없음 포함)의 첫 요소. 한 화면에 정확히 한 번

apps/web/components/omikuji/draw-state.ts
  export function shouldFocusLastResult(prev: DrawPhase, next: DrawPhase): boolean   // prev === 'loading' && next === 'exhausted'

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'. props 그대로
  // 409: postDraw 가 { kind: 'exhausted', body } → drawPageReducer 에 { type: 'exhausted', lastResultPath: body.lastResultPath }, 연출 단계에 { type: 'response_failed' }. 소리·진동·rememberFreshDraw·router.replace·trackEvent 0건
  // phase 'exhausted': remaining(0)·sold_out_message(role=status)·last_result_link(a, CALM_PRIMARY)만. sound_toggle·gauge·shake_start·hold_draw·waiting_message·permission_note·alt_hint·fail_message 0개
  // shouldFocusLastResult 가 참인 전이에서 last_result_link 에 focus()
  // done: 단계를 done 으로 만드는 갱신과 같은 묶음에서 drawPageReducer 에 issued(남은 횟수). done 이 커밋된 뒤 효과(resultEffectsDue 가 참일 때 한 번)에서 소리·진동(켜져 있을 때) → rememberFreshDraw → router.replace(resultPath)
  // 컨트롤: shake_start·retry_button·last_result_link 는 CALM_PRIMARY, hold_draw 는 CALM_OUTLINE, sound_toggle 은 CALM_TOGGLE, remaining 줄은 CALM_REMAINING_ROW
  // 본문 첫 요소는 OmikujiServiceNameLine(뽑기 화면 페이지가 패널 앞에 그리면 그 자리. 어느 쪽이든 화면에 한 번)

apps/web/components/omikuji/OmikujiResult.tsx · OmikujiSajuCta.tsx · OmikujiResultActions.tsx · OmikujiShareBox.tsx · OmikujiSaveButton.tsx   // 시그니처·props 그대로
  // 본편 안내 문단에 data-ux-key = UX_KEY_MAIN_PATH_GUIDE. showsMainPath(grade) 가 false 면 선·문단·main_path·추적기를 그리지 않는다(그대로)
  // 컨트롤: save_image·찾을 수 없음 not_found_link 는 CALM_PRIMARY, share_button·copy_link(card 바탕을 더한다)·redraw·redraw_past 는 CALM_OUTLINE
  // 결과 화면 본문(찾을 수 없음 포함)의 첫 요소는 OmikujiServiceNameLine. 그 뒤 회차 줄(지난 날짜면 날짜 줄)·찾을 수 없음 제목

apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx 와 그 찾을 수 없음 화면   // join_draw·not_found_link 는 CALM_PRIMARY. 본문 첫 요소는 OmikujiServiceNameLine

// 시험(비인수, 필수 게이트) — 이 task 몫 여섯
apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts
  it: 'omikuji calm controls spell radius and height'      // 2.5. 세 상수에 rounded-[8px] 가 있고 다른 rounded- 낱말이 없다. CALM_PRIMARY 에 min-h-[52px], CALM_OUTLINE·CALM_TOGGLE·CALM_REMAINING_ROW 에 min-h-[44px]. CALM_CONTROL_PX 값. calmControlKind 가 세 상수에 각 종류를, 빈 문자열과 'rounded-full' 에 null 을 낸다
  it: 'omikuji screens have no pill controls'              // 2.5. 소스 훑기. components/omikuji/ 와 세 라우트 디렉터리의 .ts·.tsx 에 rounded-full 0건, buttonPrimary·buttonSecondary·buttonOutline 식별자 0건
  it: 'omikuji i3 guide key stays outside the i2 list'     // 2.2. UX_KEY_MAIN_PATH_GUIDE 값, EPIC_20261119_I2_KEYS 에 없고 그 목록 길이는 32
  it: 'omikuji focus moves only on sold-out response'      // 2.3. shouldFocusLastResult 가 loading→exhausted 만 true(idle→exhausted, exhausted→exhausted, loading→error 는 false)
  it: 'omikuji service name line is plain text'            // 2.9. CALM_SERVICE_NAME_LINE 의 낱말(위 일곱 있음, rounded-·min-h- 없음), calmControlKind 가 null. react-dom/server 의 renderToStaticMarkup(<OmikujiServiceNameLine />) 이 p 요소 하나이고 글자가 '교차운세', a·button·h1~h6·data-ux-key·tabindex 0개
  it: 'omikuji screens render the service name line once'  // 2.9. 소스 훑기. 뽑기 화면·결과 화면·결과 찾을 수 없음·공유 페이지·공유 찾을 수 없음을 그리는 파일(첫 task 가 N절에 적은 목록)마다 '<OmikujiServiceNameLine' 을 쓴 곳이 정확히 1건(한 파일이 두 화면을 그리면 화면마다 1건). 저장 이미지 표기(「교차운세 crossfate.app」)를 그리는 파일은 훑지 않는다
  // ADR-0047·0050 6절의 게이트 시험은 그대로 둔다
```

`omikuji screens have no pill controls` 의 지역 변수 이름 `buttonOutline` 도 식별자 0건에 든다. 지금 `OmikujiDrawPanel.tsx`·`OmikujiResult.tsx` 의 지역 상수 `buttonOutline` 은 이름째 없앤다.

## 4. 화면 명세 컨트롤 표(UX-01·02·03 사본)

UX-01 뽑기 화면:

| 컨트롤 | 요소 | 종류 | 높이 | 반경 | 나오는 상태 |
|---|---|---|---|---|---|
| 소리·진동 켜기 | `button`(`aria-pressed`) | 토글 | 44 이상 | 8 | default, sound_on, loading, stick, error, offline |
| 흔들기 시작 | `button` | 주 버튼(장밋빛 채움) | 52 | 8 | default. loading·stick 에서는 눌리지 않는 꼴 |
| 꾹 눌러서 뽑기 | `button` | 테두리 버튼 | 44 | 8 | default, sound_on. loading·stick 에서는 눌리지 않는 꼴 |
| 다시 시도 | `button` | 주 버튼 | 52 | 8 | error, offline |
| 오늘 마지막 결과 다시 보기 | 버튼 꼴 링크(`a`) | 주 버튼 | 52 | 8 | empty |

- 주 버튼: gold 채움, ink 글자 17px 600, 테두리 없음, 열 폭 100%. 한 상태에 하나만 있다.
- 테두리 버튼: card 바탕, border 1px 테두리, text 글자 14px 600, 열 폭 100%.
- 토글: 꺼짐은 card 바탕·border 1px 테두리. 켜짐은 ink-soft 바탕·text 1px 테두리에 안쪽 같은 색 1px 고리다. 테두리 굵기가 같아 켜고 꺼도 너비·높이가 같다. 좌우 여백 16.
- 눌리지 않는 꼴(`disabled`): 주 버튼은 ink-soft 바탕·muted 글자, 테두리 버튼은 ink-soft 바탕·line 테두리·muted 글자다. 높이와 반경은 눌리는 꼴과 같다.
- 포커스 고리(gold-soft 2px, 2px 띄움)와 누름 표시는 사이트 공통 그대로다.

UX-02 결과 화면:

| 컨트롤 | 요소 | 종류 | 높이 | 반경 | 나오는 상태 |
|---|---|---|---|---|---|
| 이미지로 저장 | `button` | 주 버튼(장밋빛 채움) | 52 | 8 | bottom, hyungbottom, past, error. 만드는 중에는 눌리지 않는 꼴 |
| 공유 | `button` | 테두리 버튼 | 44 | 8 | bottom, hyungbottom, past, error |
| 링크 복사 | `button` | 테두리 버튼 | 44 | 8 | bottom, hyungbottom, past, error |
| 다시 뽑기(오늘 N번 남음) | 버튼 꼴 링크(`a`) | 테두리 버튼 | 44 | 8 | 같은 날의 bottom, hyungbottom, error |
| 오늘의 운세 뽑으러 가기(지난 날짜) | 버튼 꼴 링크(`a`) | 테두리 버튼 | 44 | 8 | past |
| 오늘의 운세 뽑으러 가기(찾을 수 없음) | 버튼 꼴 링크(`a`) | 주 버튼 | 52 | 8 | empty |

- 대상이 아닌 것: 본편 길 글자 링크, 링크 상자(card 바탕·line 테두리·반경 8 의 상자)와 그 안의 주소 한 줄, 직접 복사 칸(`textarea`), 화선지 판(반경 2), 낙관(반경 2), 서비스 이름 줄.
- 화면 순서: 서비스 이름 줄 → 회차 줄 → 단계 이름 → 화선지 판 → 풀이 → 오늘 해 볼 일 → 이미지로 저장 → 저장 상태 문단 → 저장 안내 → 링크 상자 → 다시 뽑기 → 길·보통 결과만 본편 길 묶음.
- 찾을 수 없음: 서비스 이름 줄 「교차운세」, 제목 「이 뽑기를 찾을 수 없어요」, 안내 「주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.」, 주 버튼 「오늘의 운세 뽑으러 가기」 → 뽑기 화면.

UX-03 결과별 공유 페이지:

| 컨트롤 | 요소 | 종류 | 높이 | 반경 | 나오는 상태 |
|---|---|---|---|---|---|
| 나도 뽑아 보기 | 버튼 꼴 링크(`a`) | 주 버튼(장밋빛 채움) | 52 | 8 | default |
| 오늘의 운세 뽑으러 가기 | 버튼 꼴 링크(`a`) | 주 버튼 | 52 | 8 | empty |

- 화면 순서: 서비스 이름 줄 → 날짜 줄 → 단계 이름 → 화선지 판 → 풀이 요약 → 선 아래 안내 한 줄과 「나도 뽑아 보기」.

소진 안내 문구(UX-01 3절): 「오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요.」. 남은 횟수 0: 「오늘 남은 뽑기 0번」. 서비스 이름 줄: 「교차운세」.

## 5. 세 라우트 틀 `data-calm` 과 calm 반경 토큰(2026-11-27 재계획)

- 원본: `product:epics/epic-20261119-i3/questions.md` (`git_blob` f3b6d1e0eb1db154564bbfaa49450e12f56c67b5), `product:decisions/uxdr/0039-calm-draw-screens.md` (`git_blob` 0666c51ad19b93c7c069f90dbadbb166c2a37ac8)
- 시험 원문: Source `test/acceptance/epic-20261119/tc-001-calm-source.test.ts`(QA 소유. 읽기만 한다)

열린 질문 원문(questions.md 사본):

> Q-epic-20261119-i3-01 [S4a] 앞 증분 시험 TC-epic-20261119-001 의 단언 (3)·(5)가 다섯 갈래 밖이라 TASK-1 이 needs_human 으로 멈췄다. (3)은 세 라우트 틀의 `data-calm="true"`, (5)는 테마 파일의 rounded calm 8px 토큰이다. 둘 다 승인된 ADR-0047 2.4 가 정한 앱 동작인데 앱에 없다(바탕 빛은 `globals.css` 의 `body` 공통 틀이 그려 ADR-0047 의 「공통 틀이면 data-calm 으로 끈다」 조건에 든다). 앞 증분 epic-20261119 TASK-2 의 draft PR #789 가 둘을 만들었지만(`@theme` 의 `--radius-calm: 8px`, `body:has([data-calm="true"])` 규칙) 11-21 부터 머지되지 않았다. 어떻게 닫나? (추천: 엔지니어 task 하나를 더해 세 라우트 틀에 `data-calm="true"` 를 달고 그 틀에서만 살구·라일락 빛을 끄고 `globals.css` `@theme` 에 rounded calm 8px 토큰 하나를 더한다. 다른 라우트 화면은 바꾸지 않는다. TASK-1 은 그 task 뒤로 두고 시험은 고치지 않는다 / 테스트 계획에서 두 단언을 뺀다. 승인된 ADR 동작을 시험에서 지우는 것이라 품질을 낮춘다)

UXDR-0039 2절 사본(바탕): 바탕은 아이보리(ink) 한 색이다. 이 세 화면에는 살구·라일락 번짐을 깔지 않는다. 이 세 화면 밖(메인, 입력, 결제, 유형 페이지 등)은 건드리지 않는다.

`TC-epic-20261119-001` 이 보는 것(시험 파일 요약. 판정은 파일 본문이 정본이다):

| 단언 | 보는 것 | 이 task 가 하는 일 |
|---|---|---|
| (1) | `apps/web/components/omikuji/` 의 `.ts`·`.tsx`(`__tests__`·`ux-key.ts` 제외)에 `w-[…px]`·`min-w-[…px]`·`max-w-[…px]` 0건 | 새로 넣지 않는다 |
| (2) | 컴포넌트와 세 라우트 `page.tsx` 의 주석 밖에 hex·`rgb(`·`hsl(`·`oklch(` 0건 | 새로 넣지 않는다 |
| (3) | 세 라우트 `page.tsx`(뽑기·결과·공유) 소스에 `data-calm="true"` 글자가 각 1번 이상 | 단다 |
| (4) | `CALM_PRIMARY`·`CALM_OUTLINE`·`CALM_TOGGLE` 이 빈 문자열이 아니고, 그 셋과 컴포넌트 파일(주석 밖)에 `rounded-full` 0건 | 컨트롤 교체로 닫는다 |
| (5) | 테마 파일(`apps/web/app/globals.css`)에 `calm` 이 든 줄이 있고 그 줄이나 앞뒤 줄에 `8px`, 그 줄과 앞 세 줄 안에 `rounded`·`radius` 가 있다 | `@theme` 에 `--radius-calm: 8px;` 를 더한다 |

구현 지침:

- `globals.css`: `@theme { … }` 안에 `--radius-calm: 8px;` 한 줄. `body { … }` 규칙 뒤에 `body:has([data-calm="true"]) { background: var(--color-ink); }` 꼴 규칙 하나. 새 색 값을 쓰지 않으므로 `ui_lint` 의 `design_color_drift` 에 걸리지 않는다. 기존 `body` 규칙은 그대로 두어 세 화면 밖의 바탕 빛은 바뀌지 않는다.
- 뽑기 화면·공유 페이지 `page.tsx`: 이미 있는 `main` 요소에 `data-calm="true"` 를 더한다.
- 결과 화면 `page.tsx`: 기본 내보내기 `OmikujiResultPage` 가 `out.element` 를 `data-calm="true"` 를 단 틀 요소(`div`)로 감싸 돌려준다. `resolveOmikujiResultPage` 의 반환 꼴은 바꾸지 않는다(시험이 그 `element` 를 직접 그린다). 틀 요소는 `main` 이 아니다(`renderSiteChrome` 이 `main` 1개를 본다).
- 두 찾을 수 없음 라우트(`not-found.tsx`)도 바깥 틀에 `data-calm="true"` 를 단다. 찾을 수 없음 화면도 세 화면의 상태다(UXDR-0047).
- 바탕 빛을 끄는 것은 화면 모양 변경이라 S5 화면 검토가 승인 시안(바탕 ink 한 색)과 견준다.
