# context/TASK-1: ADR-0057 2.2~2.8 과 화면 값·이벤트 사본

S4b 워커가 읽는 정본 사본이다. 워커는 Product 저장소를 읽지 못한다. 아래 원문은 S4a 입력 매니페스트의 승인본을 글자 그대로 옮겼다. 시그니처(6절)와 CI(7절)·2.1 은 `context/TASK-0a.md` 2·3·6절, TC 원문은 `context/TASK-0d.md` 3절이다.

## 1. 출처

| 사본 절 | 원본(Product 경로) | git_blob |
|---|---|---|
| 2 | `decisions/adr/0057-three-bucket-lazy-scene.md` 2절 결정 문장, 2.2~2.8, 3절 Risks | cc67dd6b8034d7aab9d47d2822c78ba458201dc2 |
| 3 | `DESIGN.md` `colors` 다섯 줄(brief.md 4.6 사본에서 옮김) | b7e0bfdc3de49b3c85e9603098d7058bebc50520 |
| 3 | `decisions/uxdr/0053-three-bucket-handover.md` 2절 | 064686a987dd122577133932a9b796811414fc8c |
| 4 | `epics/three-js-bucket/analytics-spec.md` EVT-01·02 | 7ae486909986c02d24b7316ccd235b6c2903511c |
| 참고 | `epics/three-js-bucket/ux/screens/UX-three-js-bucket-01.md` | 5a47e37bb8806f282b0a1f224cb4e26f27fb4675 |
| 참고 | `epics/three-js-bucket/ux/keys.md` | 069bc4171c4be01a8d14d7e58f9000d6fcfb0efe |
| 참고 | `epics/three-js-bucket/release.json` | 1156f69bddf5e2850776dc90a19b4684dac012c1 |

## 2. ADR-0057 결정(원문)

**결정**: three 는 새 모듈 `bucket-3d/scene.ts` 한 파일만 정적으로 import 하고 그 모듈은 산통 자리 클라이언트 컴포넌트 `OmikujiBucketSlot` 의 마운트 효과 안 `import('./bucket-3d/scene')` 한 곳에서만 불러오며, 판은 순수 상태 기계 `render-variant.ts` 가 사건(배정·장면 준비·넘겨받기 허락·실패·뽑기 확정·떠남·결과 단계)으로 정해 그 출력대로 `data-render` 를 바꾸고 `omikuji_render` 를 보내고, 물러서기 기준은 배정부터 4,000ms 안에 준비가 끝나지 않음·준비 600ms 의 평균 24fps 미만·그린 뒤 움직이는 동안 2초 창 평균 20fps 미만·불러오기 실패·`webglcontextlost` 넷이다.

### 2.2 판 정하기(REQ-004·005, AC-005·006)

- `OmikujiBucketSlot` 이 마운트 효과에서 동기로 판별한다. 순서는 움직임 줄이기(`usePrefersReducedMotion`, 패널과 같은 값) → 온라인(`navigator.onLine`) → `canUseWebGL2()` 다. 하나라도 걸리면 `svg_only` 다. 이 판별은 페이지 보기마다 한다(같은 세션에서 움직임 줄이기를 켜고 다시 열면 그 페이지는 `svg_only` 다).
- 받을 수 있으면 `pickRenderArm(sessionStorage, Math.random)` 이 `sessionStorage` 키 `omikuji:render-arm` 을 읽어 `webgl`·`svg_control` 가운데 있는 값을 그대로 쓰고, 없거나 틀린 값이면 `random() < 0.5` 로 `webgl`, 아니면 `svg_control` 을 적어 돌려준다. 쿠키와 `localStorage` 에는 쓰지 않는다(AC-006). 그래서 한 세션 안에서 다시 열면 같은 판이다.
- `sessionStorage` 읽기나 쓰기가 예외면 `null` 이고 그 페이지 보기는 `svg_only` 다. 세션 안에서 판을 지킬 수 없는 세션을 견줌에 넣지 않으려는 판단이다(N절 판단 (2)).
- 판별은 사용자가 흔들거나 누르기 전에 끝난다(마운트 효과, 동기). 그래서 배정이 없는 채 뽑기가 확정되는 일이 없다.

