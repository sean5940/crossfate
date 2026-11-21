# TASK-0d 설계 사본

인수 테스트를 쓰는 QA 워커가 읽는 테스트 계획 원문이다. TC 본문은 그 TC 를 가진 구현 task 의 사본(`context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 「TC 원문」 절)에 있다. 6절 시그니처는 `context/TASK-0a.md` 3절이다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| epics/omikuji-draw-i2/test-plan.md | 4339566a0a04670440d4e088f6aacbc4aa861f20 |
| decisions/adr/0041-share-page-burn-sound.md | 4c64d4307e6efb22e3644bcee59e61b80f4b9a43 |

## 1. 머리말과 1절 범위·전략·공통 규칙(원문)

원본: 테스트 계획 머리말·1절 (git_blob `4339566a0a04670440d4e088f6aacbc4aa861f20`)

> TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
> `verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-omikuji-draw-i2-006 같은 뽑기는 늘 같은 공유 ID 다 (sqlite)', ...)`. 테스트 태그에는 두지 않는다.
> oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다. 이 계획의 device_manual TC 는 실기기 감각·메신저 미리보기를 보는 둘(TC-021·022)과 운영 배포 뒤에만 볼 수 있는 하나(TC-023, `phase: post_deploy`)다.
> 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(이 계획에서는 TC-018·019 둘).

> AC 여덟의 기계 관측은 모두 시험 프로세스 안에서 한다. 「네트워크 끊김」 은 reject 하는 `fetch` 대역, 「시험 키로 서명한 맞는 SSV 콜백」 은 ADR-0037 `createTestSsvSigner`, 「브라우저 보상 신호」 는 ADR-0037 `fakeRewardedAdDriver`, 「GA4 전송을 가로채는 문맥」 은 ADR-0024 `installGtagProbe`, 「오디오 재생과 진동을 가로채는 문맥」 은 `HTMLMediaElement.prototype.play`·`navigator.vibrate` 대역이다.

> | oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0041 6절과 거기서 가리키는 앞 ADR) |
> |---|---|---|
> | integration | Node 환경 시험 프로세스 안에서 처리기·저장소·순수 함수·페이지 진입점·`generateMetadata` 를 부르고 반환값·저장소 행·렌더 HTML·`apps/web/public` 의 파일을 본다. HTML 은 `react-dom/server` 의 `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | (6절 심볼과 ADR-0035·0037·0014 심볼, 원문 표 참조) |
> | widget | jsdom 에서 `@testing-library/react` 로 화면 컴포넌트나 페이지 진입점이 낸 요소를 렌더하고 `fireEvent` 로 누르고 `fetch`·광고 드라이버·`IntersectionObserver`·`matchMedia`·오디오·진동·클립보드·`navigator.share`·캔버스 대역의 기록과 GA4 기록을 본다 | (같음) |

> 공통 규칙:
>
> - Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.omikuji_draw_i2.` 를 붙인 문자열이다(예: `02.share_url` = `ux.omikuji_draw_i2.02.share_url`). 앞 증분 Key 는 `old01.<element>` 로 적고 실제 값은 `ux.omikuji_draw.01.<element>` 다(keys.md N절, 예: `old01.remaining`). 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 테스트 안 상수로 두고 `[data-ux-key="..."]` 로 찾는다. 옛 결과 화면 Key `ux.omikuji_draw.02.*` 와 옛 기다림·실패·다시 시도 Key 는 찾지 않는다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값(문구 상수, 이벤트 값 표, 자산 파일)을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다, plan-qa-07).
> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다. `next/font` 글꼴 객체는 `vi.mock('next/font/google')`·`vi.mock('next/font/local')` 로 `{ className: 'brush', style: { fontFamily: 'Brush' } }` 를 내는 대역으로 바꾼다.
> - 운영 주소: `process.env.NEXT_PUBLIC_SITE_URL` 을 `PROD_ORIGIN = 'https://crossfate.example'` 로 정하고 끝에서 되돌린다(ADR-0041 7절 전제). 페이지 deps 에도 `siteOrigin: PROD_ORIGIN` 을 넘긴다.
> - 시각과 날짜(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `T_NEXT = '2026-12-01T15:00:00.000Z'`(KST 2026-12-02 00:00), `DAY0 = '2026-12-01'`, `DAY0_KO = '2026년 12월 1일에 뽑은 운세'`. 시계는 `world.clock.set(new Date(iso))` 로 옮긴다. 시계를 받지 않는 진입점(`generateMetadata`, 뽑기 화면 기본 export)은 `vi.useFakeTimers({ toFake: ['Date'] })`·`vi.setSystemTime` 으로 옮기고 끝에서 되돌린다.
> - 시험 세계: `world = createOmikujiTestWorld({ now: new Date(T0), db })`. integration TC 의 저장소 단언은 `db` 가 `'sqlite'`(이관을 모두 적용한 `sqliteD1()`)와 `'file'`(임시 디렉터리) 두 구현에서 같은 단언으로 돈다. 테스트 이름 끝에 `(sqlite)`·`(file)` 을 붙인다. widget TC 는 `db: 'memory'` 를 쓰고 `sqliteD1()` 을 jsdom 환경에 들이지 않는다.
> - 페이지 deps: `pd(world, token, mode)` 는 `{ ...omikujiPageDeps(world, { token, mode }), siteOrigin: PROD_ORIGIN }` 다. `mode` 는 `'pay'`·`'unset'`(광고 모드 꺼짐)이나 `'ad'`(켜짐)다. 결과 화면은 `renderOmikujiResultPage({ locale: 'ko', day, n: String(drawIndex) }, pd(...))`, 공유 페이지는 `renderOmikujiSharedPage({ locale: 'ko', shareId }, pd(world, null, mode))` 로 부른다(공유 페이지 deps 의 토큰은 늘 null 이다. 공유 페이지가 쿠키를 읽지 않는다는 것을 따로 보는 TC 는 토큰을 준다).
> - 메타·뽑기 화면 기본 export 처럼 deps 를 받지 않는 진입점은 `vi.mock` 의 `importOriginal` 로 `server/omikuji/draw-store` 의 `getDrawStore` 와 `server/omikuji/burn-store` 의 `getOmikujiBurnStore` 만 `world.store`·`world.burns` 를 내게 바꾸고, `next/headers` 의 `cookies()` 는 그 TC 가 정한 쿠키를 내는 대역으로 바꾼다(앞 증분 TC-omikuji-draw-003 (6) 과 같은 꼴). 「뽑기 화면 렌더(token)」 은 이 꼴로 `/omikuji` 페이지 기본 export 를 부른 것이다.
> - 토큰·요청 키(테스트 안 독립 상수): `TOKEN_A = 'a'.repeat(32)`, `TOKEN_B = 'b'.repeat(32)`. `rk(n) = 'rk-' + String(n).padStart(16, '0')`. `REQUEST_KEY_PATTERN.test(rk(1))` 이 참인지 그 TC 안에서 먼저 본다.
> - 발급 요청: `drawReq({ requestKey, cookie })` 는 `new Request(PROD_ORIGIN + OMIKUJI_DRAWS_ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ requestKey }) })` 이고 `handleDrawRequest(request, { store: world.store, clock: world.clock, random })` 로 보낸다.
> - 시드: `rec = await seedOmikujiDraw(world, { token, kstDay, drawIndex, grade, verseNo })`. `verseNo` 를 TC 가 주지 않으면 `OMIKUJI_VERSES_KO[grade]` 에서 `retired` 가 아닌 첫 글의 `no` 다. `v = verseFor(grade, verseNo)`.
> - 개인정보 대조: `leaks(rec) = [TOKEN_A, TOKEN_B, rec.drawId, rec.requestKey, '1990-01-01']` 이다. 「새지 않는다」 는 대상 글에 이 값이 0번 나온다는 뜻이다.
> - 공유 주소 꼴(테스트 안 독립 상수): `SHARE_ID_RE = /^[0-9A-Za-z]{12}$/`, `SHARE_PATH_RE = /^\/omikuji\/s\/([0-9A-Za-z]{12})$/`. `shareIdOf(u)` 는 `new URL(u, PROD_ORIGIN).pathname` 에 `SHARE_PATH_RE` 를 맞춘 첫 묶음이다.
> - 경로: `pathOf(href)` 는 `decodeURI(new URL(href, PROD_ORIGIN).pathname)` 이고 끝 `/` 하나를 뗀다. 기대 경로(테스트 안 독립 상수): 뽑기 화면 `DRAW_PATH = '/omikuji'`, 결과 `resultPathOf(day, n) = '/omikuji/result/' + day + '/' + n`, 생년월일 입력 `BIRTH_KO = '/birth'`.
> - 단계(테스트 안 독립 상수): `GRADES = ['daeun', 'jungun', 'soun', 'botong', 'sohyung', 'junghyung', 'daehyung']`, `GRADE_NAMES = { daeun: '대운', jungun: '중운', soun: '소운', botong: '보통', sohyung: '소흉', junghyung: '중흉', daehyung: '대흉' }`, `HYUNG = ['sohyung', 'junghyung', 'daehyung']`, `NOT_HYUNG = ['daeun', 'jungun', 'soun', 'botong']`. `INK_ALT` 일곱은 UX-omikuji-draw-i2-02 3절 표 값이다(예: `대흉 수묵화: 먹구름 아래 처마 끝에 작은 등불이 켜진 그림`).
> - 흉 문구 기준(테스트 안 독립 상수, UX-omikuji-draw-i2-02 1절 「흉 문구 기준」): `ANXIETY_TERMS` = 「불길」·「재앙」·「화를 입」·「조심하지 않으면」·「큰일」·「위험」·「망하」·「죽」·「사고」·「병」·「저주」·「액운」(12), `PUSH_TERMS` = 「불태우」·「없애」·「풀어 드려」·「막으려면」·「지금 바로」·「결제」·「구매」(7), `PRICE_RE = /\d[\d,]*\s*원/`, `URGE_TERMS` = 「지금 바로」·「서둘러」·「남은 시간」·「곧 사라」·「마감」·「놓치」·「오늘만」·「안 태우면」(8), `FATE_TERMS` = 「운이 바뀌」·「나쁜 기운」·「씻어」·「막아」(4), `TIME_RE = /\d+\s*(초|분)/`.
> - 광고 스크립트 표지(테스트 안 독립 상수): `AD_HOST_RE = /securepubads|doubleclick|googlesyndication/`(ad-open-global 테스트 계획 1절과 같다).
> - 이동: `vi.mock('next/navigation')` 의 `useRouter()` 가 `{ replace: replaceSpy, push: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }` 를 낸다. `window.location.assign` 은 `vi.spyOn` 으로 바꿔 인자를 GA4 기록과 한 배열에 쌓는다.
> - 가짜 서버(widget): `fakeServer({ world, random, mode })` 가 `globalThis.fetch` 를 바꾼다. 받은 요청을 `PROD_ORIGIN` 기준 `Request` 로 만들고 쿠키 단지(`jar`)의 `omikuji_token` 을 `cookie` 머리로 붙여 경로에 따라 `handleDrawRequest`(`{ store, clock, random }`), `handleBurnRequest`·`handleBurnStatus`(`{ draws: world.store, burns: world.burns, clock: world.clock, config: monetizationConfig(adModeEnv(mode)) }`)를 부르고 응답으로 돌려준다. 발급 응답의 `setCookie` 로 단지를 고친다. 부른 요청마다 `{ method, path, bodyText }` 를 `requests` 에 쌓는다. 모드 `hold` 는 응답을 테스트가 풀 때까지 붙잡고 `offline` 은 처리기를 부르지 않고 `TypeError('Failed to fetch')` 로 reject 한다. 「서버가 확인한다」 는 테스트가 `world.burns.grantBurn({ requestId, transactionId: 'tx-' + n, grantId: 'g-' + n, now: world.clock.now() })` 를 부르는 것이다(서명 확인 갈래는 TC-008 이 본다).
> - 드라이버 넣기(widget): 결과 화면이 그리는 `OmikujiBurnBlock` 에는 `driver` 를 넘길 자리가 없어 `vi.mock` 의 `importOriginal` 로 ADR-0037 `rewarded-ad` 모듈의 `gptRewardedAdDriver` 만 그 TC 의 `fakeRewardedAdDriver(...)` 로 바꾼다(ad-open-global 테스트 계획 1절 「드라이버 넣기」 와 같은 꼴). TC-011 만 실제 `gptRewardedAdDriver` 를 쓴다.
> - 누르고 있기: `vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })` 로 돌리고 `old01.hold_button` 에 `fireEvent.pointerDown` 뒤 `vi.advanceTimersByTime(HOLD_ADVANCE_MS)` 를 앞당기고 `fireEvent.pointerUp` 한다(앞 증분 발견: 프레임 경계). 흔들기는 앞 증분 테스트 계획 1절 「센서 문맥」 `available-android` 와 「흔들기 표본 수」 의 `motion`·`AMP`·`NEED` 꼴을 그대로 쓴다.
> - 누르기 도구: 저장소에 `@testing-library/user-event` 가 없어 모든 누름은 `fireEvent` 로 보낸다. 키보드 도달은 앞 증분 테스트 계획 1절 「누르기 도구」 의 `tabbable(el)` 과 `el.focus()` 뒤 `document.activeElement === el` 로 본다. 실제 Tab 순서와 Enter 동작은 S5 화면 확인(ui-quality 5절)이 본다.
> - 글 접기: `norm(s)` 는 공백 문자 연속을 `' '` 하나로 접고 앞뒤 공백을 뗀 값이다. 화면 글은 `norm(textContent)` 로 견준다. 풀이 요약 기대값 `firstSentence(s)` 는 `s` 에서 첫 `.`·`?`·`!` 까지(포함)를 테스트가 따로 자른 값이다.
> - GA4 대역: 이벤트를 보는 widget TC 는 동의 granted 를 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 로 놓고 끝에서 `restore()` 한다. 동의 거부는 대역 대신 실제 `renderWithConsent(element, { locale: 'ko', initialConsent: 'denied' })` 로 돌리고 GA4 요청을 epic-20261102 테스트 계획 1절 「동의 문맥」 (ㄱ)·(ㄴ)·(ㄷ) 합으로 센다. 「사용자 정의 매개변수」 는 이벤트 매개변수에서 GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키다.
> - 화면에 들어옴: `TrackOnFirstView` 를 쓰는 TC 는 `IntersectionObserver` 대역을 놓는다. 대역은 `observe` 된 요소를 모으고 테스트가 `reveal(el, ratio)` 로 그 요소에 `{ isIntersecting: true, intersectionRatio: ratio }` 를 보낸다(문턱 0.5).
> - 움직임 줄이기: `matchMedia` 대역이 `(prefers-reduced-motion: reduce)` 에 TC 가 정한 `matches` 를 낸다. 지정하지 않으면 `false` 다.
> - 오디오·진동 대역: `HTMLMediaElement.prototype.play` 를 `function () { log.push({ src: pathOf(this.src), muted: this.muted, volume: this.volume, at: performance.now() }); return Promise.resolve() }` 로 바꾸고 `pause` 는 빈 함수로 둔다. 「들리는 재생」 은 `muted` 가 거짓이고 `volume > 0` 인 기록이다(ADR-0041 2.7 `unlock()` 의 소리 없는 재생과 가르려는 것이다). `navigator.vibrate` 는 인자를 쌓는 기록 함수로 정의하고, 「진동 없음」 문맥은 `navigator.vibrate` 를 지운다.

S4a 주: 앞 증분 테스트 계획 1절의 「센서 문맥」·「흔들기 표본 수」·「누르기 도구」 꼴은 앞 증분 인수 시험 도우미(`test/acceptance/omikuji-draw/support/browser-doubles.ts`)에 이미 있다. 그 파일은 TC-omikuji-draw-001~004 가 쓰므로 고치지 않고 import 해 쓰거나 새 support 로 옮겨 적는다. 「동의 문맥」 과 `checkoutFlowScreenElement` 는 epic-20261102 의 인수 시험 도우미에 있다.

## 2. 4절 실행 환경(원문)

> - 테스트 루트: 자동 TC 는 모두 `test/acceptance/omikuji-draw-i2/` 에 둔다(ADR-0041 7절 CIC-0002). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
> - 실행기: vitest. integration TC 파일 머리에 `// @vitest-environment node`, widget TC 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 렌더 HTML 파싱에는 jsdom `JSDOM` 을 쓴다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - 저장소: `createOmikujiTestWorld` 의 `'sqlite'` 는 이관을 모두 적용한 `sqliteD1()` 이라 새 표(`omikuji_draw_shares`·`omikuji_burn_requests`·`omikuji_burns`)가 시험에 바로 적용된다. `'file'` 은 임시 디렉터리를 쓰고 끝에서 지운다. 로컬 게이트의 Node 판(22.19 포함)에서 도는 기존 D1 대역을 쓴다(앞 증분 TASK-0d PR #633).
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. KST 날짜는 `kstDateKey` 가 실행기 시간대와 상관없이 내고 시각은 시험 세계 시계와 `vi.setSystemTime` 으로 옮긴다. 확인 대기·연출·복사 표시 되돌리기는 가짜 타이머로 옮긴다.
> - 난수: 발급 TC 는 `createSeededRandom` 으로 결정적으로 돈다. 공유 ID 는 실제 `newShareId` 를 쓰고 값이 아니라 꼴·같음·다름만 견준다.
> - 환경 값: `GA4_MEASUREMENT_ID`·`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0041 7절). 광고 모드는 `adModeEnv` 를 deps 로 넘기고 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘기며 운영 주소는 1절대로 시험 안에서 정하고 되돌린다.
> - 외부 호출: 운영 GA4·운영 D1·Google 광고 서버·네트워크에 닿지 않는다. jsdom 은 script 자원을 받지 않는다. TC-010 은 GPT 대역으로 `load` 를 흉내 내고 그 밖의 TC 는 광고 드라이버 대역을 쓴다.
> - 파일: TC-007 은 저장소의 `apps/web/public/omikuji/og/` 아래 커밋된 PNG 를 읽는다(미리보기 스크립트를 돌리지 않는다).
> - 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. user-event 는 들이지 않는다.

S4a 주: `sqliteD1()` 는 `apps/web/lib/__tests__/sqliteD1.ts` 에 있다. TASK-0d 가 머지될 때 `omikuji_burn_requests`·`omikuji_burns` 표는 아직 없다(이관 0013 은 TASK-3). 그 표를 보는 TC(008)는 TASK-3 뒤에 green 이 되고 그 전에는 assertion 으로 red 여야 한다(저장소 스텁은 던지지 않고 타입 기본값을 낸다).

## 3. 5절 회귀 보존(원문)과 옛 시험 배치

> - 앞 증분 끝낸 AC(AC-omikuji-draw-001·002·003·005)의 시험 TC-omikuji-draw-001~004·007 과 그것이 찾는 뽑기 화면 옛 Key(`ux.omikuji_draw.01.*` 가운데 기다림·실패·다시 시도를 뺀 것)는 고치지 않는다(ADR-0041 2.10, UXDR-0033 대안 E). 발급 응답·`DrawRecord`·`OMIKUJI_DRAW_COLUMNS` 칸이 늘지 않아 TC-omikuji-draw-007 의 「기록 칸 여덟」 이 그대로 선다.
> - 앞 증분 미룬 AC(AC-omikuji-draw-004·006·007·008)의 시험 TC-omikuji-draw-005·006·008~015 는 이 계획의 TC 가 이어받는다. 이 증분의 인수 시험 작성 task 가 그 시험 파일을 걷고 이 계획의 TC 로 옮겨 쓴다(ADR-0041 2.10). 대응: 005 → TC-001, 006 → TC-002(새 Key), 008 → TC-003·004, 009 → TC-005, 010 → TC-014, 011 → TC-015(저장·공유), 012 → TC-015(본편 길), 013 → TC-018, 014 → TC-017, 015 → TC-019. 옛 006·013·015 는 앞 증분 S5 에서 pass 였다. 006 은 Key 가 바뀌어 새 TC 가 red 로 시작하고 013·015 의 대응 TC 는 `baseline: green` 이다.
> - ad-open-global 시험: SSV 32자 hex 갈래와 상세 풀이 이벤트(`reward_*` 의 `product` 가 `luck-deep`·`match-deep` 인 것, `surface` 가 `result_card`·`detail` 인 것)의 기대값은 고치지 않는다(ADR-0041 2.10). `AdUnlockDeps` 에 선택 칸이 늘 뿐이다. `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 키·값 전체 집합을 고정해 견주는 기존 단언이 있으면 값을 넓히는 task 가 같은 커밋에서 이 증분 항목(`omikuji_shared_view`·`omikuji_burn_done`, `omikuji_burn`·`omikuji_result`, `reward_ad_granted.surface`)만 더한다.
> - seo-geo-aeo·type-intro-pages-32 사이트맵·llms.txt·robots·등록표 시험: 공유 페이지는 등록표에 넣지 않아(ADR-0041 2.3, PRD 5절) 기대값 그대로다. 결과 주소의 `noindex` 도 그대로다.
> - 처리방침 판 목록·개정일 시험(ADR-0014·0020): 새 판을 더하고 2026-11-06 판을 지난 판 목록에 넣는 task 가 같은 커밋에서 이 판들만 기대값에 더하고 그 밖의 판 기대값은 고치지 않는다. age-limit-off(ADR-0036)가 같은 판 파일을 고치면 늦게 머지하는 task 가 앞 머지본 위에서 맞춘다.
> - 해요체·글 규칙 검사(`listKoreanScreenSentences`): 출처 목록에 `OMIKUJI_BURN_COPY_KO`·`OMIKUJI_SHARED_COPY_KO`·`soundToggle` 이 더해질 뿐 기존 문장의 기대값은 그대로다.
> - ADR-0034 `tagShareUrl`·`SendLinkBox` 시험: 이 에픽은 두 심볼을 쓰지도 바꾸지도 않는다.

S4a 주(Source 2026-11-18 `80fa6060` 에서 본 TC 이름 앞머리 자리. 이름을 반복문으로 만드는 시험은 이 목록에 빠질 수 있어 `rg "TC-omikuji-draw-0"` 로 다시 본다):
- `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts`: TC-003·007(남긴다), TC-013(걷는다 → TC-018).
- `integration_test/acceptance/omikuji-draw/task3-result-route.test.ts`: TC-005(걷는다 → TC-001). 이 파일에 남는 TC 가 없으면 파일을 지운다.
- `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx`: TC-001·002·004(남긴다), 그 밖에 TC-006 이 있으면 걷는다(→ TC-002).
- `test/acceptance/omikuji-draw/task2-result.test.tsx`: TC-008·009(걷는다 → TC-003·004·005).
- `test/acceptance/omikuji-draw/task2-events.test.tsx`·`task2-prior-events.test.tsx`(TC-015)·`task3-draw-event.test.tsx`: 미룬 TC(010~015) 몫이면 걷는다.
- `support/render.ts`·`result-doubles.ts` 의 `omikujiShareUrl(PROD_ORIGIN)`·`loadResultView` 호출은 걷는 시험만 쓰면 함께 지운다. 남는 TC 가 쓰는 도우미는 그대로 둔다.
- env 시험 `test/acceptance/omikuji-draw/env.test.tsx` 491행이 `loadResultView` 스텁이 던지는 것을 기대한다. 걷는 시험의 환경 확인이면 그 `it` 만 걷는다.

## 4. 테스트 계획 N절 엔지니어 확인 요청의 답

1. 공유 페이지 `generateMetadata`·뽑기 화면 기본 export 는 deps 를 받지 않는다: 1절 꼴(`vi.mock` 으로 `getDrawStore`·`getOmikujiBurnStore`·`cookies()`)로 부른다. `getDrawStore` 는 Source `apps/web/server/omikuji/draw-store.ts` 에 있고 `getOmikujiBurnStore` 는 TASK-0a 가 `burn-store.ts` 에 둔다. 이 꼴로 부를 수 없으면 TASK-0a 기록 (바)를 따른다.
2. 처리방침 화면 진입점은 `apps/web/app/[locale]/legal/[slug]/page.tsx` 기본 export, 판 고르기는 `pickLegalEdition({ locale, country })`(판 id 글, 예: `KR.ko`)이다. 판 데이터 꼴과 절 제목은 TASK-0a 기록 (사)를 따른다. 절 제목이 `COLLECT_RE`·`KEEP_RE` 에 맞지 않으면 그 정규식만 실제 제목에 맞춘다.
3. `gptRewardedAdDriver` 는 `googletag.cmd` 안에서 `pubads().setPrivacySettings({ nonPersonalizedAds: true })` 와 슬롯 `setConfig({ rewardedServerSideVerificationOptions: { customData } })` 를 부른다(Source `apps/web/components/ad-unlock/rewarded-ad.ts`). TC-010 의 관측 호출 이름 `setPrivacySettings` 그대로다. 대역에 `setConfig` 를 함께 둔다.
4. `unlock()` 의 소리 없는 재생은 `muted = true` 나 `volume = 0` 이다(TASK-2 범위에 적었다). 「들리는 재생」 판정 그대로다.
5. `fakeRewardedAdDriver` 의 결과 꼴은 `'closed_after_grant'`·`'closed_early'`·`'no_fill'`·`'unsupported'` 이고 `show` 인자 칸은 `{ unitPath, customData }`, 기록은 `.calls` 다(Source `apps/web/test-support/ad-unlock.ts`).
6. TC-016 (2) 는 옮기지 않는다. 메모리 불태우기 저장소와 `seedOmikujiBurn`(메모리)·`OmikujiBurnedView` 가 불태우기 task(TASK-3) 밖(TASK-0a·TASK-1)에 있어 불태우기가 시간 상자로 넘어가도 TC-016 은 선다.
