# context/TASK-0d: 테스트 계획 원문과 인수 시험 작성 규칙

S4b 워커가 읽는 정본 사본이다. 워커는 Product 저장소를 읽지 못한다. 2~4절은 승인된 테스트 계획을 글자 그대로 옮겼고 5절은 S4a 가 정한 작성 규칙이다. 시험 도움 `web-server.ts` 의 시그니처는 `context/TASK-0a.md` 3절(ADR-0057 6절 원문)이다.

## 1. 출처

| 사본 절 | 원본(Product 경로) | git_blob |
|---|---|---|
| 2 | `epics/three-js-bucket/test-plan.md` 머리말·1절 | 9fa0621d5d2c11e8564361cb435e63fb53b4b978 |
| 3 | 같은 파일 2절 TC-three-js-bucket-001~011 | 9fa0621d5d2c11e8564361cb435e63fb53b4b978 |
| 4 | 같은 파일 4·5절 | 9fa0621d5d2c11e8564361cb435e63fb53b4b978 |
| 5 | S4a 작성 규칙(원문 아님) | - |
| 참고 | `decisions/adr/0057-three-bucket-lazy-scene.md` 6·7절 | cc67dd6b8034d7aab9d47d2822c78ba458201dc2 |

## 2. 테스트 계획 머리말과 1절(원문)

코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-three-js-bucket-001 SVG 판 뒤에 3D 통이 넘겨받는다', ...)`. 테스트 태그에는 두지 않는다.
AC 순서대로 TC-001~008 이 AC-001~008 을 하나씩 덮는다(release.json 스모크 `tc` 의 `TC-three-js-bucket-008` 이 AC-008 TC 다). 그 뒤에 AC-005 의 이벤트 갈래 TC-009, AC-004 의 프레임 하한 갈래 TC-010, 앞 이벤트 보존 TC-011, 실기기 서명 TC-012 를 더했다.
지금 동작이 그대로인지 보는 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(TC-011 하나, 까닭은 N절).

### 1. 범위와 전략

이 증분은 새 화면·문구·색이 없고 뽑기 화면 산통 자리(200×208) 하나를 three.js 판이 넘겨받게 한다. 위험은 여섯이다.

1. three 가 첫 화면·뽑기 화면이 처음 받는 자바스크립트에 들어가 속도가 나빠지는 일(AC-002·003).
2. 넘겨받기가 안 되거나 엉뚱한 때(뽑는 중) 되거나, 튀어 오르는 막대가 여럿이거나 서버 결과와 다른 일(AC-001).
3. 실패·시간 초과·느림·문맥 잃음에서 SVG 판으로 물러서지 못해 뽑기가 막히는 일(AC-004).
4. 움직임 줄이기·오프라인·WebGL 없음에서 three 를 받는 일(AC-005).
5. 배정이 반반이 아니거나 세션 안에서 바뀌거나 쿠키·localStorage 로 새는 일, `omikuji_render`·`omikuji_draw` 의 `render` 가 어긋나거나 매개변수가 늘어나는 일(AC-006·007). 이 둘이 틀리면 판정 지표(MET-01~04)가 모두 틀린다.
6. 센서 값·프레임 수가 요청·속성에 새거나 안내·동의가 바뀌는 일(AC-008).

여덟 AC 는 모두 must 이고 모두 자동 TC 가 덮는다. TC-012(실기기 서명)는 보기를 사람이 보는 보탬이고 혼자 덮는 AC 가 없다.

두 갈래로 시험한다(ADR-0057 7절 CIC-0002).

| oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
|---|---|---|
| widget | jsdom 에서 `@testing-library/react` 로 뽑기 패널·산통 자리·결과 화면을 렌더하고, three 대신 장면 대역으로 판 표·넘겨받기·물러서기·이벤트·속성을 본다 | `OmikujiDrawPanel`, `OmikujiBucketSlot`(props 주입 `storage`·`random`·`detectWebGL2`·`online`·`loadScene`), `RENDER_ARM_KEY`·`OMIKUJI_RENDERS`(render-variant.ts), `OMIKUJI_GRADES`, test-support 의 `fakeBucketSceneModule`·`FakeBucketScene`·`isBucketShown`·`seedRenderArm`·`stubMatchMedia`·`installGtagProbe`(ADR-0024)·앞 계획 도우미, `dumpOmikujiDisclaimerBaseline`(ADR-0056) |
| integration | Node 환경 시험 안에서 운영과 같은 빌드를 로컬 `next start` 로 띄워 HTML·스크립트를 읽거나 Playwright 로 브라우저를 띄워 요청·DOM·LCP 를 본다. 또는 자식 vitest 로 앞 증분 인수 시험을 돌린다 | `startProductionWeb`·`initialScriptUrls`·`THREE_MARKERS`·`threeMarkersIn`·`launchChromium`·`measureMobileLcp`(test/acceptance/three-js-bucket/web-server.ts), ADR-0052 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` |
| device_manual | 로컬 운영 빌드를 실제 GPU 가 있는 브라우저·폰에서 열어 사람이 보고 서명(SGN)한다 | 없음 |

공통 규칙: 앞 증분 계획(epics/svg-css-8-280ms/test-plan.md 1절과 그것이 가져온 epics/epic-20261119-i2·epic-20261119 계획 1절)의 같은 이름 항목(「시험 세계」·「페이지 deps」·「결과 화면 렌더」·「결과 화면 이어 그리기」·「가짜 서버」·「이동」·「누르고 있기」·「센서 문맥」·「GA4 대역」·「시각 대역」·「흔들어 뽑기」·「꾹 눌러 뽑기」, `feedShake`, 요청 키 상수)은 이 계획이 그대로 가져온다. 아래는 이 에픽이 더하거나 바꾸는 것만 적는다.

- 시험 위치: 모든 자동 TC 는 `test/acceptance/three-js-bucket/` 아래에 둔다(ADR-0057 7절). TC-002·003·005·011 은 파일 머리에 `// @vitest-environment node`, 나머지는 jsdom 이다.
- Key 표기(테스트 안 독립 상수, 구현 상수를 import 해 견주지 않는다): 이 에픽 새 Key `SLOT = 'ux.three_js_bucket.01.bucket_slot'`, `CANVAS = 'ux.three_js_bucket.01.bucket_3d'`(keys.md 2절). 앞 Key `BUCKET = 'ux.epic_20261119_i2.01.bucket'`, `STICK = 'ux.epic_20261119_i2.01.pulled_stick'`, `HOLD = 'ux.epic_20261119_i2.01.hold_draw'`, `SHAKE_START = 'ux.epic_20261119_i2.01.shake_start'`, `GAUGE = 'ux.epic_20261119_i2.01.gauge'`, `GRADE = 'ux.epic_20261119_i2.02.grade_name'`(keys.md N절). `[data-ux-key="..."]` 로 찾는다.
- 값 표(테스트 안 독립 상수, ADR-0057 6절 `RENDER_LIMITS`·DESIGN.md `motion` 을 옮긴 것): `LOAD_TIMEOUT = 4000`, `WARMUP = 600`, `WARMUP_FPS = 24`, `HANDOVER = 200`, `HOLD_MS = 1500`, `MIN_SHAKE = 560`, `PULL_RISE = 660`, `PULL_FULL = 820`, `FRAME = 16`, `SETTLE = 5000`, `ARM_KEY = 'omikuji:render-arm'`, `RENDERS = ['webgl', 'fallback', 'svg_control', 'svg_only']`, `DRAW_KEYS = ['grade', 'draw_index', 'input', 'visit', 'render']`.
- 장면 대역(jsdom): `fake = fakeBucketSceneModule({ fps })`. 패널을 렌더하는 TC 는 `vi.mock` 으로 `apps/web/components/omikuji/bucket-3d/load.ts` 의 `loadBucketSceneModule` 을 `fake.load` 를 부르는 `vi.fn` 으로, `apps/web/components/omikuji/webgl-support.ts` 의 `canUseWebGL2` 를 TC 가 값을 정하는 `vi.fn` 으로 바꾼다(운영 코드에 시험용 스위치를 두지 않는다, ADR-0057 7절). 산통 자리만 렌더하는 TC 는 같은 대역을 props(`loadScene`·`detectWebGL2`)로 넘긴다. 정상 장면은 `fps: 60` 이다.
- 3D 판 받기: 「3D 문맥」 은 움직임 켬(`stubMatchMedia({ '(prefers-reduced-motion: reduce)': false })`), 온라인(`navigator.onLine` true), `canUseWebGL2` 가 true, `seedRenderArm('webgl')` 이다. 「넘겨받기까지 앞당김」 은 `FRAME` 단위로 앞당기며 `SLOT` 의 `data-render` 가 `webgl` 이 될 때까지 기다리고(최대 `LOAD_TIMEOUT - FRAME`) 그 뒤 `HANDOVER + FRAME` 을 더 앞당기는 것이다.
- 보임 판정: `isBucketShown(el)`(계산된 `visibility` 가 `hidden` 이 아니고 `opacity` 가 `'0'` 이 아니며 `hidden` 속성이 없다). 요소가 문서에 없으면 보이지 않는 것으로 친다.
- 이벤트 읽기: `probe = installGtagProbe({ consent, measurementId: 'G-TEST0000' })`. `probe.calls` 에서 이름별 이벤트와 실은 값(gtag 제어 키 `transport_type`·`event_callback`·`event_timeout` 을 뺀 나머지)을 읽는다. 「렌더 열」 은 한 페이지 렌더 동안 나간 `omikuji_render` 의 `render` 값을 나간 순서로 늘어놓은 배열이다.
- 브라우저 갈래(TC-002·003·005): `startProductionWeb()` 는 운영과 같은 `next build` 결과를 빈 포트의 `next start` 로 띄운다. `GA4_MEASUREMENT_ID` 를 넣지 않아 브라우저 갈래는 GA4 이벤트를 보지 않고 DOM 과 요청만 본다(이벤트는 jsdom 갈래가 본다). 배정은 `page.addInitScript` 로 `sessionStorage.setItem('omikuji:render-arm', arm)` 을 넣어 정한다. 「three 덩어리」 는 응답 본문에 `threeMarkersIn` 이 하나 이상을 낸 자바스크립트 응답이다.
- 머리 단언: 각 TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다, plan-qa-07).

## 3. 테스트 계획 2절 TC-001~011(원문)

### TC-three-js-bucket-001 3D 문맥에서 뽑기 화면을 열면 SVG 산통이 먼저 보이고 장면이 준비된 뒤 같은 자리의 캔버스가 넘겨받으며 흔들어 뽑으면 통 위로 튀어 오른 막대가 하나이고 결과 화면 등급이 서버 응답 등급과 같다
verifies: AC-three-js-bucket-001; oracle: widget

- 전제: jsdom. 3D 문맥. 장면 대역 `fps: 60`. 시각 대역. 「시험 세계」·가짜 서버(즉시 응답). 「센서 문맥」 `available-android`. 머리 단언: `isBucketShown` 이 `style="opacity:0"` 인 빈 `div` 에서 false, 아무 스타일 없는 `div` 에서 true 다.
- 동작: (가) 패널을 렌더하고 렌더 직후 `SLOT`·`BUCKET`·`CANVAS` 수와 `SLOT` 의 `data-render`, `BUCKET`·`CANVAS` 의 보임을 적는다. (나) 「넘겨받기까지 앞당김」 을 하고 같은 값을 적는다. `webgl` 이 된 시계 값이 `LOAD_TIMEOUT` 보다 작은지 적는다. (다) `SHAKE_START` 를 누르고 `feedShake(2 × SHAKE_TARGET_BASE)` 로 확정한다. 확정 직후 `CANVAS` 의 `data-stage`·`data-pulled` 와 `STICK` 수를 적는다. (라) `MIN_SHAKE` 앞당겨 `data-stage` 가 `pull` 인지 보고, `PULL_RISE + FRAME` 앞당긴 뒤(`done` 전) `CANVAS` 의 `data-stage`·`data-pulled`, `BUCKET` 의 `data-stage`, `STICK` 수, `fake.scenes[0].calls` 의 `settleAndPull` 호출을 적는다. 가짜 서버 응답의 등급을 `g` 로 적는다. (마) `SETTLE` 앞당겨 「결과 화면 이어 그리기」 로 결과 화면을 렌더하고 `GRADE` 글자를 적는다.
- 관측 결과: (1) (가) `SLOT`·`BUCKET` 이 각 정확히 1개이고 `data-render === 'pending'` 이며 `BUCKET` 이 보이고 `CANVAS` 가 보이지 않는다. `BUCKET` 과 `CANVAS`(있으면)는 `SLOT` 의 자손이다. (2) (나) `data-render === 'webgl'` 이고 그 시계 값이 `LOAD_TIMEOUT` 보다 작으며 `CANVAS` 가 정확히 1개이고 보이며 `aria-hidden="true"` 이고 `BUCKET` 은 보이지 않는다. `fake.scenes.length === 1` 이다. (3) (다) 확정 직후 `data-pulled === '0'` 이다. (4) (라) `CANVAS` 의 `data-stage` 가 `BUCKET` 의 `data-stage` 와 같고 `pull` 이며 `data-pulled === '1'` 이고 `STICK` 이 0개다(SVG 막대가 겹쳐 둘이 되지 않는다). `settleAndPull` 호출이 정확히 1건이고 인자가 `OMIKUJI_GRADES.indexOf(g)` 다. (5) (마) `GRADE` 글자가 `g` 의 단계 이름과 같다. (6) 흐름 내내 `data-render` 가 `webgl` 에서 바뀌지 않는다.
- 비고: 실제 three 장면의 그림은 jsdom 이 그리지 못한다. 넘겨받기·막대 수·등급 연결은 이 TC 가, 조명·그림자·궤적의 모습은 TC-012 가 본다.

