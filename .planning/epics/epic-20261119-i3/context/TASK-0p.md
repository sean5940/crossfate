# TASK-0p 정본 사본

워커는 Product 를 읽지 못하므로 테스트 계획의 공통 규칙과 TC 여덟 원문, 실행 환경을 그대로 옮겼다.

- 원본: `product:epics/epic-20261119-i3/test-plan.md` (입력 매니페스트 `git_blob` 656312941d8b71fa47b7ace356190896ad3da634)
- 함께 따르는 시그니처: `context/TASK-0a.md` 3절(ADR-0052 6절 사본, `git_blob` 191d2ec8b103b8f4f550a9562d1985c71d90cbf7)
- 앞 증분 공통 항목(「시험 세계」·「페이지 deps」·「결과 화면 렌더」·「발급 요청」·「가짜 서버」·「이동」·「누르고 있기」·「GA4 대역」·「화면에 들어옴」·「움직임 줄이기 대역」·「토큰·요청 키」·「시각 대역」·「남은 횟수 읽기」)은 앞 증분 인수 시험 `test/acceptance/epic-20261119-i2/`·`test/acceptance/epic-20261119/` 의 도우미와 Source `.planning/epics/epic-20261119-i2/context/TASK-0p.md` 사본을 본다.

## 1. 머리말과 공통 규칙(테스트 계획 머리말·1절 사본)

코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261119-i3-003 ...', ...)`. 테스트 태그에는 두지 않는다.
지금 동작이 그대로인지 보는 새 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(TC-001·004·005).

| oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
|---|---|---|
| integration | Node 환경 시험 프로세스 안에서 함수를 부르거나 자식 프로세스·파일을 읽고 반환값을 본다. 브라우저와 네트워크가 필요 없다 | `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE`(acceptance-run.ts), `handleDrawRequest`(draw-handler.ts), `createOmikujiTestWorld`·`listDrawRows`, `node:fs` |
| widget | jsdom 에서 `@testing-library/react` 로 화면 컴포넌트나 페이지 진입점이 낸 요소를 렌더하고 `fireEvent` 와 가짜 타이머로 누르고 시계를 앞당기며 `fetch`·`IntersectionObserver`·`matchMedia`·소리·진동 대역의 기록과 GA4 기록, `sessionStorage`, `document.activeElement` 를 본다 | `OmikujiDrawPanel`, `resolveOmikujiResultPage`·`renderOmikujiSharedPage`, `renderSiteChrome`·`omikujiNotFoundElement`·`createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`·`stubAudio`·`stubVibrate`·`stubMatchMedia`(test-support), `calmControlKind`·`CALM_CONTROL_PX`(calm.ts), ADR-0024 `installGtagProbe`·`renderWithConsent` |

공통 규칙: 앞 증분 계획(epics/epic-20261119-i2/test-plan.md 와 그 문서가 가리키는 epics/epic-20261119·omikuji-draw-i3·omikuji-draw/test-plan.md) 1절의 같은 이름 항목(「시험 세계」·「페이지 deps」·「결과 화면 렌더」·「발급 요청」·「가짜 서버」·「이동」·「누르고 있기」·「GA4 대역」·「화면에 들어옴」·「움직임 줄이기 대역」·「토큰·요청 키」·「시각 대역」·「남은 횟수 읽기」)은 이 계획이 그대로 가져온다. 아래는 이 에픽이 더하거나 바꾸는 것만 적는다.