### 2.3 상태 기계와 이벤트(REQ-005, AC-007, 화면 명세 「판 정하기」)

- 순수 모듈 `render-variant.ts` 의 `renderStep(state, event)` 가 다음 상태와 내보낼 `omikuji_render` 값(없으면 null)과 불러오기를 멈출지를 돌려준다. `OmikujiBucketSlot` 은 그 출력만 따라 `data-render` 를 바꾸고 `trackEvent('omikuji_render', { render })` 를 부르며 불러오기·장면을 멈춘다. 이벤트를 보내는 다른 길을 두지 않는다.

| 지금 | 사건 | 다음 | 내보냄 |
|---|---|---|---|
| `pending` | `svg_only` | `svg_only` | `svg_only` |
| `pending` | `assigned`(svg_control) | `svg_control` | `svg_control` |
| `pending` | `assigned`(webgl) | `pending`(arm webgl, 불러오기 시작) | 없음 |
| `pending`(arm webgl) | `scene_ready`, 넘겨받기 조건 참 | `webgl` | `webgl` |
| `pending`(arm webgl) | `scene_ready`, 조건 거짓 | `pending`(준비됨) | 없음 |
| `pending`(준비됨) | `handover_allowed` | `webgl` | `webgl` |
| `pending`(arm webgl) | `fail`·`draw_confirmed`·`leave` | `fallback`(불러오기 멈춤) | `fallback` |
| `webgl` | `fail` | `fallback` | `fallback` |
| `webgl` | `draw_confirmed` | `webgl` | 없음 |
| 아무 상태 | `freeze`(결과 단계 `done`) | 그대로, 이후 사건 무시 | 없음 |
| `fallback`·`svg_control`·`svg_only` | 아무 사건 | 그대로 | 없음 |

- 넘겨받기 조건 `canHandover({ stage, gauge, holding })` 는 `stage === 'idle' && gauge === 0 && !holding` 이다. 조건이 거짓에서 참으로 바뀌면(뽑기가 오류로 끝나 idle·게이지 0 으로 돌아온 경우 등) 슬롯이 `handover_allowed` 를 넣는다.
- `draw_confirmed` 는 패널이 단계 기계에 `begin` 을 넣는 그 순간 슬롯 핸들의 `confirmDraw()` 로 넣는다. 그래서 판은 늦어도 뽑기 요청이 나가는 때 정해진다.
- `freeze` 는 단계가 `done` 이 되는 커밋에서 넣는다. 그 뒤에는 실패가 와도 판을 바꾸지 않는다(결과 화면으로 바뀌기 직전 160ms 안에 `omikuji_draw` 의 `render` 와 마지막 `omikuji_render` 가 갈라지지 않게 한다).
- 떠남(`leave`): `pagehide` 와 슬롯 언마운트 둘에서 넣는다(먼저 온 하나만 효과가 있다). 이때 이벤트는 `trackEvent('omikuji_render', { render: 'fallback' }, { transport: 'beacon' })` 로 보낸다. ADR-0024 `trackEvent` 에 셋째 인자 `options` 를 더해 동의가 `granted` 이고 gtag 가 있으면 `gtag('event', name, { ...params, transport_type: 'beacon' })` 로 보낸다. 동의 전이면 지금처럼 그 페이지 줄에 들었다가 페이지와 함께 버려진다. SVG 대조 집단의 `svg_control` 도 동의 전이면 같은 줄에서 같은 규칙으로 버려지므로 두 집단의 동의 조건이 같다.
- `omikuji_draw` 의 `render`: 패널은 결과로 가기 직전(`done` 효과, ADR-0050·0052 의 한 곳, `router.replace` 바로 앞)에 슬롯 핸들 `currentRender()` 로 값을 읽어 `rememberFreshDraw({ kstDay, drawIndex, input, visit, render })` 에 싣는다. 결과 화면의 `OmikujiDrawTracker` 가 `takeFreshDraw` 로 꺼내 `trackEvent('omikuji_draw', { grade, draw_index, input, visit, render })` 를 보낸다. `currentRender()` 는 `draw_confirmed` 뒤라 `pending` 이 될 수 없고 `freeze` 뒤라 마지막 `omikuji_render` 와 같다. `rememberFreshDraw` 가 지금 발급 응답 때 불리면 `done` 효과로 옮긴다(TASK-0a 확인 항목 4). `replay` 응답이면 지금처럼 부르지 않는다.
- 이벤트 표: `AnalyticsEventName` 에 `omikuji_render` 를 더하고 매개변수는 `render` 하나, 값은 `OMIKUJI_RENDERS`(`webgl`·`fallback`·`svg_control`·`svg_only`) 넷이다. `omikuji_draw` 의 허용 매개변수에 `render` 를 더해 다섯이 된다(AC-007). 동의·허용 매개변수 거르기·실패 삼키기는 ADR-0024 한 길 그대로다.