### TC-three-js-bucket-002 운영과 같은 빌드에서 첫 화면과 오미쿠지 화면이 처음 받는 자바스크립트에 three 코드가 0개이고 three 코드는 따로 나뉜 덩어리에만 있다
verifies: AC-three-js-bucket-002; oracle: integration

- 전제: Node 환경. `web = await startProductionWeb()`(지금 트리). 시험 제한 시간 600000ms. 머리 단언: `THREE_MARKERS` 가 비어 있지 않고 `threeMarkersIn('x THREE.WebGLRenderer y')` 가 `['THREE.WebGLRenderer']` 를 담으며 `threeMarkersIn('const a = 1')` 이 빈 배열이다.
- 동작: (가) 경로 `P = ['/ko', '/ko/omikuji']` 마다 `fetch(web.baseUrl + p)` 로 HTML 을 받는다. (나) 처음 받는 스크립트 집합 `I(p)` 는 `initialScriptUrls(html, baseUrl)` 에 HTML 의 `link[rel=modulepreload]`·`link[rel=preload][as=script]` 의 `href` 를 더한 것이다(시험 안에서 읽는다). 각 주소를 받아 `threeMarkersIn` 을 부른다. (다) 빌드 결과 디렉터리 `apps/web/.next/static/chunks/` 아래 모든 `.js` 파일을 `node:fs` 로 읽어 표지가 있는 파일 집합 `T` 를 만든다.
- 관측 결과: (1) 두 경로 모두 응답 200 이고 `I(p)` 가 비어 있지 않다. (2) `I(p)` 의 모든 스크립트에서 `threeMarkersIn` 이 빈 배열이다. (3) `T` 가 비어 있지 않다(three 가 빌드에 들어갔고 표지가 실제로 잡힌다). (4) `T` 의 어느 파일 이름도 `I(p)` 주소의 경로 끝과 같지 않다.
- 비고: 소스의 정적 import 닫힘은 ADR-0057 6절 게이트 시험 `three only behind dynamic import` 가 본다. 이 TC 는 빌드 산출물로 본다.

### TC-three-js-bucket-003 같은 모바일 실험실 조건에서 배포 전 판과 three.js 판에 배정한 이번 판의 오미쿠지 화면 LCP 를 다섯 번씩 재면 중앙값 차가 100ms 이하다
verifies: AC-three-js-bucket-003; oracle: integration

- 전제: Node 환경. 시험 제한 시간 1800000ms. 기준 커밋 `B` 는 `test/acceptance/three-js-bucket/disclaimer-baseline.json` 의 `sourceCommit` 이다(TC-008 과 같은 B, 이 증분 변경 직전 Source 기본 가지 커밋). 머리 단언: `B` 가 40자 소문자 hex 다. 중앙값은 시험 안 함수(정렬해 가운데 값)로 낸다.
- 동작: (가) `base = await startProductionWeb({ ref: B })` 를 띄워 `lb = await measureMobileLcp(base.baseUrl, '/ko/omikuji', { runs: 5 })` 를 재고 멈춘다. (나) `cur = await startProductionWeb()` 를 띄운다. 배정 확인: `launchChromium({ webgl: true })` 로 새 맥락을 열고 `addInitScript` 로 배정 `webgl` 을 넣어 `/ko/omikuji` 를 연 뒤 `LOAD_TIMEOUT + 1000`ms 안에 `SLOT` 의 `data-render` 가 `pending` 밖이 되는지와 그동안 three 덩어리 응답이 있었는지 적는다. (다) `lc = await measureMobileLcp(cur.baseUrl, '/ko/omikuji', { runs: 5, arm: 'webgl' })` 를 재고 멈춘다.
- 관측 결과: (1) `lb`·`lc` 가 각각 정확히 5개이고 모두 0 보다 큰 유한한 수다. (2) (나) `data-render` 가 `webgl` 이나 `fallback` 이고 three 덩어리 응답이 1개 이상이다(잰 판이 three 를 받는 판이다). (3) `median(lc) - median(lb) ≤ 100` 이다. 실패 메시지에 두 배열을 낸다.
- 비고: 실험실 조건(뷰포트·CPU·네트워크)은 `measureMobileLcp` 가 정한다(ADR-0057 6절). 넘으면 ADR-0057 3절 Risks 셋째 줄대로 준비 구간을 미루고 다시 잰다. S5 실험실 측정이 같은 기준으로 다시 본다(hypothesis 3절 출시 조건).

### TC-three-js-bucket-004 3D 문맥에서 불러오기 실패·시간 한도 초과·넘겨받은 뒤 문맥 잃음 세 경우 모두 SVG 산통이 보이고 꾹 눌러서 뽑기로 요청 1건이 나가 결과 화면에 닿으며 omikuji_render fallback 이 한 번 나간다
verifies: AC-three-js-bucket-004; oracle: widget; observes: EVT-three-js-bucket-01

