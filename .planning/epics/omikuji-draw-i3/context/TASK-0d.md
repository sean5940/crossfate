# TASK-0d 설계 사본

인수 테스트를 쓰는 QA 워커가 읽는 테스트 계획 원문이다. TC 본문은 그 TC 를 가진 구현 task 의 사본(`context/TASK-1.md`·`context/TASK-2.md`·`context/TASK-3.md` 의 「TC 원문」 절)에 있다. 6절 시그니처는 `context/TASK-0a.md` 3절이다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| epics/omikuji-draw-i3/test-plan.md | fd2d9269768faf3fe9708cea5b5729356633d7d7 |
| decisions/adr/0042-result-share-launch.md | a00e34861a8aef4a8dac528b0e6609f9b49654d8 |
| epics/omikuji-draw-i3/ux/keys.md | bb2439c87f9462772cb356759f6834dfa27790c0 |

## 1. 머리말과 1절 범위·전략·공통 규칙(원문)

> TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
> `verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-omikuji-draw-i3-008 같은 뽑기는 늘 같은 공유 ID 다 (sqlite)', ...)`. 테스트 태그에는 두지 않는다.
> oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다. 이 계획의 device_manual TC 는 실기기 감각과 외부 앱(카카오톡 인앱 브라우저)·저장 이미지 품질을 보는 둘(TC-017·018)뿐이고 둘 다 미리보기 배포에서 볼 수 있어 `phase: post_deploy` 를 달지 않는다.
> 지금 동작이 그대로인지 보는 새 TC 는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(이 계획에서는 TC-004·011·012·013·015·016 여섯, 까닭은 N절).

> AC 여섯의 기계 관측은 모두 시험 프로세스 안에서 한다. 「네트워크 끊김」 은 reject 하는 `fetch` 대역, 「광고 모드를 켠 문맥」 은 ADR-0042 6절 `stubMonetizationMode('ad')`, 「GA4 전송을 가로채는 문맥」 은 ADR-0024 `installGtagProbe`, 「클립보드 쓰기를 거부하는 문맥」 은 reject 하는 `navigator.clipboard.writeText` 대역, 「오디오 재생과 진동을 가로채는 문맥」 은 `HTMLMediaElement.prototype.play`·`navigator.vibrate` 대역이다. 사람이 볼 것은 둘이다: 실제 폰에서 소리·진동이 나는지(AC-005), 실제 폰에서 저장한 이미지의 품질과 카카오톡 인앱 브라우저의 링크 복사·직접 복사 칸(AC-003). 둘의 기계 관측은 TC-006·007·014 가 자동으로 해 must AC 를 기기 서명이 혼자 덮지 않는다.

> | oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR-0042 6절과 거기서 그대로라고 적은 ADR-0035·0041 심볼) |
> |---|---|---|
> | integration | Node 환경 시험 프로세스 안에서 처리기·저장소·순수 함수·페이지 진입점을 부르고 반환값·저장소 행·렌더 HTML 을 본다. HTML 은 `react-dom/server` 의 `renderToStaticMarkup` 문자열을 jsdom `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | `createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`, `resolveOmikujiResultPage`·결과 라우트 기본 export·`not-found.tsx`·`OmikujiResultNotFound`, `renderOmikujiSharedPage`, `loadResultView`·`loadSharedView`, `DrawStore.ensureShareId`·`listShareRows`·`listDrawRows`·`purgeIssuedBefore`, `SHARE_ID_MAX_ATTEMPTS`·`ShareIdConflictError`, `newShareId`·`SHARE_ID_PATTERN`, `omikujiSharePath`·`omikujiShareUrl`·`OMIKUJI_SHARE_QUERY`·`displayShareUrl`, `verseFor`·`validateOmikujiVerses`·`HYUNG_FORBIDDEN_TERMS`, `legalEditionHref`·`findPastEdition`, ADR-0035 `handleDrawRequest`·`OMIKUJI_DRAWS_ENDPOINT`·`REQUEST_KEY_PATTERN`·`createSeededRandom`·`drawOutcome`·`drawVisit`·`RETURN_WINDOW_DAYS`·`OMIKUJI_VISITS`·`OMIKUJI_VERSES_KO`, ADR-0014 `legalHref`·`PRIVACY_SLUG`·`pickLegalEdition` |
> | widget | jsdom 에서 `@testing-library/react` 로 화면 컴포넌트나 페이지 진입점이 낸 요소를 렌더하고 `fireEvent` 로 누르고 `fetch`·`IntersectionObserver`·오디오·진동·`localStorage`·클립보드·`navigator.share`·캔버스 대역의 기록과 GA4 기록을 본다 | 위 페이지 진입점, `OmikujiDrawPanel`·`OMIKUJI_SOUND_SRC`·`OMIKUJI_SOUND_MAX_MS`·`SOUND_PREF_KEY`·`HOLD_ADVANCE_MS`, `OmikujiResult`·`OmikujiShareBox`·`OmikujiSaveButton`·`OmikujiShareImageProvider`, `copyShareUrl`·`canNativeShare`·`nativeShare`, `buildShareImageSpec`·`renderShareImage`·`SHARE_IMAGE_SIZE`, `OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO`, `stubMonetizationMode`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`trackEvent`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`, epic-20261102 테스트 계획 1절 「동의 문맥」 의 `renderWithConsent` |