### 2.4 불러오기·준비·넘겨받기(REQ-001, AC-001)

- 배정이 `webgl` 이면 슬롯이 `RENDER_LIMITS.LOAD_TIMEOUT_MS`(4,000ms) 타이머를 걸고 `loadBucketSceneModule()` 을 부른다. 모듈이 오면 `createBucketScene(canvas, { pixelRatio: min(devicePixelRatio, 2) })` 로 장면을 만들고 첫 프레임을 그린 뒤 준비 구간(`WARMUP_MS` 600ms) 동안 캔버스를 투명도 0 으로 둔 채 매 프레임 그려 프레임 시각을 모은다. 준비 구간의 평균 fps 가 `WARMUP_MIN_FPS`(24) 이상이면 `scene_ready` 다. 타이머가 먼저 끝나면 `fail`(timeout), import 가 실패하면 `fail`(load_error), 평균 fps 미달이면 `fail`(slow)이다. 탭이 보이지 않는 동안(`visibilityState !== 'visible'`)의 프레임 시각은 버리고 준비 구간을 다시 잰다. 타이머는 멈추지 않는다.
- 넘겨받기: 상태 기계가 `webgl` 을 내면 SVG 산통 Key 요소의 투명도를 1→0, 캔버스를 0→1 로 같은 200ms ease-out CSS 전이로 바꾸고(`HANDOVER_MS`), 전이가 끝나면 SVG 산통에 `visibility: hidden` 을 둔다. 두 요소는 슬롯(200×208, `position: relative`) 안에 같은 자리로 겹쳐 있어(`position: absolute; inset: 0`) 레이아웃이 움직이지 않는다. 넘겨받은 뒤 SVG 산통은 DOM 에 남는다.
- 시험이 「보인다」 를 읽는 곳: `isBucketShown(el)` 은 계산된 `visibility` 가 `hidden` 이 아니고 `opacity` 가 0 이 아니면 참이다(6절 시험 진입점). 캔버스는 `webgl` 이 아니면 `hidden` 속성을 단다.
- 받는 동안 기다림 표시·진행 막대·문구가 없다(UXDR-0053). 불러오기 중에도 SVG 판으로 흔들거나 꾹 눌러 뽑을 수 있다. 그 경우 `draw_confirmed` 로 `fallback` 이 정해지고 import 는 끝나도 장면을 만들지 않는다(진행 중인 내려받기는 브라우저가 마친다. 취소할 수 없다).

### 2.5 3D 장면(REQ-001, AC-001, DESIGN.md `components.ink-bucket-3d`)