- 전제: jsdom. 3D 문맥. 시각 대역. `probe` 는 `consent: 'granted'`. 「시험 세계」·가짜 서버. 뽑기 요청은 「가짜 서버」 의 발급 경로로 가는 `fetch` 호출만 센다. 경우 셋(TC 안에서 각각 새 렌더·새 `sessionStorage`·새 `probe`): (A) `fakeBucketSceneModule({ failLoad: true })`, (B) `fakeBucketSceneModule({ neverResolve: true })`, (C) `fakeBucketSceneModule({ fps: 60 })`.
- 동작: (A) 패널을 렌더하고 `FRAME × 3` 앞당긴다. (B) 패널을 렌더하고 `LOAD_TIMEOUT - FRAME` 앞당겨 `data-render` 와 렌더 열을 적은 뒤 `2 × FRAME` 더 앞당긴다. (C) 패널을 렌더하고 「넘겨받기까지 앞당김」 을 한 뒤 `fake.scenes[0].loseContext()` 를 부르고 `FRAME` 앞당긴다. 세 경우 모두 이어서 `SLOT` 의 `data-render`, `BUCKET`·`CANVAS` 의 보임, 렌더 열을 적고 「꾹 눌러 뽑기」(`HOLD` 를 `HOLD_MS` 동안)로 뽑은 뒤 `SETTLE` 앞당겨 뽑기 요청 수와 `replaceSpy` 호출 수를 적고 「결과 화면 이어 그리기」 로 `GRADE` 를 찾는다.
- 관측 결과: (1) (B) 첫 읽기에서 `data-render === 'pending'` 이고 렌더 열이 빈 배열이다(한도 전에는 물러서지 않는다). (2) 세 경우 모두 물러선 뒤 `data-render === 'fallback'` 이고 `BUCKET` 이 보이며 `CANVAS` 가 보이지 않는다. (3) 렌더 열이 (A)(B) 는 `['fallback']`, (C) 는 `['webgl', 'fallback']` 이다. (4) (C) `fake.scenes[0].calls` 에 `dispose` 가 정확히 1건 있다. (5) 세 경우 모두 뽑기 요청이 정확히 1건, `replaceSpy` 가 정확히 1번이고 결과 화면에 `GRADE` 가 1개 있다. (6) 뽑은 뒤에도 렌더 열이 늘지 않고 `data-render` 가 `fallback` 이다.
- 비고: 프레임 하한 갈래(준비 구간이 느림)는 TC-010 이 본다.

### TC-three-js-bucket-005 운영과 같은 빌드를 움직임 줄이기·오프라인·WebGL 없음 브라우저로 열면 three 배정을 미리 넣어도 three 덩어리 요청이 0건이고 캔버스가 보이지 않으며 SVG 산통만 보이고 판이 svg_only 다
verifies: AC-three-js-bucket-005; oracle: integration

- 전제: Node 환경. `web = await startProductionWeb()`. 시험 제한 시간 600000ms. 맥락마다 모든 요청 주소(실패한 것 포함)와 자바스크립트 응답 본문을 기록한다. 네 맥락 모두 `addInitScript` 로 배정 `webgl` 을 넣는다(배정보다 판별이 앞서는지 본다).
  - (K) 대조: `launchChromium({ webgl: true })`.
  - (R) 움직임 줄이기: `launchChromium({ reducedMotion: true, webgl: true })`.
  - (O) 오프라인: `launchChromium({ webgl: true })` 에 `addInitScript` 로 `navigator.onLine` 을 false 로 두고, 첫 `load` 뒤 `context.setOffline(true)`.
  - (W) WebGL 없음: `launchChromium({ webgl: false })`.
- 동작: 맥락마다 `/ko/omikuji` 를 열고 `load` 뒤 `LOAD_TIMEOUT + 1000`ms 를 기다린 다음 `SLOT` 의 `data-render`, `BUCKET`·`CANVAS` 의 Playwright 보임(`isVisible`)과 수, 기록을 읽는다. (K) 에서 three 덩어리 응답의 주소 집합 `U` 를 만든다.
- 관측 결과: (1) (K) `U` 가 비어 있지 않다(그 브라우저에서 three 를 받는 판이 실제로 돌고 판별이 덩어리를 잡는다). (2) (R)(O)(W) 마다 `data-render === 'svg_only'` 다. (3) (R)(O)(W) 마다 기록된 요청 주소 가운데 `U` 에 든 것이 0건이고 표지가 있는 자바스크립트 응답도 0건이다. (4) (R)(O)(W) 마다 `CANVAS` 가 0개이거나 보이지 않고, `BUCKET` 이 정확히 1개이고 보인다. (5) (R)(O)(W) 마다 `sessionStorage` 의 `omikuji:render-arm` 값이 넣은 그대로 `webgl` 이다(판별이 배정을 덮어쓰지 않는다).
- 비고: 이 맥락들에서 나가는 `omikuji_render` 값은 GA4 를 띄우지 않는 빌드라 TC-009 가 jsdom 에서 본다. CIC-0002 컨테이너 Chromium 에서 swiftshader WebGL2 가 켜지는지는 ADR-0057 N절 TASK-0a 확인 항목 8 이다. 켜지지 않으면 (1) 이 실패해 판정하지 않는다.

### TC-three-js-bucket-006 받을 수 있는 문맥의 새 세션 1,000개에서 three.js 판 배정이 450~550개이고 같은 세션에서 다시 열면 같은 판이며 배정은 sessionStorage 에만 있다
verifies: AC-three-js-bucket-006; oracle: widget

