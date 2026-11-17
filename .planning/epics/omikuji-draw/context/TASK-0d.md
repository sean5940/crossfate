# TASK-0d 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 테스트 계획의 공통 규칙·실행 환경·회귀 보존 절을 옮긴 사본이다. TC 원문은 `context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 TC 절에 있다. 인용은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| epics/omikuji-draw/test-plan.md | 670ae2f620d3880c2466b14d723641d766037fad |

## 1. 테스트 계획 머리말과 1절(범위와 전략·공통 규칙)

원본: `epics/omikuji-draw/test-plan.md` 머리말·1절 (git_blob `670ae2f620d3880c2466b14d723641d766037fad`)

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-omikuji-draw-003 같은 토큰은 KST 같은 날짜에 3번까지 받는다 (d1)', ...)`. 테스트 태그에는 두지 않는다.
> oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다. 이 계획의 device_manual TC 는 실기기 감각을 보는 둘(TC-omikuji-draw-016·017)뿐이다.
> 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(이 계획에서는 TC-omikuji-draw-015 하나).
>
> AC 여덟을 모두 시험 프로세스 안에서 관측한다. 「센서 이벤트를 흉내 낸 문맥」 은 jsdom 의 `devicemotion` 대역, 「네트워크 끊김」 은 reject 하는 `fetch` 대역, 「서버 시각을 옮기면」 은 `Clock` 대역이다. 사람이 볼 것은 실기기 감각 둘뿐이다: 실제 폰에서 흔들기 임계값과 누르고 있기의 체감(PRD N절 S3 확인 사항, ADR-0035 2.6), iOS 공유 시트 저장과 붓글씨 글꼴이 찍힌 저장 이미지의 품질(ADR-0035 Risks). 둘 다 미리보기 배포(HTTPS)에서 볼 수 있어 `phase: post_deploy` 를 달지 않는다. 운영 GA4·D1 단계 분포 같은 배포 뒤 관측은 ADR-0035 2.11 운영자 체크리스트 몫이고 AC 가 아니다.
>
> | oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0035 6절과 거기서 가리키는 앞 ADR) |
> |---|---|---|
> | integration | Node 환경 시험 프로세스 안에서 `handleDrawRequest`·저장소·순수 함수·페이지 기본 export·`generateMetadata` 를 부르고 반환값·저장소 행·렌더 HTML 을 본다. HTML 은 `react-dom/server` 의 `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | `handleDrawRequest`·`drawResponse`·`parseDrawRequest`·`OMIKUJI_DRAWS_ENDPOINT`·`REQUEST_KEY_PATTERN`, `createD1DrawStore`·`createFileDrawStore`·`createMemoryDrawStore`·`OMIKUJI_DRAW_COLUMNS`·`remainingFor`, `drawOutcome`·`createSeededRandom`·`OMIKUJI_GRADE_WEIGHTS`·`OMIKUJI_GRADES`, `drawVisit`·`OMIKUJI_VISITS`, `DRAW_TOKEN_COOKIE`·`readDrawToken`, `loadResultView`, `omikujiResultPath`, ADR-0001 `sqliteD1`·`Clock` |
> | widget | jsdom 에서 `@testing-library/react` 로 화면 컴포넌트를 렌더하고 누르고(`@testing-library/user-event`) 센서·`fetch`·`navigator.share`·클립보드·`IntersectionObserver`·캔버스 대역의 기록과 GA4 기록을 본다 | `OmikujiDrawPanel`·`OMIKUJI_DRAW_COPY_KO`, `OmikujiResult`·`OMIKUJI_RESULT_COPY_KO`, `SHAKE_NOISE_FLOOR`·`SHAKE_TARGET`·`HOLD_DURATION_MS`, `buildShareImageSpec`·`renderShareImage`·`saveShareImage`·`SHARE_IMAGE_SIZE`, `omikujiShareUrl`·`displayShareUrl`, `FRESH_DRAW_KEY`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`ANALYTICS_EVENT_PARAMS`, epic-20261102 테스트 계획 1절 「동의 문맥」 의 `renderWithConsent` |
>
> 공통 규칙:
>
> - Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.omikuji_draw.` 를 붙인 문자열이다(예: `01.hold_button` = `ux.omikuji_draw.01.hold_button`). 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 테스트 안 상수로 두고 `[data-ux-key="..."]` 로 찾는다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다).
> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
> - 운영 주소: `process.env.NEXT_PUBLIC_SITE_URL` 을 `PROD_ORIGIN = 'https://crossfate.example'` 로 정하고 끝에서 되돌린다(seo-geo-aeo 테스트 계획 1절과 같다).
> - 시각과 날짜(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `T_LAST = '2026-12-01T14:59:59.999Z'`(KST 같은 날 23:59:59.999), `T_NEXT = '2026-12-01T15:00:00.000Z'`(KST 2026-12-02 00:00), `DAY0 = '2026-12-01'`, `DAY1 = '2026-12-02'`. `clockAt(iso)` 는 ADR-0001 `Clock` 꼴로 늘 `new Date(iso)` 를 내는 대역이다. 페이지 기본 export 처럼 시계를 받지 않는 진입점은 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime(new Date(iso))` 로 옮기고 끝에서 되돌린다.
> - 토큰·요청 키(테스트 안 독립 상수): `TOKEN_A = 'a'.repeat(32)`, `TOKEN_B = 'b'.repeat(32)`, 꼴이 틀린 토큰 `BAD_TOKEN = 'XYZ'`. `rk(n) = 'rk-' + String(n).padStart(16, '0')`. `REQUEST_KEY_PATTERN.test(rk(1))` 이 참인지 그 TC 안에서 먼저 본다.
> - 발급 요청: `drawReq({ requestKey, cookie, extra, contentType, headers })` 는 `new Request(PROD_ORIGIN + OMIKUJI_DRAWS_ENDPOINT, { method: 'POST', headers: { 'content-type': contentType ?? 'application/json', cookie, ...headers }, body: JSON.stringify({ requestKey, ...extra }) })` 다. 응답의 `setCookie` 는 `name=value` 첫 조각으로 읽어 `TOKEN_RE = /^[0-9a-f]{32}$/` 와 견준다.
> - 저장소 셋: integration TC 의 발급·조회 단언은 `STORES` 두 구현에서 같은 단언으로 돈다. `['d1', () => createD1DrawStore(sqliteD1())]`, `['file', () => createFileDrawStore(<fs.mkdtemp 임시 디렉터리>)]`. 테스트 이름은 TC-ID 로 시작하고 끝에 `(d1)`·`(file)` 을 붙인다. 실패 주입이 필요한 widget TC 는 `createMemoryDrawStore()` 를 쓴다.
> - 시드 기록: `seedRecord({ token, kstDay, drawIndex, grade, verseNo, drawId })` 는 `DrawRecord` 한 건이다. `verseNo` 를 주지 않으면 `OMIKUJI_VERSES_KO[grade]` 에서 `retired` 가 아닌 첫 글의 `no` 다. `drawId` 기본은 `'draw-id-zz9-' + grade`(화면 글에 우연히 나올 수 없는 글)다.
> - 가짜 서버(widget): `fakeDrawServer({ store, clock, random })` 가 `globalThis.fetch` 를 바꾼다. 받은 요청을 `PROD_ORIGIN` 기준 `Request` 로 만들고 쿠키 단지(`jar`)의 `omikuji_token` 을 `cookie` 머리로 붙여 `handleDrawRequest(request, { store, clock, random })` 를 부른 뒤 `drawResponse` 를 돌려준다. 응답의 `setCookie` 로 단지를 고친다. 부른 요청마다 `{ url, method, bodyText }` 를 `requests` 에 쌓는다. 모드 `hold` 는 응답을 테스트가 풀 때까지 붙잡고, `offline` 은 처리기를 부르지 않고 `TypeError('Failed to fetch')` 로 reject 한다.
> - 이동: `vi.mock('next/navigation')` 의 `useRouter()` 가 `{ replace: replaceSpy, push: vi.fn(), prefetch: vi.fn() }` 를 낸다. `window.location.assign` 은 `vi.spyOn` 으로 바꿔 인자를 GA4 기록과 한 배열에 쌓는다.
> - 센서 문맥(widget, 테스트 안 도우미 `installMotion(kind)`): `available-ios` 는 `window.DeviceMotionEvent` 를 정적 `requestPermission = vi.fn(async () => 'granted')` 를 가진 클래스로, `denied-ios` 는 같은 함수가 `'denied'` 를 내게, `available-android` 는 `requestPermission` 이 없는 클래스로 둔다. 세 문맥 모두 `window.matchMedia` 가 `(pointer: coarse)` 에 `matches: true` 를 낸다. `none` 은 `DeviceMotionEvent` 를 지우고 `(pointer: coarse)` 에 `matches: false` 다. 표본은 `motion(x, y, z, rotation = 77.777)` 로 `new Event('devicemotion')` 에 `acceleration: { x, y, z }`·`accelerationIncludingGravity` 같은 값·`rotationRate: { alpha: rotation, beta: rotation, gamma: rotation }` 를 붙여 `window` 에 보낸다.
> - 흔들기 표본 수: 진폭 `AMP = SHAKE_NOISE_FLOOR + 10.4321` 로 `motion(0,0,0)` 과 `motion(AMP,0,0)` 을 번갈아 보내면 둘째 표본부터 하나마다 10.4321 이 쌓인다(ADR-0035 2.6 `shakeStep` 규칙). `NEED = Math.ceil(SHAKE_TARGET / 10.4321)` 이고 표본 `NEED` 개(첫 표본 포함)는 임계값에 못 미치고 `NEED + 1` 개면 닿는다.
> - 누르고 있기 시간: `vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date', 'setTimeout', 'clearTimeout'] })` 로 돌리고 `vi.advanceTimersByTime(ms)` 로 앞당긴다.
> - 글 접기: `norm(s)` 는 공백 문자 연속을 `' '` 하나로 접고 앞뒤 공백을 뗀 값이다. 화면 글은 모두 `norm(textContent)` 로 견준다.
> - 경로: `pathOf(href)` 는 `decodeURI(new URL(href, PROD_ORIGIN).pathname)` 이고 끝 `/` 하나를 뗀다(뿌리는 그대로). 기대 경로(테스트 안 독립 상수): 뽑기 화면 `DRAW_PATH = '/omikuji'`, 결과 `resultPathOf(day, n) = '/omikuji/result/' + day + '/' + n`, 생년월일 입력 `BIRTH_KO = '/birth'`(epic-20261102 테스트 계획 TC-epic-20261102-003 의 `publicPath('ko', '/birth')`).
> - 단계(테스트 안 독립 상수, 구현의 목록을 쓰지 않는다): `GRADES = ['daeun', 'jungun', 'soun', 'botong', 'sohyung', 'junghyung', 'daehyung']`, `GRADE_NAMES = { daeun: '대운', jungun: '중운', soun: '소운', botong: '보통', sohyung: '소흉', junghyung: '중흉', daehyung: '대흉' }`, `HYUNG = ['sohyung', 'junghyung', 'daehyung']`, `EXPECTED_SHARE = { daeun: 0.10, jungun: 0.15, soun: 0.25, botong: 0.30, sohyung: 0.12, junghyung: 0.06, daehyung: 0.02 }`(PRD N절 확률표).
> - 고정 문구: 정본은 UX-omikuji-draw-01·02 3절 표다. 그 TC 가 쓰는 문구를 테스트 상수로 두고 `OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO` 의 같은 칸과 글자 그대로 같은지 그 TC 안에서 먼저 본다. 남은 횟수 줄은 `remainingLine(n) = '오늘 남은 뽑기 ' + n + '번'` 이다.
> - 흉 문구 기준(테스트 안 독립 상수, UX-omikuji-draw-02 「흉 문구 기준」): `ANXIETY_TERMS` = 「불길」·「재앙」·「화를 입」·「조심하지 않으면」·「큰일」·「위험」·「망하」·「죽」·「사고」·「병」·「저주」·「액운」(12), `PUSH_TERMS` = 「불태우」·「없애」·「풀어 드려」·「막으려면」·「지금 바로」·「결제」·「구매」(7), 가격 꼴 `PRICE_RE = /\d[\d,]*\s*원/`.
> - GA4 대역: 이벤트를 보는 widget TC 는 epic-20261102 테스트 계획 1절 「GA4 대역」·「동의 문맥」 을 그대로 쓴다. 동의 granted 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. 동의 전·거부는 대역 대신 실제 `renderWithConsent(element, { locale: 'ko', initialConsent })` 로 돌리고 「GA4 요청」 을 그 절의 (ㄱ)·(ㄴ)·(ㄷ) 합으로 센다. 「사용자 정의 매개변수」 는 이벤트 매개변수에서 GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키다.
> - 화면에 들어옴: `TrackOnFirstView` 를 쓰는 TC 는 `IntersectionObserver` 대역을 놓는다. 대역은 `observe` 된 요소를 모으고 테스트가 `reveal(el, ratio)` 로 그 요소에 `{ isIntersecting: true, intersectionRatio: ratio }` 를 보낸다(ADR-0027 6절 문턱 0.5).
> - 결과 화면 렌더(widget): `view = await loadResultView(token, kstDay, drawIndex, { store, clock })` 가 null 이 아닌지 먼저 보고 `<OmikujiResult view={view} shareUrl={omikujiShareUrl(PROD_ORIGIN)} sajuHref={BIRTH_KO} />` 를 렌더한다. `sessionStorage` 는 TC 마다 비우고 시작한다.

S4a 주: epic-20261102 테스트 계획 1절 「GA4 대역」·「동의 문맥」 의 (ㄱ)·(ㄴ)·(ㄷ) 정의는 이 Source 의 `test/acceptance/epic-20261102/` 인수 시험과 그 지원 파일(`support/consent-render.ts`)에 코드로 있다. 같은 셈을 쓰는 앞 에픽 시험(예: `test/acceptance/type-intro-pages-32/task1-events.test.tsx`)을 참고한다.

## 2. 테스트 계획 4절(실행 환경)

원본: 같은 파일 4절

> - 테스트 루트: integration TC(003·005·007·013)는 `integration_test/acceptance/omikuji-draw/`, widget TC(001·002·004·006·008~012·014·015)는 `test/acceptance/omikuji-draw/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 ADR-0035 7절 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
> - 실행기: vitest. integration TC 파일 머리에 `// @vitest-environment node`, widget TC 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 렌더 HTML 파싱에는 jsdom `JSDOM` 을 쓴다. 공유 설정 파일 없이 테스트 파일 안에서 정한다. widget TC 는 `createMemoryDrawStore()` 를 쓰고 `sqliteD1()` 을 jsdom 환경에 들이지 않는다.
> - 저장소: D1 은 `sqliteD1()`(이관을 모두 적용한 메모리 SQLite, ADR-0001)로 돌아 새 이관 파일이 시험에 바로 적용된다. 파일 저장소는 `fs.mkdtemp` 임시 디렉터리를 쓰고 끝에서 지운다.
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. KST 날짜는 `kstDateKey` 가 실행기 시간대와 상관없이 내고 시각은 `Clock` 대역과 `vi.setSystemTime` 으로 옮긴다(ADR-0035 7절 전제). CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다.
> - 난수: 모든 발급 TC 는 `createSeededRandom` 으로 결정적으로 돈다. TC-007 의 10만 번은 순수 함수 호출이라 몇 초 안에 끝난다.
> - 환경 값: `GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0035 7절). 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘기고 운영 주소는 1절대로 시험 안에서 정하고 되돌린다.
> - 외부 호출: 운영 GA4·운영 D1·네트워크에 닿지 않는다. `next/font` 글꼴은 시험에서 불러오지 않는다(결과 화면 모듈의 글꼴 객체는 `vi.mock('next/font/google')` 로 `{ className: 'brush', style: { fontFamily: 'Brush' } }` 를 내는 대역으로 바꾼다).
> - 실기기 TC(016·017): iOS Safari·Android Chrome 최신 판, HTTPS 미리보기 배포나 HTTPS 로 연 로컬 운영 빌드. 판과 기기는 서명에 적는다.
> - 도구 판: Node, vitest, React Testing Library, user-event, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다.

S4a 주: 루트 `node_modules` 에는 `next`·`server-only` 가 없고 `apps/web` 에만 있어 seo-geo-aeo 시험은 `vi.mock('@/node_modules/next/headers.js', …)`·`vi.mock('@/node_modules/server-only/index.js', …)` 꼴로 대체한다(`test/acceptance/seo-geo-aeo/golden-body-text.test.ts` 26~35행). `next/font/google` 도 같은 꼴로 대체해야 할 수 있다. env 시험이 이 꼴이 서는지 본다.

## 3. 테스트 계획 5절(회귀 보존)

원본: 같은 파일 5절

> - seo-geo-aeo 공개 주소 도우미(TC-seo-geo-aeo-001·003·005 가 쓰는 `expectedPublicUrls`·`expectedCount`·`pageCall`)와 등록표 종류 목록을 글자로 견주는 시험: 등록표에 `omikuji` 를 넣는 task 가 같은 커밋에서 한국어에만 `pp('ko', '/omikuji')` 하나를 더하고 `pageCall` 표에 `/omikuji` → 새 뽑기 라우트를 더한다(ADR-0035 2.10, PRD 5절). 영어 수와 다른 종류의 기대값은 그대로다. 이 갱신으로 사이트맵·대표 주소·robots 허용 TC 가 `/omikuji` 를 덮는다.
> - seo-geo-aeo robots `Disallow` 목록 TC·llms.txt 목록 TC: 기대값 그대로다. 결과 주소는 `Disallow` 에 더하지 않고 뽑기 화면은 llms.txt 에 넣지 않는다(ADR-0035 2.1).
> - type-intro-pages-32 등록표 차례: `omikuji` 항목은 유형 항목 바로 뒤에 온다. 유형 항목의 차례·개수를 보는 TC-type-intro-pages-32-005 기대값은 그대로다.
> - epic-20261102·type-intro-pages-32 GA4 TC(`checkout_view`·`purchase_button_click`·`type_page_view` 등): 고치지 않는다. `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 키 전체 집합을 고정해 견주는 기존 단언이 있으면 이벤트를 더하는 task 가 같은 커밋에서 그 집합에 다섯 이벤트 이름만 더한다.
> - 해요체·글 규칙 검사(ADR-0010 `conventionsCopyCheck`, ADR-0029 `listKoreanScreenSentences`): 출처 목록에 뽑기 문구가 더해질 뿐 기존 문장의 기대값은 그대로다.
> - 처리방침 판 목록·개정일 시험: 새 판(ADR-0035 2.9)을 더하는 task 가 같은 커밋에서 새 판만 기대값에 더하고 옛 판 기대값은 고치지 않는다.
> - ADR-0034 `tagShareUrl`·`SendLinkBox` 시험: 이 에픽은 두 심볼을 쓰지도 바꾸지도 않는다. 기대값 그대로다.
> - 기존 응답 타입·저장소 인터페이스(`Store`·`ReactionStore`)를 통째로 견주는 시험: 칸이 늘지 않아 기대값 그대로다(ADR-0035 2.10).

S4a 주: 원문은 「등록표에 넣는 task 가 같은 커밋에서」 시험 기대값을 더하라고 한다. 그 시험 경로는 QA 소유라 엔지니어 task(TASK-1·TASK-2)가 고칠 수 없다(sdlc-plan 처리 절차 4). 그래서 인수 시험 경로 안의 기대값 갱신은 진입 웨이브에서 이 task 가 먼저 하고, `apps/web/**/__tests__/` 의 비인수 단위 시험 기대값은 그 값을 바꾸는 엔지니어 task 가 같은 PR 에서 한다.

## 4. 테스트 계획 N절 엔지니어 확인 요청의 답(S4a)

1. 두 페이지 기본 export: 뽑기 페이지(TASK-1)와 결과 페이지(TASK-3) 모두 쿠키는 `next/headers` 의 `cookies()`, 저장소는 `apps/web/server/omikuji/draw-store.ts` 의 `getDrawStore()`, 시각은 `Date`(시스템 시각)로 읽게 각 task 2절에 적었다. 그래서 `vi.mock` 과 `vi.setSystemTime` 꼴로 부를 수 있다. 다른 길이 필요해지면 그 task 가 시험 진입점(TC 원문의 `omikujiPageElement(token, deps)` 꼴)을 더하고 `impl/TASK-<n>.md` 에 적는다.
2. `postDraw` 는 부를 때마다 `fetchImpl ?? globalThis.fetch` 를 고른다(TASK-1 2절). 패널 props 로 `fetchImpl` 을 받지 않는다(6절 그대로).
3. `renderShareImage` 는 `document.createElement('canvas')` 의 2D 문맥 `fillText`·`drawImage`·`toBlob` 으로 그린다(TASK-2 2절).
4. 이름과 자리(Source 확인): `TrackOnFirstView` `apps/web/components/analytics/TrackOnFirstView.tsx`, `renderWithConsent` `test/acceptance/epic-20261102/support/consent-render.ts`, `installGtagProbe` `apps/web/lib/analytics/__tests__/gtag-probe.ts`, `resetAnalyticsForTest` `apps/web/lib/analytics/client.ts`, `checkoutFlowScreenElement` `apps/web/components/global-launch/__tests__/sale-screens.tsx`.
5. 한국어 생년월일 입력 경로는 `/birth` 다(`apps/web/server/guides/guide-routing.ts:14` `birthInputPath` = `publicPath(lang, '/birth')`).