- `scene.ts`: `WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })`, 크기 200×208 CSS px 고정, `setPixelRatio(min(dpr, 2))`, 그림자 `PCFSoftShadowMap`(맵 512). `PerspectiveCamera` 고정, 통을 약 18° 내려다본다. `DirectionalLight` 하나(왼쪽 위, 그림자 켬)와 옅은 `HemisphereLight`. 바닥은 `ShadowMaterial` 평면 하나(그림자만 보인다). 통은 위가 조금 넓은 `CylinderGeometry`(열린 위)와 띠 둘, 산가지 일곱은 `BoxGeometry` 이고 재질은 `MeshLambertMaterial`(무광)이다. 환경 맵·후처리·입자·궤도 컨트롤이 없다. 바탕은 투명이다.
- 색은 `bucket-3d/palette.ts` 의 상수 하나에서만 온다. 값은 DESIGN.md `colors` 의 card·ink-soft·line·text·gold-soft 를 글자 그대로 옮긴 hex 문자열이다(`design_color_drift` 가 대조한다). 뽑힌 막대 끝 16px 몫만 gold-soft 다.
- 그리기는 필요할 때만 한다: 움직이는 동안(흔들기 기울기 따라가기, `shake`, `pull`, 넘겨받기 전 준비 구간)만 `requestAnimationFrame` 고리를 돌리고 멈추면 마지막 프레임을 둔다.
- 움직임 값: 기울기·흔들림·막대 거리와 시간은 SVG 판과 같은 상수(`TILT_MOTION`·`STAGE_MOTION`·`STICK_PULL_KEYFRAMES`, ADR-0056)를 읽는다. 통 안 막대 구름(`sticks-roll`)은 순수 모듈 `bucket-3d/sticks-roll.ts` 가 막대 번호와 시각과 통 기울기에서 자세(기울기 도, 뜸 px)를 내고 `scene.ts` 는 그 값을 세계 좌표로 옮기기만 한다. 물리 엔진이 없고 막대는 통 입구 밖으로 나가지 않는다. 거리 px 는 카메라 투영으로 화면 px 와 같게 맞춘다(`pxToWorld`).
- 결과 막대: 단계가 `pull` 이 되면 슬롯이 `scene.settleAndPull(pulledStickIndex(grade))` 를 부른다. `grade` 는 서버 발급 응답의 등급이고 `pulledStickIndex` 는 `OMIKUJI_GRADES` 안 순번(0~6)이다. 그 막대 하나가 `STICK_PULL_KEYFRAMES` 궤적으로 18px → 200ms 멈춤 → 58px → 52px 에 선다. 슬롯은 그 시각에 캔버스 `data-pulled` 를 `1` 로 바꾼다(다른 단계에서는 `0`). 단계 전이는 지금처럼 패널 타이머가 끈다(ADR-0056 2.3).
- 캔버스 속성: `data-ux-key="ux.three_js_bucket.01.bucket_3d"`, `aria-hidden="true"`, `data-stage`(패널의 단계 그대로), `data-pulled`. 기울기·세기·프레임 수는 어떤 속성에도 두지 않는다(AC-008).
- 흔드는 동안 기울기: 패널의 `devicemotion` 처리기가 지금처럼 SVG 산통 Key 요소의 인라인 `transform` 을 쓰고(ADR-0056 2.1, 시험이 그 값을 읽는다) 같은 각도를 슬롯 핸들 `setLiveTilt(deg)` 로 넘긴다. 슬롯은 판이 `webgl` 일 때만 장면에 넘긴다. React 상태로 올리지 않는다.

### 2.6 물러서기(REQ-003, AC-004)