- 전제: jsdom. 시각 대역. 「새 저장소」 는 시험 안의 `Map` 기반 `Storage` 구현이다. 시드 난수(테스트 안 독립 상수): mulberry32, 씨 `20261201`. 머리 단언: 새 저장소에 `setItem('a','1')` 뒤 `getItem('a') === '1'`, `length === 1` 이다.
- 동작: (가) 1,000번 되풀이: 새 저장소 `s` 로 `OmikujiBucketSlot` 을 렌더한다(props `storage: s`, `random: rng`, `detectWebGL2: () => true`, `online: () => true`, `loadScene: () => new Promise(() => {})`, 단계 `idle`·게이지 0·누름 없음). 렌더 직후 `SLOT` 의 `data-render` 와 `s.getItem(ARM_KEY)` 를 적고 언마운트한 뒤, 같은 `s` 로 다시 렌더해 `s.getItem(ARM_KEY)` 와 `data-render` 를 적고 언마운트한다. (나) `random` 을 넘기지 않고 `vi.spyOn(Math, 'random')` 을 `0.49` 와 `0.5` 로 차례로 두어 새 저장소로 한 번씩 렌더한다. (다) 페이지 갈래: jsdom 의 `sessionStorage`·`localStorage`·쿠키를 비우고 장면 대역(`neverResolve`)·`canUseWebGL2` true 로 패널을 렌더해 `data-render` 를 적고 언마운트한 뒤 다시 렌더해 적는다. 끝에 `sessionStorage`·`localStorage` 의 모든 키와 `document.cookie` 를 읽는다.
- 관측 결과: (1) (가) 첫 렌더의 저장 값이 모두 `webgl` 이나 `svg_control` 이고 `webgl` 수가 450 이상 550 이하다. (2) 저장 값이 `svg_control` 이면 렌더 직후 `data-render === 'svg_control'`, `webgl` 이면 `pending` 이다. (3) 다시 렌더한 저장 값이 첫 값과 같고 `data-render` 도 같다(1,000개 모두). (4) (나) `0.49` 는 `webgl`, `0.5` 는 `svg_control` 이 저장된다(기본 난수가 `Math.random` 이고 경계가 반이다). (5) (다) 두 렌더의 판이 같고, `sessionStorage` 에 `ARM_KEY` 가 있으며 `localStorage` 의 모든 키와 값, `document.cookie` 에 `render`·`webgl`·`svg_control`·`ARM_KEY` 글자가 없다.
- 비고: 시드 난수를 써서 결정적이다. 실제 `Math.random` 으로 나눈 비율은 ADR-0057 6절 게이트 시험 `omikuji render arm split` 도 본다.

### TC-three-js-bucket-007 분석 쿠키에 동의한 문맥에서 webgl·svg_control·svg_only 판과 넘겨받기 전 뽑기·넘겨받은 뒤 물러섬으로 한 번씩 뽑으면 omikuji_render 가 render 하나만 싣고 판이 정해질 때 한 번 나가며 omikuji_draw 가 다섯 키를 싣고 그 render 가 마지막 omikuji_render 값과 같다
verifies: AC-three-js-bucket-007; oracle: widget; observes: EVT-three-js-bucket-01, EVT-three-js-bucket-02

- 전제: jsdom. 시각 대역. 경우마다 새 렌더·새 `sessionStorage`·새 `probe`(`consent: 'granted'`). 「시험 세계」·가짜 서버. 기대 표(테스트 안 독립 상수, UX-three-js-bucket-01 1절 이벤트 표를 옮긴 것):

  | 경우 | 문맥 | 기대 렌더 열 | 기대 draw `render` |
  |---|---|---|---|
  | S1 | 움직임 줄이기(`canUseWebGL2` true, 배정 `webgl` 을 넣는다) | `['svg_only']` | `svg_only` |
  | S2 | 3D 문맥과 같되 `seedRenderArm('svg_control')` | `['svg_control']` | `svg_control` |
  | S3 | 3D 문맥, 장면 `fps: 60`, 넘겨받은 뒤 뽑음 | `['webgl']` | `webgl` |
  | S4 | 3D 문맥, 장면 `fps: 60`, 렌더 직후부터 `HOLD` 를 누르고 있어 넘겨받기 전 뽑음 | `['fallback']` | `fallback` |
  | S5 | 3D 문맥, 장면 `fps: 60`, 넘겨받은 뒤 `loseContext()` 하고 뽑음 | `['webgl', 'fallback']` | `fallback` |

- 동작: 경우마다 패널을 렌더한다. S3·S5 는 「넘겨받기까지 앞당김」 뒤(S5 는 이어서 `loseContext()` 와 `FRAME`) 「꾹 눌러 뽑기」 로 뽑는다. S4 는 렌더 직후 `HOLD` 를 누르고 `WARMUP + HANDOVER + 10 × FRAME` 앞당긴 때 `data-render` 와 `CANVAS` 보임을 적은 뒤 `HOLD_MS` 가 찰 때까지 누른다. S1·S2 는 바로 「꾹 눌러 뽑기」 로 뽑는다. 모두 `SETTLE` 앞당기고 「결과 화면 이어 그리기」 뒤 `SETTLE` 앞당긴다. 패널 렌더 동안의 렌더 열과 결과 화면까지의 `omikuji_draw` 를 적는다. 뽑기 전에 패널을 한 번 다시 그린다(`rerender`).
- 관측 결과: (1) 경우마다 렌더 열이 기대 렌더 열과 같다(다시 그려도 늘지 않는다). (2) 모든 `omikuji_render` 의 실은 값 키 집합이 정확히 `['render']` 이고 값이 `RENDERS` 안이다. (3) 경우마다 `omikuji_draw` 가 정확히 1건이고 실은 값의 키 집합이 정확히 `DRAW_KEYS` 이며 `render` 가 기대 draw `render` 와 같고 렌더 열의 마지막 값과 같다. (4) 경우마다 `omikuji_draw` 는 모든 `omikuji_render` 보다 뒤에 나갔다(`probe.calls` 순서). (5) S4 의 중간 읽기에서 `data-render === 'pending'` 이고 `CANVAS` 가 보이지 않는다(누르고 있는 동안 넘겨받지 않는다). S4 끝에 `CANVAS` 가 한 번도 보인 적이 없고 `STICK` 이 `pull` 단계에서 1개였다(SVG 판으로 끝났다). (6) S1 의 `loadBucketSceneModule` 대역 호출이 0건이다.
- 비고: `grade`·`draw_index`·`input`·`visit` 의 값 규칙은 앞 증분 인수 시험이 본다(TC-011). 이 TC 는 키 집합과 `render` 연결만 본다.

### TC-three-js-bucket-008 분석 쿠키를 아직 고르지 않은 새 브라우저로 폭 375 에서 three.js 판에 배정된 뽑기 화면을 열고 센서 미끼로 흔들어 한 번 뽑으면 모든 요청과 속성에 센서 값·세기·프레임 값이 없고 뽑기·결과 화면의 안내와 동의 선택지가 배포 전과 같다
verifies: AC-three-js-bucket-008; oracle: widget