- Key 표기: 이번 증분은 Key 를 옮기지 않는다(UXDR-0045 결정 4). 새 Key 는 `G = 'ux.epic_20261119_i3.02.main_path_guide'` 하나다. 나머지는 keys.md N절이 적은 앞 Key 를 쓴다. 이 문서는 `ux.epic_20261119_i2.<NN>.<element>` 를 `e.<NN>.<element>` 로 줄여 적는다(예: `e.01.remaining`·`e.02.main_path`). 테스트는 Key 값을 테스트 안 상수로 글자째 두고 `[data-ux-key="..."]` 로 찾는다. `ux-key.ts` 의 상수를 widget TC 가 import 하지 않는다.
- 머리 단언: 각 TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(plan-qa-07).
- 시각과 날짜(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `DAY0 = '2026-12-01'`, `T1 = '2026-12-02T03:00:00.000Z'`, `DAY1 = '2026-12-02'`.
- 시간표 상수(독립 계산, 구현 상수를 import 해 견주지 않는다): `MIN_SHAKE = 4 × 280 = 1120`, `PULL_TOTAL = 560 + 700 = 1260`, 움직임 줄이기의 막대 단계 700, 안전 여유 `SETTLE = 5000`. 연출 시각의 기준 `t0` 는 게이지가 100 에 닿아 요청을 보내는 그 시계 값이다.
- 단계: `HYUNG = ['sohyung','junghyung','daehyung']`, `NON_HYUNG = ['daeun','jungun','soun','botong']`.
- 뽑기 확정: 「누르고 있기」 로 `e.01.hold_draw` 에 `fireEvent.pointerDown` 뒤 시계를 앞당기고 `fireEvent.pointerUp` 한다(`input=alt`).
- 소리 켜기: `e.01.sound_toggle` 을 눌러 `aria-pressed="true"` 로 만든다. 소리는 `stubAudio()` 의 재생 수(이하 `audio.plays`), 진동은 `stubVibrate()` 의 `calls` 로 읽는다.
- 발급 표시: `sessionStorage.getItem('omikuji:fresh')`(ADR-0035 `FRESH_DRAW_KEY`). 값의 꼴은 보지 않고 있음(null 이 아닌 비어 있지 않은 문자열)과 없음(null)만 본다. TC 마다 `sessionStorage` 를 비우고 시작한다.
- 끝까지 내림: 「화면에 들어옴」 대역이 모은 관찰 요소 전부에 `reveal(el, 1)` 을 보낸다(이하 `revealAll()`).
- 금지 값 상수(TC-003·004): `PRICE = /[0-9][0-9,]*\s*원/`, `BUY_PARTS = ['/checkout', '/pay', 'purchase', '/result/pay']`(`a` 요소의 `href` 에서 찾는다. 앞 증분 계획의 주소 조각 기준 그대로다), `BUY_WORDS = ['구매', '결제', '살래요']`, 본편 길 글 `MAIN_PATH_TEXT = '생년월일로 교차운세 보기'`.
- 바닥의 안내 링크: `footer` 안 `a` 가운데 글에 `POLICY_WORDS = ['약관', '처리방침', '환불', '문의', '사업자']` 의 낱말이 든 링크는 구매 링크 판정(`BUY_PARTS`·`BUY_WORDS`)에서 뺀다(PRD N절 발견 2). `PRICE` 판정에서는 빼지 않는다.
- 문구: 컨트롤과 안내의 고정 문구는 화면 명세 3절 값을 테스트 안 상수로 옮긴다. 시조·풀이는 글자째 견주지 않는다.

## 2. TC 원문(테스트 계획 2절 사본)

### TC-epic-20261119-i3-001 앞 증분 인수 시험 디렉터리 넷을 한 번 돌리면 실패·로딩 실패·건너뜀·todo 가 모두 0건이고 시험 수가 기준보다 줄지 않았다
verifies: AC-epic-20261119-i3-001; oracle: integration; baseline: green

- 전제: Node 환경(`// @vitest-environment node`). acceptance-run.ts 에서 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 한다. `MUST = ['test/acceptance/omikuji-draw-i2', 'test/acceptance/omikuji-draw-i3', 'test/acceptance/omikuji-draw-i4', 'test/acceptance/omikuji-draw-i5']`(테스트 안 독립 상수). 먼저 `process.env.OMIKUJI_NESTED_RUN` 이 비어 있고 `OMIKUJI_ACCEPTANCE_BASELINE` 에 `MUST` 네 키가 모두 있으며 값이 1 이상의 정수인지 본다. 시험 제한 시간은 330000ms 로 준다(`timeoutMs` 보다 길게, ADR-0052 7절). 이 에픽의 디렉터리(`test/acceptance/epic-20261119-i3`)는 인자로 넘기지 않는다.
- 동작: `run = await runAcceptanceDirs(MUST, { timeoutMs: 300000 })` 를 한 번 부른다.
- 관측 결과: (1) `run.dirs` 가 `MUST` 와 같고 `run.perDir` 의 키가 정확히 그 넷이다. (2) 디렉터리마다 `failed` 0, `failedFiles` 0, `skipped` 0, `todo` 0 이고 `passed === total` 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다(시험을 지워 통과시키지 않았다). (3) 합계도 `run.failed`·`run.failedFiles`·`run.skipped`·`run.todo` 가 0 이고 `run.failedNames`·`run.skippedNames` 가 빈 배열이다. 어긋나면 실패 메시지에 디렉터리와 `failedNames`·`skippedNames` 를 낸다.

### TC-epic-20261119-i3-002 뽑기 계보의 나머지 인수 시험 디렉터리 넷을 한 번 돌리면 실패와 로딩 실패가 0건이고 판정 기준이 기대는 이벤트 시험이 통과한 쪽에 있다
verifies: AC-epic-20261119-i3-002; oracle: integration; observes: EVT-epic-20261119-i3-03, EVT-epic-20261119-i3-04, EVT-epic-20261119-i3-05, EVT-epic-20261119-i3-07

- 전제: TC-001 과 같은 환경·import·제한 시간이고 머리 단언은 이 TC 안에서 `SHOULD` 네 키로 다시 한다. `SHOULD = ['test/acceptance/omikuji-draw', 'test/acceptance/epic-20261119', 'test/acceptance/epic-20261119-i2', 'integration_test/acceptance/omikuji-draw']`. 이벤트 시험 앞머리 `WATCH = ['TC-epic-20261119-i2-003', 'TC-epic-20261119-i2-005', 'TC-epic-20261119-i2-007']`(앞 증분 계획에서 차례로 `omikuji_draw` 의 `visit=first`·`return`, `omikuji_share_view`·`omikuji_share`, `checkout_view`·`purchase_button_click` 이 나는지 보는 TC 다). `node:fs` 로 저장소 루트의 `test/acceptance/epic-20261119-i2/` 아래 `.ts`·`.tsx` 파일 텍스트를 읽는다.
- 동작: (가) `run = await runAcceptanceDirs(SHOULD, { timeoutMs: 300000 })` 를 한 번 부른다. (나) 읽은 파일 텍스트에서 `WATCH` 의 각 앞머리가 나오는 횟수를 센다.
- 관측 결과: (가) `run.perDir` 의 키가 정확히 `SHOULD` 넷이고 디렉터리마다 `failed` 0, `failedFiles` 0 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다. `run.failedNames` 가 빈 배열이다(건너뜀 수는 이 TC 가 0 을 요구하지 않는다. AC-002 는 실패 0건이다). (나) `WATCH` 의 각 앞머리가 파일 텍스트에 1번 이상 나오고, `run.failedNames`·`run.skippedNames` 에 그 앞머리로 시작하는 이름이 0개다(세 시험이 있고 실패도 건너뜀도 아니므로 통과했다). 어긋나면 실패 메시지에 `failedNames` 를 낸다.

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

## 3. 실행 환경(테스트 계획 4절 사본)

- 테스트 루트: 자동 TC 는 모두 `test/acceptance/epic-20261119-i3/` 에 둔다(ADR-0052 7절). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance …`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
- 실행기: vitest. integration TC(001·002·005) 파일 머리에 `// @vitest-environment node`, widget TC(003·004·006·007·008) 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
- 자식 실행(TC-001·002): `runAcceptanceDirs` 가 저장소 루트에서 인수 시험 실행 명령(`corepack pnpm test <dirs…>`)을 자식 프로세스로 돌린다. 두 TC 가 각각 네 디렉터리를 한 번씩 돌려 앞 증분 여덟 디렉터리가 인수 시험 job 안에서 한 번 더 돈다. 이 에픽의 디렉터리는 인자로 넘기지 않는다(자기 자신을 다시 돌리지 않는다). 두 TC 는 제한 시간을 330000ms 로 주고 `timeoutMs` 는 300000 이다.
- 저장소: widget TC 는 `createOmikujiTestWorld` 의 `db: 'memory'` 를 쓴다. TC-005 는 `'sqlite'`·`'file'` 두 구현에서 돈다. 이 증분은 표·이관을 건드리지 않는다.
- 시간대: 테스트는 `TZ` 를 정하지 않는다. KST 날짜는 시험 세계 시계가 정하고 연출 TC 는 `vi.useFakeTimers()` 로 시계를 고정해 `vi.advanceTimersByTimeAsync` 로 앞당긴다. CSS 애니메이션 종료를 기다리지 않는다.
- 환경 값: `GA4_MEASUREMENT_ID`·`MONETIZATION_MODE`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0052 7절). 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
- 외부 호출: 운영 GA4·운영 D1·네트워크에 닿지 않는다. 소리는 `stubAudio()`, 진동은 `stubVibrate()`, 이벤트는 `installGtagProbe` 로 본다.
- 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. user-event 는 들이지 않는다(모든 누름은 `fireEvent`).

## 4. red·green 기대(테스트 계획 N절 요약)

- `baseline: green`: TC-001(must 네 디렉터리가 기준 커밋에서 이미 통과한다는 추정), TC-004(길·보통 본편 길과 두 이벤트는 앞 증분 동작), TC-005(서버 한도는 바뀌지 않는다).
- 쓰는 시점에 red: TC-002(`TC-epic-20261119-001` 이 기준 커밋에서 fail), TC-003(새 Key `G`), TC-006(소진 응답 뒤 포커스 `shouldFocusLastResult`), TC-007(이동 순간 남은 횟수 줄이 이미 줄어 그려져 있어야 한다), TC-008(`calmControlKind`·`CALM_CONTROL_PX` 와 세 화면 calm 상수).