- 실패 넷: 불러오기 실패(import 거부), 시간 한도(배정부터 4,000ms 안에 `scene_ready` 없음), 프레임 하한(준비 구간 평균 24fps 미만, 넘겨받은 뒤 움직이는 동안 최근 2,000ms 창 평균 20fps 미만), 캔버스 `webglcontextlost`. 그린 뒤 창은 움직임 고리가 도는 동안만 쌓고 창이 2,000ms 차기 전에는 판단하지 않는다.
- 물러서면 슬롯이 그 프레임에 전이 없이 SVG 산통의 `visibility`·`opacity` 를 되돌리고 캔버스에 `hidden` 을 단 뒤 `scene.dispose()` 로 렌더러와 기하·재질을 놓는다. 같은 페이지에서는 다시 넘기지 않는다(상태 기계가 `fallback` 에 머문다).
- 단계 잇기: SVG 산통은 넘겨받은 동안에도 패널의 `stage`·`shakeAngleDeg` 를 그대로 받아 왔으므로 흔드는 중·`shake` 이면 보이는 순간 SVG 흔들림이 이어진다. 막대: `PullBucket` 에 새 prop `active` 를 둔다. 판이 `webgl` 인 동안 `active` 가 거짓이고 그때는 뽑힌 막대(`pulled_stick`)를 그리지 않고 `animate` 를 부르지 않는다. `pull` 단계에 물러서 `active` 가 참이 되면 그 커밋 뒤 효과에서 막대를 그리고 `STICK_PULL_KEYFRAMES` 를 처음부터 한 번 부른다. 이때 패널은 슬롯의 `onFallback(stage)` 를 받아 `pull_end` 타이머를 지우고 그 시각부터 `pullDurationMs(motion)` 으로 다시 건다(사용자가 결과 막대를 끝까지 보게 한다. 실패한 페이지만 길이 예산 2,380ms 를 넘을 수 있다, N절 판단 (4)).
- 게이지 값과 남은 횟수·문구·버튼 상태는 패널 상태라 판과 상관없이 그대로다. 알림 문구가 없다. 꾹 눌러서 뽑기(`hold_draw`)는 어느 판에서든 같은 처리기라 물러선 뒤에도 요청 1건으로 결과까지 간다.

### 2.7 안내·센서·동의(REQ-006, AC-008)

- 센서 값은 패널 처리기의 지역 값과 ADR-0056 의 기울기 기록에만 있다. 장면에는 각도(도) 하나만 넘어가고 장면은 그 값을 어떤 요청·저장소·속성에도 쓰지 않는다. 배정 값(`webgl`·`svg_control`)은 `sessionStorage` 에만 있다. `omikuji_render` 매개변수는 `render` 하나이고 프레임 수·기기 모델·실패 까닭(`FallbackReason`)을 보내지 않는다. 실패 까닭은 개발 모드 `console.debug` 에만 남긴다.
- 바닥의 오락 목적 안내와 동의 띠는 사이트 공통 컴포넌트이고 이 증분이 바꾸지 않는다. AC-008 의 「배포 전과 같은 글」 기준은 앞 증분이 만든 덤프 함수(ADR-0056 2.6 `dumpOmikujiDisclaimerBaseline()`)로 이 증분 변경 직전 Source 기본 가지 커밋(B)에서 한 번 뽑은 기준 파일 `test/acceptance/three-js-bucket/disclaimer-baseline.json` 이다.

### 2.8 배포(release.json)와 검색 노출

- 대상: `cloudflare-workers`. 빌드 명령·출력 디렉터리·서비스 이름·사이트는 앞 증분 release.json 과 같다(`corepack pnpm --filter @crossfate/web release:build`, `apps/web/.open-next`, 「교차운세」, `crossfate`). 등록부(integrations.md 2절 「Cloudflare(Workers·Pages·도메인)」·「Cloudflare D1」·「GA4」 줄, 3절 「Cloudflare Workers + OpenNext」)를 따랐다. three 는 npm 라이브러리이고 외부 서비스가 아니라 등록부에 새 줄이 없다. three 덩어리는 정적 자산(`assets`)으로 나가 호스팅 요금이 바뀌지 않는다. D1 이관이 없다(`db_migrations` 빈 목록).
- 측정 ID: `GA4_MEASUREMENT_ID` 를 빌드 때 받는다(ADR-0055 2.3 그대로). 값을 코드나 문서에 적지 않는다. 동의 전에는 GA4 를 부르지 않는다(ADR-0024).
- 배포 전 차례(사람): GA4 속성에 이벤트 범위 맞춤 측정기준 `render` 를 등록하고 `omikuji_render` 는 주요 이벤트로 표시하지 않는다. criteria.json 의 매개변수 거르기가 이 측정기준을 읽는다. 등록 전에 모인 이벤트는 `render` 로 거를 수 없어 판정 기간 시작(배포일) 전에 한다. 앞 에픽의 측정기준 등록(ADR-0035 2.11 배포 전 차례)과 같은 길이다.
- 배포 차례와 롤백: ADR-0043 실행기 그대로(`release:dev` → 사람 승인 → `release:promote`). 되돌리려면 배포 커밋을 revert 한다. 데이터 정리가 없고 SVG 판은 바뀌지 않았다. hypothesis 3절 조기 중단의 GA4 밖 조건(움직임 줄이기에서 three.js 판이 뜸, 센서 값이 기기 밖으로 나감, three.js 실패가 뽑기를 막음)이 확인되면 그날 같은 revert 로 끈다. 배정 키만 0 으로 만드는 원격 스위치는 두지 않는다(새 설정 저장소가 든다, 대안 C).
- 스모크: 뽑기 화면 `/omikuji` 와 `/ko/omikuji`(제목 「흔들어 뽑는 오늘의 운세」). 이 에픽이 바꾸는 화면이다(design-infra-09). 스모크 브라우저가 어느 판을 받든 제목은 서버 렌더 HTML 에 있다.
- 검색 노출: 뽑기 화면은 Next.js 서버 렌더라 제목·소개·본문이 스크립트 전 HTML 에 있고 산통 자리는 서버에서 SVG 판으로 그려진다(캔버스는 `hidden`). 메타·Open Graph·schema.org(WebPage JSON-LD)·sitemap.xml·robots.txt·llms.txt 는 기존 앱 코드(공개 페이지 등록표, ADR-0009·0035·0041)가 만들고 이 증분이 바꾸지 않는다(PRD 5절). 운영 주소가 박히는 산출물은 S6 가 넘기는 `SDLC_SITE_URL` 을 읽는 기존 빌드를 쓴다.