- 전제: jsdom. 3D 문맥(움직임 켬·온라인·`canUseWebGL2` true·배정 `webgl`), 장면 대역 `fps: 60`. 쿠키·`localStorage` 를 비우고 `probe` 는 `consent` 를 고르지 않은 상태(`'pending'`)로 둔다. `window.innerWidth = 375` 로 두고 `resize` 를 보낸다. 시각 대역. 「센서 문맥」 `available-android`. `fetch` 대역은 모든 호출의 주소와 본문을 기록하고 `navigator.sendBeacon` 대역도 같은 기록에 넣는다. 미끼 표본(테스트 안 독립 상수): `BAIT = [{x:7.123456, y:-3.654321, z:1.111337}, {x:-7.123456, y:3.654321, z:-1.111337}]`. 금지 글: `FORBID = ['7.123456', '3.654321', '1.111337', 'acceleration', 'rotationRate', 'strength', 'tilt', 'fps', 'frame', 'device_model', 'deviceModel']`. 기준 파일 `test/acceptance/three-js-bucket/disclaimer-baseline.json` 은 시험 작성 task 가 B 에서 `dumpOmikujiDisclaimerBaseline()` 으로 한 번 뽑아 커밋하고 다시 뽑지 않는다(ADR-0057 2.7). 머리 단언: 기준 파일의 `sourceCommit` 이 40자 소문자 hex 이고, 뽑기·결과 두 화면 값의 안내 글이 비어 있지 않으며 동의 선택지가 정확히 두 글자로 `'허용'`·`'허용 안 함'` 을 담는다.
- 동작: (가) 패널을 렌더하고 「넘겨받기까지 앞당김」 을 한다. (나) `SHAKE_START` 를 누르고 `BAIT` 를 보낸 뒤 `feedShake(2 × SHAKE_TARGET_BASE)` 로 확정한다(`feedShake` 표본 값도 적는다). 흔드는 동안 `fake.scenes[0].calls` 의 `setLiveTilt` 호출 수를 적는다. (다) `SETTLE` 앞당기고 「결과 화면 이어 그리기」 뒤 `SETTLE` 앞당긴다. (라) 흐름 동안의 `fetch`·`sendBeacon` 기록, `probe.calls`, `window.dataLayer` 를 `JSON.stringify` 한 글 하나로 모은다. `sessionStorage`·`localStorage` 의 모든 값과 `document.cookie` 를 따로 모은다. (나) 동안 프레임마다 `SLOT`·`CANVAS` 의 속성 이름 집합과 값을 적는다. (마) 화면을 비우고 같은 대역·같은 배정으로 `now = await dumpOmikujiDisclaimerBaseline()` 을 부른다. 그 동안 장면 대역의 `fake.scenes` 수가 늘었는지 적는다.
- 관측 결과: (1) (가) 뒤 `data-render === 'webgl'` 이고 (나) 동안 `setLiveTilt` 호출이 1건 이상이다(3D 판으로 흔들었다). (2) (라) 의 요청·이벤트 글에 `FORBID` 의 어느 글도 없다(대소문자 구분 없음). `feedShake` 표본의 정수가 아닌 값도 글자로 없다. (3) 저장소·쿠키 모음에 `FORBID` 의 숫자 셋과 `strength`·`tilt`·`fps` 가 없다. (4) `SLOT` 의 속성 이름 집합이 `data-ux-key`·`data-render` 와 `data-` 로 시작하지 않는 속성뿐이고, `CANVAS` 의 `data-` 속성 이름 집합이 정확히 `data-ux-key`·`data-stage`·`data-pulled` 이다. (5) (마) 장면이 1개 이상 만들어졌고(three.js 판 화면에서 뽑았다) `now` 의 뽑기 화면·결과 화면 값이 기준 파일의 같은 값과 깊게 같다(안내 글은 공백을 하나로 접고 앞뒤를 자른 값, 선택지는 순서까지). (6) 흐름 뒤 쿠키·`localStorage` 에 동의 선택이 기록되지 않았다.
- 비고: release.json `smoke` 가 이 TC 를 가리킨다. S6 스모크가 배포 판 `/omikuji`·`/ko/omikuji` 에서 「흔들어 뽑는 오늘의 운세」 를 본다. `dumpOmikujiDisclaimerBaseline()` 의 반환 꼴은 앞 증분 TC-svg-css-8-280ms-008 이 읽는 꼴(뽑기·결과 두 화면)을 따른다.

### TC-three-js-bucket-009 동의한 문맥에서 움직임 줄이기·오프라인·WebGL 없음으로 뽑기 화면을 열면 배정을 미리 넣어도 장면을 불러오지 않고 omikuji_render 가 svg_only 로 한 번 나가며 그 화면에서 뽑은 omikuji_draw 의 render 도 svg_only 다
verifies: AC-three-js-bucket-005; oracle: widget; observes: EVT-three-js-bucket-01

- 전제: jsdom. 시각 대역. 경우마다 새 렌더·새 `sessionStorage`·새 `probe`(`consent: 'granted'`)이고 `seedRenderArm('webgl')` 을 넣는다. 장면 대역 `fps: 60`. 경우 셋: (R) 움직임 줄이기, 온라인, `canUseWebGL2` true. (O) 움직임 켬, `Object.defineProperty(navigator, 'onLine', { get: () => false, configurable: true })`, `canUseWebGL2` true. (W) 움직임 켬, 온라인, `canUseWebGL2` false. 「시험 세계」·가짜 서버.
- 동작: 경우마다 패널을 렌더하고 `LOAD_TIMEOUT + SETTLE` 앞당긴다. `SLOT` 의 `data-render`, `BUCKET`·`CANVAS` 보임, 렌더 열, `loadBucketSceneModule` 대역 호출 수, `sessionStorage` 의 `ARM_KEY` 값을 적는다. (R)(W) 는 이어서 「꾹 눌러 뽑기」 로 뽑고 결과 화면을 이어 그려 `omikuji_draw` 를 적는다. (O) 는 가짜 서버의 오프라인 응답(앞 계획 「가짜 서버」 의 연결 끊김)을 받아도 판이 바뀌지 않는지만 본다.
- 관측 결과: (1) 세 경우 모두 `data-render === 'svg_only'`, 렌더 열이 `['svg_only']`, `loadBucketSceneModule` 호출 0건, `fake.scenes.length === 0` 이다. (2) `BUCKET` 이 보이고 `CANVAS` 가 0개이거나 보이지 않는다. (3) `ARM_KEY` 값이 넣은 그대로 `webgl` 이다. (4) (R)(W) 의 `omikuji_draw` 가 정확히 1건이고 `render === 'svg_only'` 다. (5) (O) 오프라인 응답 뒤에도 렌더 열이 `['svg_only']` 그대로다.
- 비고: 브라우저의 실제 요청 0건은 TC-005 가 본다.