> 공통 규칙:
>
> - Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.omikuji_draw_i3.` 를 붙인 문자열이다(예: `02.share_url` = `ux.omikuji_draw_i3.02.share_url`). 첫 증분 뽑기 화면 Key 는 `old01.<element>`(= `ux.omikuji_draw.01.<element>`, 예: `old01.remaining`), 앞 증분 공유 페이지 Key 는 `s03.<element>`(= `ux.omikuji_draw_i2.03.<element>`)로 적는다(keys.md N절). 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 테스트 안 상수로 두고 `[data-ux-key="..."]` 로 찾는다. 앞 증분 결과 화면·기다림·실패·다시 시도·소리 Key(`ux.omikuji_draw_i2.01.*`·`ux.omikuji_draw_i2.02.*`)는 「옛 i2 Key」 라 부르고 화면에 0개인지만 본다.
> - 머리 단언: 각 TC 가 쓰는 6절 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값(문구 상수, 이벤트 값 표, 자산 파일)을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다, plan-qa-07).
> - `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다. 붓글씨 모듈 `components/omikuji/brush-font.ts` 가 쓰는 `next/font/local` 은 `vi.mock('next/font/local')` 로 `{ className: 'brush', style: { fontFamily: 'Brush' } }` 를 내는 대역으로 바꾼다.
> - 운영 주소: `process.env.NEXT_PUBLIC_SITE_URL` 을 `PROD_ORIGIN = 'https://crossfate.example'` 로 정하고 끝에서 되돌린다(ADR-0042 7절 전제). 페이지 deps 에도 `siteOrigin: PROD_ORIGIN` 을 넘긴다.
> - 시각과 날짜(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `DAY0 = '2026-12-01'`. 시계는 `world.clock.set(new Date(iso))` 로 옮긴다. 시계를 받지 않는 진입점(결과·뽑기 화면 기본 export)은 `vi.useFakeTimers({ toFake: ['Date'] })`·`vi.setSystemTime` 으로 옮기고 끝에서 되돌린다.
> - 시험 세계: `world = createOmikujiTestWorld({ now: new Date(T0), db })`. integration TC 의 저장소 단언은 `db` 가 `'sqlite'`(이관을 모두 적용한 `sqliteD1()`)와 `'file'`(임시 디렉터리) 두 구현에서 같은 단언으로 돈다. 테스트 이름 끝에 `(sqlite)`·`(file)` 을 붙인다. widget TC 는 `db: 'memory'` 를 쓰고 `sqliteD1()` 을 jsdom 환경에 들이지 않는다.
> - 페이지 deps: `pd(world, token)` 은 `omikujiPageDeps(world, { token, siteOrigin: PROD_ORIGIN })` 이다(ADR-0042 6절, 모드 칸 없음).
> - 결과 화면 렌더: `out = await resolveOmikujiResultPage({ day, n: String(drawIndex) }, pd(world, token))`. `out.kind` 가 `found` 면 `out.element` 를 integration 은 `renderToStaticMarkup` 으로, widget 은 `render` 로 그린다. 「새로고침」 은 그린 것을 지우고 같은 인자로 `resolveOmikujiResultPage` 부터 다시 부르는 것이다.
> - 기본 export 진입점: 결과 라우트·뽑기 화면 기본 export 처럼 deps 를 받지 않는 진입점은 `vi.mock` 의 `importOriginal` 로 `server/omikuji/draw-store` 의 `getDrawStore` 만 `world.store` 를 내게 바꾸고, `next/headers` 의 `cookies()` 는 그 TC 가 정한 쿠키를 내는 대역으로 바꾼다. 「뽑기 화면 렌더(token)」 은 이 꼴로 `/omikuji` 페이지 기본 export 를 부른 것이다. 결과 라우트 기본 export 는 `OmikujiResultPage({ params: Promise.resolve({ locale, day, n }) })` 로 부른다.
> - 광고 모드: `restore = stubMonetizationMode(mode)` 로 바꾸고 그 TC 끝에서 `restore()` 한다. `mode` 는 `'pay'`·`'unset'`(꺼짐)이나 `'ad'`(켜짐)다. 광고 모드가 실제로 켜졌는지는 그 TC 머리에서 `process.env.MONETIZATION_MODE === 'ad'` 로 본다.
> - 토큰·요청 키(테스트 안 독립 상수): `TOKEN_A = 'a'.repeat(32)`, `TOKEN_B = 'b'.repeat(32)`. `rk(n) = 'rk-' + String(n).padStart(16, '0')`. `REQUEST_KEY_PATTERN.test(rk(1))` 이 참인지 그 TC 안에서 먼저 본다.
> - 발급 요청: `drawReq({ requestKey, cookie })` 는 `new Request(PROD_ORIGIN + OMIKUJI_DRAWS_ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ requestKey }) })` 이고 `handleDrawRequest(request, { store: world.store, clock: world.clock, random })` 로 보낸다.
> - 시드: `rec = await seedOmikujiDraw(world, { token, kstDay, drawIndex, grade, verseNo })`. `verseNo` 를 TC 가 주지 않으면 `OMIKUJI_VERSES_KO[grade]` 에서 `retired` 가 아닌 첫 글의 `no` 다. `v = verseFor(grade, verseNo)`. 공유 ID 는 `sid(rec) = await world.store.ensureShareId(rec.drawId, newShareId)` 로 얻는다.
> - 개인정보 대조: `leaks(rec) = [TOKEN_A, TOKEN_B, rec.drawId, rec.requestKey, '1990-01-01', BIRTH_TEXT, WISH_TEXT]` 다. `BIRTH_TEXT = '1990년 1월 1일'`, `WISH_TEXT = '합격하게 해 주세요'` 는 시험 문맥의 `localStorage`·`sessionStorage` 에 미리 넣어 두는 생년월일·소원 꼴 글이다(어느 경로로든 화면 밖 저장 값이 새는지 보려는 것이다). 「새지 않는다」 는 대상 글에 이 값이 0번 나온다는 뜻이다.
> - 공유 주소 꼴(테스트 안 독립 상수): `SHARE_ID_RE = /^[0-9A-Za-z]{12}$/`, `SHARE_PATH_RE = /^\/omikuji\/s\/([0-9A-Za-z]{12})$/`, `SHARE_QUERY = 'utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3'`. `shareIdOf(u)` 는 `new URL(u, PROD_ORIGIN).pathname` 에 `SHARE_PATH_RE` 를 맞춘 첫 묶음이다.
> - 경로: `pathOf(href)` 는 `decodeURI(new URL(href, PROD_ORIGIN).pathname)` 이고 끝 `/` 하나를 뗀다. 기대 경로(테스트 안 독립 상수): 뽑기 화면 `DRAW_PATH = '/omikuji'`, 결과 `resultPathOf(day, n) = '/omikuji/result/' + day + '/' + n`, 생년월일 입력 `BIRTH_KO = '/birth'`.
> - 단계(테스트 안 독립 상수): `GRADES = ['daeun', 'jungun', 'soun', 'botong', 'sohyung', 'junghyung', 'daehyung']`, `GRADE_NAMES = { daeun: '대운', jungun: '중운', soun: '소운', botong: '보통', sohyung: '소흉', junghyung: '중흉', daehyung: '대흉' }`, `HYUNG = ['sohyung', 'junghyung', 'daehyung']`. `INK_ALT` 일곱은 UX-omikuji-draw-i3-02 3절 표 값이다(예: `대흉 수묵화: 먹구름 아래 처마 끝에 작은 등불이 켜진 그림`).
> - 흉 문구 기준(테스트 안 독립 상수, UX-omikuji-draw-i3-02 1절 「흉 문구 기준」): `ANXIETY_TERMS` = 「불길」·「재앙」·「화를 입」·「조심하지 않으면」·「큰일」·「위험」·「망하」·「죽」·「사고」·「병」·「저주」·「액운」(12), `PUSH_TERMS` = 「불태우」·「없애」·「풀어 드려」·「막으려면」·「지금 바로」·「결제」·「구매」(7), `PRICE_RE = /\d[\d,]*\s*원/`.
> - 광고 스크립트 표지(테스트 안 독립 상수): `AD_HOST_RE = /securepubads|doubleclick|googlesyndication/`(ad-open-global 테스트 계획 1절과 같다). 「광고 요청 감시」 는 `MutationObserver` 로 문서에 붙는 `script` 요소의 `src` 를 모으고, `globalThis.fetch` 대역이 받은 주소를 모으며, 끝에 `window.googletag` 가 있는지 보는 것이다.
> - 이동: `vi.mock('next/navigation')` 의 `useRouter()` 가 `{ replace: replaceSpy, push: pushSpy, refresh: vi.fn(), prefetch: vi.fn() }` 를 낸다. `window.location.assign` 은 `vi.spyOn` 으로 바꿔 인자를 GA4 기록과 한 배열에 쌓는다. 「이동한 경로」 는 `replaceSpy`·`pushSpy`·`location.assign` 가운데 불린 것의 인자다.
> - 가짜 서버(widget): `fakeServer({ world, random })` 가 `globalThis.fetch` 를 바꾼다. 받은 요청을 `PROD_ORIGIN` 기준 `Request` 로 만들고 쿠키 단지(`jar`)의 `omikuji_token` 을 `cookie` 머리로 붙여 발급 경로면 `handleDrawRequest`(`{ store, clock, random }`)를 부르고 응답으로 돌려준다. 발급 응답의 `setCookie` 로 단지를 고친다. 부른 요청마다 `{ method, path, bodyText }` 를 `requests` 에 쌓는다. 모드 `hold` 는 응답을 테스트가 풀 때까지 붙잡고, `offline` 은 처리기를 부르지 않고 `TypeError('Failed to fetch')` 로 reject 하며, `drop` 은 처리기를 불러 발급까지 한 뒤 응답 대신 `TypeError('Failed to fetch')` 로 reject 한다(서버에는 닿았는데 응답만 끊긴 경우).
> - 누르고 있기: `vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })` 로 돌리고 `old01.hold_button` 에 `fireEvent.pointerDown` 뒤 `vi.advanceTimersByTime(HOLD_ADVANCE_MS)` 를 앞당기고 `fireEvent.pointerUp` 한다. 흔들기는 첫 증분 테스트 계획 1절 「센서 문맥」 `available-android` 와 「흔들기 표본 수」 의 `motion`·`AMP`·`NEED` 꼴을 그대로 쓴다.
> - 누르기 도구: 저장소에 `@testing-library/user-event` 가 없어 모든 누름은 `fireEvent` 로 보낸다. 키보드 도달은 첫 증분 테스트 계획 1절 「누르기 도구」 의 `tabbable(el)` 과 `el.focus()` 뒤 `document.activeElement === el` 로 본다. 실제 Tab 순서와 Enter 동작은 S5 화면 확인(ui-quality 5절)이 본다.
> - 글 접기: `norm(s)` 는 공백 문자 연속을 `' '` 하나로 접고 앞뒤 공백을 뗀 값이다. 화면 글은 `norm(textContent)` 로 견준다. 풀이 요약 기대값 `firstSentence(s)` 는 `s` 에서 첫 `.`·`?`·`!` 까지(포함)를 테스트가 따로 자른 값이다. `squash(s)` 는 `s` 의 공백 문자를 모두 지운 값이다.
> - GA4 대역: 이벤트를 보는 widget TC 는 동의 granted 를 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 로 놓고 끝에서 `restore()` 한다. 동의 거부는 대역 대신 실제 `renderWithConsent(element, { locale: 'ko', initialConsent: 'denied' })` 로 돌리고 GA4 요청을 epic-20261102 테스트 계획 1절 「동의 문맥」 (ㄱ)·(ㄴ)·(ㄷ) 합으로 센다. 「사용자 정의 매개변수」 는 이벤트 매개변수에서 GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키다.
> - 화면에 들어옴: `TrackOnFirstView` 를 쓰는 TC 는 `IntersectionObserver` 대역을 놓는다. 대역은 `observe` 된 요소를 모으고 테스트가 `reveal(el, ratio)` 로 그 요소에 `{ isIntersecting: true, intersectionRatio: ratio }` 를 보낸다(문턱 0.5).
> - 캔버스·내려받기 대역: `document.createElement('canvas')` 가 내는 요소의 `getContext('2d')` 가 `fillText(text)` 글과 `drawImage(img)` 의 `img.src` 를 모으는 기록 객체를 내고 `toBlob(cb, type)` 이 `new Blob([], { type })` 로 `cb` 를 부른다(실패 문맥은 `null`). `document.fonts.load`·`HTMLImageElement.prototype.decode` 는 resolve 로 바꾼다. `URL.createObjectURL`·`URL.revokeObjectURL` 은 기록 함수로 두고 `HTMLAnchorElement.prototype.click` 을 감시한다.
> - 클립보드·시스템 공유 대역: 「허용」 은 `navigator.clipboard.writeText` 가 인자를 쌓고 resolve 하는 기록 함수, 「거부」 는 인자를 쌓고 `DOMException('', 'NotAllowedError')` 로 reject 하는 함수, 「없음」 은 `navigator.clipboard` 를 지운 것이다. 「시스템 공유 있음」 은 `navigator.share` 를 인자를 쌓고 resolve 하는 기록 함수, `navigator.canShare` 를 `() => true` 로 둔 것이고, 「없음」 은 둘을 지운 것이다.
> - 오디오·진동 대역: `HTMLMediaElement.prototype.play` 를 `function () { log.push({ src: pathOf(this.src), muted: this.muted, volume: this.volume, at: performance.now() }); return Promise.resolve() }` 로 바꾸고 `pause` 는 빈 함수로 둔다. 「들리는 재생」 은 `muted` 가 거짓이고 `volume > 0` 인 기록이다(ADR-0042 2.7 `unlock()` 의 소리 없는 재생과 가르려는 것이다). `navigator.vibrate` 는 인자를 쌓는 기록 함수로 정의하고, 「진동 없음」 문맥은 `navigator.vibrate` 를 지운다.

S4a 주: `pd(world, token)` 이 쓰는 `omikujiPageDeps` 의 `siteOrigin` 인자와 `stubMonetizationMode` 는 TASK-0a 가 더한다. `mode` 인자는 TASK-1 이 없앨 때까지 남아 있지만 이 에픽 시험은 쓰지 않는다.

## 2. 4절 실행 환경과 5절 회귀 보존(원문)

> - 테스트 루트: 자동 TC 는 모두 `test/acceptance/omikuji-draw-i3/` 에 둔다(ADR-0042 7절 CIC-0002). Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 경로에 `acceptance` 가 들어 CIC-0002(`corepack pnpm test test/acceptance integration_test/acceptance`)에서 돌고 CIC-0001(`--exclude '**/acceptance/**'`)에서 빠진다. 골든 파일은 없다.
> - 실행기: vitest. integration TC 파일 머리에 `// @vitest-environment node`, widget TC 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 렌더 HTML 파싱에는 jsdom `JSDOM` 을 쓴다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - 저장소: `createOmikujiTestWorld` 의 `'sqlite'` 는 이관을 모두 적용한 `sqliteD1()` 이라 뽑기·공유 표가 시험에 바로 적용된다. `'file'` 은 임시 디렉터리를 쓰고 끝에서 지운다. 불태우기 저장소는 쓰지 않는다(ADR-0042 6절, `burns` 칸 없음).
> - 시간대: 테스트는 `TZ` 를 정하지 않는다. KST 날짜는 `kstDateKey` 가 실행기 시간대와 상관없이 내고 시각은 시험 세계 시계와 `vi.setSystemTime` 으로 옮긴다. 복사 표시 되돌리기·기다림은 가짜 타이머로 옮긴다.
> - 난수: 발급 TC 는 `createSeededRandom` 으로 결정적으로 돈다. 공유 ID 는 실제 `newShareId` 를 쓰고 값이 아니라 꼴·같음·다름만 견준다. 충돌은 TC-008 이 ID 내는 함수를 바꿔 주입한다.
> - 환경 값: `GA4_MEASUREMENT_ID`·`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다(ADR-0042 7절). 광고 모드는 `stubMonetizationMode` 로 시험 안에서 바꾸고 되돌리며, 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘기고, 운영 주소는 1절대로 시험 안에서 정하고 되돌린다.
> - 외부 호출: 운영 GA4·운영 D1·Google 광고 서버·네트워크에 닿지 않는다. jsdom 은 script 자원을 받지 않는다. 광고 요청은 TC-003 의 「광고 요청 감시」 로 붙는 script 와 `fetch` 주소만 센다.
> - 실기기 TC(017·018): iOS Safari·Android Chrome 최신 판, HTTPS 로 공개된 미리보기 배포나 HTTPS 로 연 로컬 운영 빌드. TC-018 은 카카오톡 앱. 판과 기기는 서명에 적는다.
> - 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. user-event 는 들이지 않는다.

5절 회귀 보존:

> - 앞 증분 미룬 AC(AC-omikuji-draw-i2-001·002·003·006·008)의 인수 시험(`test/acceptance/omikuji-draw-i2/` 의 TC-omikuji-draw-i2-001~006·012·014~019)은 이 계획의 TC 가 이어받는다. 이 증분의 인수 시험 작성 task 가 그 시험을 걷고 이 계획의 TC 로 옮겨 쓴다(ADR-0042 2.9). 대응: i2-001 → TC-001, 002 → 002(새 Key), 003 → 003(광고 모드 문맥 더함), 004 → 004, 005 → 006, 006 → 008, 012 → 014(WAV), 014 → 009(재시도 갈래 더함), 015 → 010, 016 → 011(재 상태 갈래 뺌), 017 → 010 (8)(불태우기 값 뺌), 018 → 012, 019 → 013. 불태우기 TC(i2-008~011)와 다른 TC 안의 불태우기 몫(i2-016 (2) 재 상태 공유 페이지, i2-017 의 `omikuji_burn_done`·`reward_*`)은 걷고 옮기지 않는다. 실기기 TC(i2-021·022)는 TC-017·018 이 이어받는다.
> - 앞 증분 끝낸 AC(AC-omikuji-draw-i2-004·007)의 시험 TC-omikuji-draw-i2-007·013·020 은 그대로 둔다. 그 안에서 불태우기 심볼(`seedOmikujiBurn`, `burned`, `OMIKUJI_BURNED_PREVIEW_PATH`)을 쓰는 줄만 2.2 의 걷기 task 가 같은 커밋에서 뺀다. TC-020 의 view 키 집합 단언(아홉 칸)은 `burned` 를 뺀 여덟 칸으로 바뀌고 그 밖의 단언은 고치지 않는다. i2-023(`phase: post_deploy`)은 앞 증분 서명 대상으로 남는다.
> - 첫 증분 끝낸 AC(AC-omikuji-draw-001·002·003·005)의 시험 TC-omikuji-draw-001~004·007 과 그것이 찾는 뽑기 화면 옛 Key(`ux.omikuji_draw.01.*` 가운데 기다림·실패·다시 시도를 뺀 것)는 고치지 않는다. 발급 응답·`DrawRecord`·`OMIKUJI_DRAW_COLUMNS` 가 그대로라(ADR-0042 2.9) TC-omikuji-draw-007 의 기록 칸 단언이 그대로 선다. 결과 화면 `redirect` 를 기대하는 첫 증분 단언이 남아 있으면 미룬 AC 의 시험이라 이 증분 작성 task 가 걷는다(TC-005 가 404 로 대신 본다).
> - ad-open-global 시험: TC-009 는 ADR-0042 2.1 (라)로 PR #679 이전 기대값으로 돌아가 CIC-0002 에서 green 이 되어야 한다. 상세 풀이 이벤트(`reward_*` 의 `product` 가 `luck-deep`·`match-deep` 인 것)와 SSV 32자 hex 갈래의 기대값은 고치지 않는다.
> - 이벤트 값 표·해요체 출처 목록을 글자로 견주는 기존 단언이 있으면 그것을 고치는 task 가 같은 커밋에서 이 증분 항목(불태우기 값·`OMIKUJI_BURN_COPY_KO` 빼기, `OMIKUJI_RESULT_COPY_KO` 새 칸 다섯 더하기)만 바꾼다.
> - seo-geo-aeo·type-intro-pages-32 사이트맵·llms.txt·robots·등록표 시험: 결과 화면 `noindex`, 공유 페이지 사이트맵 밖이 그대로라 기대값 그대로다.
> - 처리방침 판 목록·개정일 시험(ADR-0014·0020): main 합치기(ADR-0042 2.8)로 2026-11-06 판 글이 main 의 글로 바뀌어도 판 목록·시행일 기대값은 그대로다.

S4a 주: 둘째 불릿의 「걷기 task 가 같은 커밋에서 뺀다」 는 QA 소유 경로라 이 task(TASK-0d)가 TASK-1 보다 먼저 한다. 인수 경로는 `tsconfig` 밖이라 TASK-0d 와 TASK-1 사이에 타입 검사는 깨지지 않는다. `burned` 칸을 뺀 TC-020 의 여덟 칸 단언은 TASK-1 이 칸을 걷을 때까지 red 일 수 있다. 그때는 그 단언만 TASK-1 머지 뒤 green 이 된다고 PR 본문에 적는다(V3 의 「새 실패」 로 함께 적는다).

## 3. S4a 가 본 옛 인수 시험 배치(2026-11-18)

| 파일 | 담은 TC | 이 task 가 할 일 |
|---|---|---|
| `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` | i2 TC-004·007·013·020 | TC-004 를 걷는다. 007·013·020 은 남기고 불태우기 줄만 뺀다 |
| `test/acceptance/omikuji-draw-i2/task1-events.test.tsx` | i2 TC-016·017·019 | 지운다(이 계획 TC-011·010 (8)·013 이 이어받는다) |
| `test/acceptance/omikuji-draw-i2/task2-draw-server.test.ts` | i2 TC-001·006·018 | 지운다(TC-001·008·012) |
| `test/acceptance/omikuji-draw-i2/task2-draw-panel.test.tsx` | i2 TC-002·012 | 지운다(TC-002·014) |
| `test/acceptance/omikuji-draw-i2/task2-result.test.tsx` | i2 TC-003·005 | 지운다(TC-003·006) |
| `test/acceptance/omikuji-draw-i2/task2-events.test.tsx` | i2 TC-014·015 | 지운다(TC-009·010) |
| `test/acceptance/omikuji-draw-i2/task3-burn-server.test.ts`·`task3-burn-ui.test.tsx` | i2 TC-008~011 | 지운다(옮기지 않는다) |
| `test/acceptance/omikuji-draw-i2/env.test.ts`·`env.test.tsx`·`support/*`(`browser`·`constants`·`fake-server`·`ga4`·`helpers`·`html`·`modules`·`navigation`·`task1`·`task2`·`task3`·`world`) | 없음 | 남는 시험이 쓰는 것만 두고 불태우기 줄(`seedOmikujiBurn`·`burns`·`mode`)을 뺀다. 쓸 수 있는 도우미는 i3 `support/` 로 옮겨 쓴다 |
| `test/acceptance/omikuji-draw/task1-draw-panel.test.tsx` | TC-omikuji-draw-001·002·004 | 고치지 않는다 |
| `integration_test/acceptance/omikuji-draw/task1-draw-server.test.ts` | TC-omikuji-draw-003·007 등 | 고치지 않는다(`redirect` 단언이 있으면 그것만 걷는다) |
| `test/acceptance/ad-open-global/task2-events.test.tsx` | TC-ad-open-global-009 | `HEAD_ALLOWED_KEYS`(84~85행 근처, `reward_ad_granted: ["product", "surface", "locale"]`)와 그 주석을 되돌려 머리 단언이 `REWARD_EVENT_PARAMS` 를 그대로 견주게 한다. 다른 `surface` 줄은 고치지 않는다 |

## 4. 테스트 계획 N절 엔지니어 확인 요청 여덟의 답(S4a)

1. 기본 export 진입점: 1절 「기본 export 진입점」 꼴(`getDrawStore`·`cookies()` 만 `vi.mock`)로 쓴다. 다른 대역이 필요한지는 TASK-0a 기록 (바)를 따른다. deps 를 받는 진입점을 새로 두지 않는다.
2. `OmikujiResult` 는 async 가 아닌 서버 컴포넌트다(TASK-2 범위에 못박았다). `resolveOmikujiResultPage` 가 낸 `found` 요소를 `@testing-library/react` 의 `render` 에 그대로 넘긴다.
3. 광고 모드에서 공통 레이아웃이 광고 스크립트를 넣는지는 TASK-0a 기록 (라)다. S4a 가 본 Source 에서는 넣는 코드를 찾지 못했다. TC-003 은 원문대로 결과 화면 요소만 그린다.
4. 본편 길 이동: 1절 「이동」 대로 `replaceSpy`·`pushSpy`·`location.assign` 을 모두 받는다. 실제 꼴은 TASK-0a 기록 (마)다.
5. 문구 칸 이름: `inkAlt`·`sajuCta`·`saveButton`·`saveDone`·`copyDone`·`shareBoxLabel`·`imageFooter`·`waiting`·`failOffline`·`failServer`·`retry`·`soundToggle` 가 Source `components/omikuji/copy.ts` 에 그 이름 그대로 있다(S4a 확인).
6. `unlock()` 의 소리 없는 재생은 `muted = true` 로 낸다(TASK-1 범위에 못박았다). TC-014 의 「들리는 재생」 판정을 원문대로 쓴다.
7. 지운 문장 글자는 TASK-0a 기록 (나), 수집 항목 절 제목은 (사)다.
8. `seedOmikujiDraw` 는 발급 시각을 `world.clock.now()` 에서 읽는다(S4a 확인). TC-005 를 원문 차례대로 쓴다.