### 3절 Risks(원문)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 서버 번들(OpenNext Worker)에 three 가 실려 Worker 크기 한도에 닿음 | 배포 실패 | TASK-0a 확인 항목 6. `release:build` 뒤 Worker 크기를 보고 실리면 `scene.ts` 를 클라이언트 전용 경로로 옮긴다. S6 배포 단계가 크기 초과로 멈춘다 |
| 저사양 폰이 준비 구간은 넘기고 흔들 때만 느림 | 흔드는 도중 물러서기(SVG 로 바뀜)가 잦음 | MET-03 의 `fallback` 세션 비율과 기기 범주별 값. 50% 초과면 조기 중단(criteria.json) |
| 실험실 LCP 차이가 100ms 를 넘음(캔버스 준비가 주 스레드를 막음) | 출시 조건 실패(AC-003) | AC-003 인수 시험. 넘으면 준비 구간을 `requestIdleCallback` 뒤로 미루고 다시 잰다 |
| 헤드리스 Chromium 의 WebGL 이 소프트웨어 렌더라 준비 구간 24fps 를 못 넘음 | 인수 시험이 늘 `fallback` 을 받아 AC-001 을 볼 수 없음 | 인수 시험 진입점이 `--use-angle=swiftshader --enable-unsafe-swiftshader` 로 띄우고 jsdom 갈래는 장면 대역을 쓴다. 그래도 못 넘으면 시험이 `RENDER_LIMITS` 를 대역 인자로 낮춘다(운영 값은 그대로) |
| `pagehide` 가 오지 않는 종료(앱 강제 종료) | 떠난 세션의 `fallback` 이 빠져 MET-01·03 분모가 작아짐 | 두 집단에 같은 크기로 생기지 않아(SVG 대조는 열자마자 센다) 판정 기록에 `webgl`+`fallback` 세션 수와 `svg_control` 세션 수의 비를 함께 적는다. 0.9 아래면 운영자가 원인을 본다 |

## 3. 화면 값(DESIGN.md·UXDR-0053)

### DESIGN.md `colors` 가운데 `palette.ts` 가 쓰는 다섯(brief.md 4.6 원문의 토큰 값)

| DESIGN.md 토큰 | 값 | `BUCKET_3D_COLORS` 칸(ADR-0057 6절) |
|---|---|---|
| card | `#ffffff` | `body` |
| line | `#ece2da` | `band` |
| ink-soft | `#f5eee8` | `stick` |
| gold-soft | `#8f3550` | `stickTip` |
| text | `#2e2530` | `shadow` |