### TC-three-js-bucket-010 3D 문맥에서 장면이 준비 구간 동안 하한보다 느리게 그려지면 넘겨받지 않고 SVG 판으로 물러서며 하한을 넘기면 넘겨받는다
verifies: AC-three-js-bucket-004; oracle: widget; observes: EVT-three-js-bucket-01

- 전제: jsdom. 3D 문맥. 시각 대역. 경우마다 새 렌더·새 `sessionStorage`·새 `probe`(`consent: 'granted'`). 경우 둘: (L) `fakeBucketSceneModule({ fps: 12 })`, (H) `fakeBucketSceneModule({ fps: 30 })`. 값은 `WARMUP_FPS`(24) 양쪽이고 `RUNNING` 하한 20 보다 큰 쪽(H)은 그린 뒤에도 물러서지 않는다. 머리 단언: `12 < WARMUP_FPS < 30` 이다(독립 상수끼리).
- 동작: 경우마다 패널을 렌더하고 `FRAME` 단위로 `LOAD_TIMEOUT - FRAME` 까지 앞당기며 `data-render` 가 처음 `pending` 밖이 된 시계 값과 그 값을 적는다. (H) 는 이어서 `SHAKE_START` 를 누르고 `feedShake(2 × SHAKE_TARGET_BASE)` 로 확정해 `MIN_SHAKE + PULL_FULL` 앞당긴 뒤 렌더 열을 적는다.
- 관측 결과: (1) (L) `data-render === 'fallback'` 이 되고 그 시계 값이 `LOAD_TIMEOUT` 보다 작다(시간 한도가 아니라 느림으로 물러섰다). `CANVAS` 가 한 번도 보이지 않았고 `BUCKET` 이 보인다. 렌더 열이 `['fallback']` 이다. (2) (H) `data-render === 'webgl'` 이 되고 움직이는 동안에도 렌더 열이 `['webgl']` 그대로다.
- 비고: 넘겨받은 뒤 2초 창 하한(20fps)의 경계는 장면 대역의 fps 를 도중에 바꿀 수 없어 ADR-0057 6절 게이트 시험 `omikuji render fps limits`(`isSlow`)가 본다(N절).

### TC-three-js-bucket-011 뽑기 계보 앞 증분 인수 시험 디렉터리를 한 번 돌리면 실패와 로딩 실패가 0건이고 판정 지표가 기대는 뽑기·본편·결제 이벤트 시험이 통과한 쪽에 있다
verifies: AC-three-js-bucket-007; oracle: integration; observes: EVT-three-js-bucket-02, EVT-three-js-bucket-03, EVT-three-js-bucket-04, EVT-three-js-bucket-05; baseline: green

- 전제: Node 환경. ADR-0052 acceptance-run.ts 에서 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 한다. `DIRS = ['test/acceptance/epic-20261119-i2']`(테스트 안 독립 상수). 이벤트 시험 앞머리 `WATCH = ['TC-epic-20261119-i2-003', 'TC-epic-20261119-i2-007', 'TC-epic-20261119-i2-010']`(앞 증분 계획에서 차례로 `omikuji_draw`, `checkout_view`·`purchase_button_click`, `omikuji_saju_cta_view` 가 정해진 키·값으로 나는지 보는 TC 다). 먼저 `process.env.OMIKUJI_NESTED_RUN` 이 비어 있고 `OMIKUJI_ACCEPTANCE_BASELINE` 에 `DIRS` 의 키가 있으며 값이 1 이상의 정수인지 본다. 시험 제한 시간은 330000ms 다. `node:fs` 로 저장소 루트의 `test/acceptance/epic-20261119-i2/` 아래 `.ts`·`.tsx` 파일 텍스트를 읽는다.
- 동작: (가) `run = await runAcceptanceDirs(DIRS, { timeoutMs: 300000 })` 를 한 번 부른다. (나) 읽은 파일 텍스트에서 `WATCH` 의 각 앞머리가 나오는 횟수를 센다.
- 관측 결과: (가) `run.perDir` 의 키가 정확히 `DIRS` 이고 `failed` 0, `failedFiles` 0 이며 `total` 이 `OMIKUJI_ACCEPTANCE_BASELINE` 의 그 디렉터리 값 이상이다. `run.failedNames` 가 빈 배열이다. (나) `WATCH` 의 각 앞머리가 파일 텍스트에 1번 이상 나오고 `run.failedNames`·`run.skippedNames` 에 그 앞머리로 시작하는 이름이 0개다. 어긋나면 실패 메시지에 `failedNames`·`skippedNames` 를 낸다.
- 비고: 이 증분은 `omikuji_draw` 에 `render` 를 더한다. 앞 증분 시험이 그 키 집합을 「넷 안」 으로 단언하던 곳은 `render` 를 더하는 구현 task 가 같은 커밋에서 `render` 만 더한다(ADR-0057 7절 「앞 증분 시험」). 그래서 이 TC 는 쓰는 시점에도 그 task 뒤에도 green 이다. jsdom 에는 `WebGL2RenderingContext` 가 없어 앞 증분 시험의 뽑기 화면은 `svg_only` SVG 판 그대로 그려진다.

S4a 메모(원문 아님): 앞 증분 인수 시험은 QA 소유라 엔지니어 TASK-1 이 같은 커밋에서 고칠 수 없다. 그래서 TC-011 은 TASK-1 머지 뒤 red 가 되고 QA TASK-2 가 고쳐 green 으로 되돌린다(TASK-2 의 `tested-by`). 이 task 시점에는 green 이다.

## 4. 테스트 계획 4·5절(원문)