나머지 토큰(이 task 에서 쓰지 않는다): ink `#fbf7f2`, border `#958690`, muted `#6e6169`, gold `#b4475f`. 새 색을 더하지 않는다. 머지본 DESIGN.md 값이 위와 다르면 머지본 값을 쓰고 「판정 요약」 에 적는다.

### UXDR-0053 2절(원문)

**결정**: 3D 산통은 SVG 산통과 같은 200×208 자리에 겹쳐 두고, 뽑기가 없을 때만 200ms 동안 넘겨받으며, 실패하면 알림 없이 그 프레임에 SVG 로 돌려준다. 3D 장면은 무광 흰 통과 산가지를 한 방향 빛으로 비춘 정물로 두고 움직임 값은 SVG 판과 같게 둔다.

부연:

- 판을 받는 동안 기다림 표시·진행 막대·문구를 두지 않는다. SVG 산통이 이미 완전한 화면이라 사용자는 기다릴 일이 없다.
- 넘겨받기 조건은 `data-stage` idle, 게이지 0, 꾹 눌러서 뽑기를 누르고 있지 않음이다. 뽑기 중이면 그 뽑기를 SVG 로 끝낸다. 흔드는 손 아래에서 그림이 바뀌면 사용자가 무엇이 일어났는지 헷갈린다.
- 판(`data-render`)은 페이지 보기마다 늦어도 뽑기 확정 때 정해지고 정해질 때 `omikuji_render` 가 한 번 나간다. three.js 배정 세션에서 넘겨받기 전에 뽑기가 확정되면 그 순간 `fallback` 으로 정하고 three.js 받기를 멈춘다. 판이 정해지기 전에 페이지를 떠나도 `fallback` 이다. 3D 장면을 보지 못한 세션을 「물러서지 않고 본다」(HYP-03) 쪽에 넣지 않고, 배정된 세션을 하나도 빼지 않아 SVG 대조 집단(열자마자 정해진다)과 분모가 같게 하려는 것이다. 그래서 `omikuji_draw` 의 `render` 는 늘 앞서 나간 `omikuji_render` 와 같다(AC-007).
- 물러서기는 전환 애니메이션 없이 바로 바꾼다. 실패한 캔버스를 서서히 지우는 동안 빈 자리나 깨진 그림이 보일 수 있어서다. 단계와 게이지는 이어 가고 알림을 띄우지 않는다.
- 3D 장면: 카메라 고정(약 18° 내려다봄), 왼쪽 위 방향광 하나와 옅은 반구광, 바닥 그림자 오른쪽 아래, 무광 재질, 먹 테두리 없음, 투명 바탕, 반짝임·빛 번짐·입자·환경 반사 없음. 색은 DESIGN.md 토큰(card·ink-soft·line·text·gold-soft)만 쓴다(DESIGN.md `components.ink-bucket-3d`).
- 움직임 값(기울기 3°~14°, 확정 뒤 흔들림 최소 2번, 막대 18px·멈춤 200ms·52px, 머묾 160ms, 예산 2,380ms)은 SVG 판과 같다. 3D 판은 통 안 막대가 구르는 것(`motion.sticks-roll`)만 더한다. 두 판의 차이를 빛·그림자·입체로만 두어 견줌이 「연출 길이」 가 아니라 「입체」 를 재게 한다.
- 산통 자리에 Key `bucket_slot`(`data-render`)을, 캔버스에 Key `bucket_3d`(`data-stage`·`data-pulled`)를 단다. 기울기·세기 값은 어디에도 남기지 않는다.
- 시간 한도와 프레임 하한 숫자는 ADR 이 정한다. 이 결정은 그것을 넘었을 때 화면이 어떻게 되는지만 정한다.

`motion.sticks-roll` 의 숫자는 ADR-0057 6절 `STICKS_ROLL` 상수(`context/TASK-0a.md` 3절)에 옮겨져 있고 TASK-0a 가 그 값으로 두었다. 넘겨받기 200ms ease-out 은 `RENDER_LIMITS.HANDOVER_MS` 다.

## 4. 지표 이벤트(analytics-spec 원문)

### EVT-three-js-bucket-01 뽑기 화면에서 산통을 어느 판으로 그렸는지 정해짐
instruments: MET-three-js-bucket-01, MET-three-js-bucket-02, MET-three-js-bucket-03, MET-three-js-bucket-05; event-name: omikuji_render; trigger-path: /omikuji; trigger: load; conversion: false; collects: ga4_cookie

매개변수: `render` 하나. 값은 `webgl`·`fallback`·`svg_control`·`svg_only` 넷뿐이다(`OMIKUJI_RENDERS`). 허용 매개변수 표가 다른 키를 거른다(ADR-0024).
세는 시점: 뽑기 화면 페이지 보기마다 판이 정해질 때 한 번. `svg_only`·`svg_control` 은 연 직후, `webgl` 은 three.js 판이 자리를 넘겨받을 때, `fallback` 은 넘겨받기 전 실패·시간 한도·느림·문맥 잃음, 넘겨받기 전 뽑기 확정, 판이 정해지기 전 떠남(`pagehide`, `transport_type: beacon`) 가운데 먼저 온 때다. 넘겨받은 뒤 물러서면 `fallback` 을 한 번 더 보낸다. 그 밖에는 다시 보내지 않는다(ADR-0057 2.3 표, UX-three-js-bucket-01 「판 정하기」).
쓰는 곳: MET-01·03 의 분모(`render` 가 `webgl`·`fallback`), MET-03 의 분자(`fallback`), MET-02 의 분모(`svg_control`), MET-05 의 집단 나누기(운영자 GA4 탐색).
경로: 한국어 뽑기 화면은 `/ko/omikuji` 에서도 같은 이벤트가 난다. 스모크는 `/omikuji` 를 열면 load 로 난다. 스모크 브라우저가 어느 판을 받든 한 번은 난다(WebGL 이 없으면 `svg_only`).
배포 전 차례: GA4 속성에 이벤트 범위 맞춤 측정기준 `render` 를 등록한다. 주요 이벤트로 표시하지 않는다(ADR-0057 2.8).

### EVT-three-js-bucket-02 뽑기를 끝내 결과가 처음 나옴
instruments: MET-three-js-bucket-01, MET-three-js-bucket-02, MET-three-js-bucket-04; event-name: omikuji_draw; trigger-path: /omikuji; trigger: flow; conversion: true; collects: ga4_cookie

매개변수: 앞 증분의 `grade`·`draw_index`·`input`(`shake`·`alt`)·`visit`(`first`·`return`·`repeat`)에 `render` 를 더해 다섯이다. `render` 값은 그 뽑기 때 산통의 `data-render` 이고 `pending` 이 될 수 없다(뽑기 확정이 판을 정한다).
세는 시점: 새 발급 뒤 결과 화면이 처음 그려질 때 한 번(ADR-0035 2.8, `omikuji:fresh`). 같은 날 같은 회차를 다시 열거나 되읽기 응답이면 보내지 않는다.
쓰는 곳: MET-01 분자(`render` webgl·fallback), MET-02 분자(`svg_control`), MET-04 분자·분모(`draw_index` 1, `visit`).
trigger 가 flow 인 까닭: 흔들기나 꾹 누르기를 끝내야 나서 스모크가 한 번의 load·click 으로 일으키지 않는다. 인수 시험(AC-three-js-bucket-007)이 본다. North Star(MET-01) 분자라 전환으로 둔다(앞 증분과 같다).

동의(analytics-spec 2절 원문 요지): GA4 는 분석 쿠키 동의(허용)를 받은 뒤에만 부른다(ADR-0024). 동의 전 이벤트는 페이지 줄에 들었다가 허용하면 보내고, 허용 안 함이거나 페이지를 떠나면 버린다. 떠날 때의 `omikuji_render`(`fallback`)도 같은 규칙이다. 판 배정 값은 `sessionStorage` 에만 있고 쿠키·`localStorage` 에 쓰지 않는다.