### 4. 실행 환경

- 테스트 루트: `test/`(이 에픽 인수 시험 `test/acceptance/three-js-bucket/`). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`)와 같다.
- 실행 명령: CIC-0002 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`(ADR-0057 7절). 이 디렉터리의 자동 TC 는 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다.
- 환경: vitest. jsdom(TC-001·004·006~010), Node(TC-002·003·005·011). TC-002·003·005 는 Node 시험 안에서 `startProductionWeb()`(로컬 `next build`·`next start`)과 Playwright 라이브러리 Chromium(`launchChromium`, WebGL 은 `--use-angle=swiftshader --enable-unsafe-swiftshader`)을 쓴다. 운영 GA4·운영 D1·외부 네트워크를 쓰지 않는다. `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 환경에 넣지 않는다. jsdom 갈래의 측정 ID 는 시험 안 `G-TEST0000` 만 쓴다.
- 시험 제한 시간: TC-002·005 600000ms, TC-003 1800000ms(빌드 둘과 LCP 열 번), TC-011 330000ms. 나머지는 기본값이다.
- 브라우저 판: 루트 `playwright` 판과 그 Chromium. CIC-0002 컨테이너에서 swiftshader WebGL2 가 켜지는지는 TASK-0a 가 확인한다(ADR-0057 N절 확인 항목 8). 켜지지 않으면 TC-003 (2)·TC-005 (1) 이 실패로 알린다.
- TC-012: 로컬 운영 빌드에서 서명한다. 실제 GPU 데스크톱 Chrome, iPhone(iOS Safari), Android 폰(Chrome) 각 한 대. 판은 서명에 적는다.

### 5. 회귀 보존

- 뽑기 계보 앞 증분 인수 시험(`test/acceptance/epic-20261119*`·`svg-css-8-280ms`·`omikuji-draw*`): 바뀌는 기대값은 ADR-0057 7절의 셋뿐이다. (1) 게이트 시험 `omikuji motion adds no dependency` 의 금지 이름 목록에서 `three` 하나를 뺀다. (2) `omikuji_draw` 키 집합 단언에 `render` 를 더한다. (3) `rememberFreshDraw` 를 부르는 시험이 entry 에 `render` 를 싣는다. 그 밖 단언(막대 수, 효과·이동 순서, 움직임 줄이기, 요청 수, 이벤트 키·값, 연출 시간)은 지우거나 느슨하게 하지 않는다. TC-011 이 그 가운데 판정 이벤트 시험 디렉터리를 돌린다.
- 앞 증분 TC-svg-css-8-280ms-002 의 라이브러리 요청 패턴(`three` 를 담는다)은 jsdom 에서 `svg_only` 로 그려져 three 를 부르지 않으므로 그대로 둔다. 바꾸지 않는다.
- 연출 시간(2,380ms 예산, 최소 흔들림 560ms, 상승 660ms, 머묾 160ms)과 꾹 눌러서 뽑기 시간(1,500ms)·흔들기 문턱은 바꾸지 않는다. 앞 증분 TC-svg-css-8-280ms-004·006 이 SVG 판으로 본다.
- 이벤트 허용 표를 글자로 견주는 기존 시험: 구현 task 가 `omikuji_render → ['render']` 한 줄을 더하고 `omikuji_draw` 에 `render` 를 더한다. 다른 이벤트의 키·값이 넓어지면 그 시험이 막는다.
- 결과 화면·결과별 공유 페이지는 이 증분이 바꾸지 않는다. 앞 증분 시험이 그대로 본다.

## 5. 작성 규칙(S4a, 원문 아님)

- 파일 이름: TC 하나에 파일 하나, `tc-0NN-<짧은 영문>.test.tsx`(jsdom) 또는 `.test.ts`(node, 머리 `// @vitest-environment node`). 예: `tc-001-handover.test.tsx`, `tc-002-initial-js.test.ts`, `tc-011-prior-acceptance.test.ts`. 테스트 이름은 `TC-three-js-bucket-0NN ` 로 시작한다.
- 상수: Key·값 표는 각 TC 파일 안에 독립 상수로 둔다(2절 「Key 표기」·「값 표」). 구현 상수(`RENDER_LIMITS` 등)를 import 해 기대값으로 쓰지 않는다. 여러 TC 가 함께 쓰는 순수 도우미(렌더 열 뽑기, 「넘겨받기까지 앞당김」, mulberry32, 중앙값)는 `support/` 에 둔다. 그 도우미 안에 다른 task 몫 값을 단언하는 줄을 두지 않는다(`plan-qa-07`).
- 장면 대역: 패널을 렌더하는 TC 는 파일 머리 `vi.mock('@/components/omikuji/bucket-3d/load', …)`·`vi.mock('@/components/omikuji/webgl-support', …)` 꼴로 바꾼다. 별칭이 머지본과 다르면 TASK-0a 「확인 기록」 의 경로를 쓴다.
- 「실은 값」: gtag 제어 키(`transport_type`·`event_callback`·`event_timeout`)와 공통 전송이 붙이는 문맥 키(`GA4_BASE_PARAMS`)를 뺀 나머지로 읽는다(앞 에픽 svg-css-8-280ms 해석). 해석과 근거를 파일 머리 주석과 「판정 요약」 에 적는다.
- 기준 커밋 B: `git merge-base epic/three-js-bucket origin/main` 이다(이 증분 변경 직전 Source 기본 가지 커밋). B 의 임시 worktree 에서 `dumpOmikujiDisclaimerBaseline()` 을 한 번 부르고 결과에 `sourceCommit: <B 40자>` 를 더해 `disclaimer-baseline.json` 에 쓴다. 꼴은 앞 증분 `test/acceptance/svg-css-8-280ms/disclaimer-baseline.json` 과 같게 둔다.
- 제한 시간은 4절 값을 그 TC 의 `it(…, ms)` 셋째 인자로만 준다. 설정 파일을 고치지 않는다.
- red 확인: 각 TC 는 이 task 시점(스텁)에서 assertion 으로 실패해야 한다. 컴파일 오류·`TypeError` 로 서는 TC 는 스텁 시그니처와 맞지 않는 것이니 시험을 고친다. 스텁이 시그니처와 다르면 고치지 않고 「판정 요약」 에 적는다.
