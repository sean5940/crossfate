# epic-20261102 설계 사본 — 테스트 계획 원문(TC 022~040, 3·4·5·N절)

S4a 생산 세션이 S4b 워커용으로 옮긴 사본이다. S4b 워커는 Product 를 읽지 못한다. 원문과 다르면 원문이 이긴다. 머리말·1절·TC 001~021 은 `context/TASK-0b.md` 에 있다. 출처는 Product `epics/epic-20261102/test-plan.md`(git blob `7f7396f4e79070cde6bd068fd9d4fe2c149505f8`)다.

## 2. 테스트 케이스(원문, TC 022~040)

### TC-epic-20261102-022 메인을 열면 home_view 가 layout dashboard 로 한 번 나가고 다시 열면 한 번 더 나간다
verifies: AC-epic-20261102-019; oracle: widget; observes: EVT-epic-20261102-01

- 전제: GA4 대역(동의 granted). 영어 문맥. React `StrictMode` 로 감싼 경우를 함께 돈다.
- 동작: 로캘 `ko`·`en` 마다 `HomeDashboard` 를 `getHomeMessages(locale)`·`readingCount: 1235` 로 렌더한다. 언마운트하고 다시 마운트한다(새로고침).
- 관측 결과: 로캘마다 첫 마운트 뒤 `home_view` 이벤트가 정확히 1건이고 사용자 정의 매개변수가 `{ layout: 'dashboard' }` 다. `StrictMode` 경우도 1건이다. 다시 마운트한 뒤 누적 2건이다. 다른 이름의 이벤트가 0건이다.

### TC-epic-20261102-023 카드를 누르면 이동 전에 home_card_click 이 그 카드 값으로 한 번 나간다
verifies: AC-epic-20261102-020; oracle: widget; observes: EVT-epic-20261102-02

- 전제: GA4 대역(동의 granted, `callbackDelayMs: 0`). `location.assign` 기록. 대역 호출과 이동을 한 배열에 차례로 쌓는다.
- 동작: 한국어 `HomeDashboard` 를 렌더하고 `01.card_personal`·`01.card_group`·`01.card_match` 를 하나씩 누른다(누를 때마다 기록을 비운다). 따로 `01.card_match` 를 Ctrl 을 누른 채 누른다.
- 관측 결과: 누를 때마다 `home_card_click` 이 1건이고 `card` 가 각각 `personal`·`group`·`match` 다. 그 이벤트 기록이 `location.assign` 기록보다 앞이고 `location.assign` 은 1번, 인자가 `homeCardHref(card, 'ko')` 다. `event_timeout` 이 `ANALYTICS_HANDOFF_TIMEOUT_MS`(300)이고 `transport_type` 이 `'beacon'` 이다. Ctrl 누름은 `location.assign` 을 부르지 않는다(브라우저 기본 동작에 맡긴다).

### TC-epic-20261102-024 결제 화면을 열면 checkout_view 가 그 상품 값으로 한 번 나간다
verifies: AC-epic-20261102-021; oracle: widget; observes: EVT-epic-20261102-03

- 전제: GA4 대역(동의 granted). 1절 「결제 흐름」 진입점.
- 동작: luck-deep·match-deep 각각 새로 렌더한다. `04.notice_toggle` 을 펼치고 접는다.
- 관측 결과: 상품마다 `checkout_view` 가 정확히 1건이고 `product` 가 그 상품이다. 접힘을 펼치고 접어도 늘지 않는다. `purchase_button_click`·`home_*` 이벤트가 0건이다.

### TC-epic-20261102-025 동의를 거쳐 결제창이 열릴 때만 purchase_button_click 이 결제창 요청보다 먼저 나간다
verifies: AC-epic-20261102-022; oracle: widget; observes: EVT-epic-20261102-04

- 전제: GA4 대역(동의 granted, `callbackDelayMs: 0`). 1절 「결제 흐름」 진입점, `opener` 는 `{ kind: 'paid', paymentId }` 를 낸다. 대역 호출과 `opener.open` 을 한 배열에 차례로 쌓는다. 따로 서버 시작이 오류를 내는 경우(`start` 가 rejected 를 내도록 저장소가 그 구매를 거절하는 상태, ADR-0012 `checkoutStartOutcomeOfResult`)를 둔다.
- 동작: luck-deep·match-deep 각각 동의 칸을 비운 채 결제 버튼을 누르고, 동의 칸을 체크한 뒤 결제 버튼을 누른다. 서버 시작 오류 경우도 체크 뒤 누른다.
- 관측 결과: 비운 누름 뒤 `purchase_button_click` 이 0건이고 `opener.open` 이 0번이다. 체크 뒤 누름에서 `purchase_button_click` 이 1건, `product` 가 그 상품이고 그 기록이 `opener.open` 기록보다 앞이며 `opener.open` 이 1번이다. 서버 시작 오류 경우는 `purchase_button_click` 이 0건이고 `opener.open` 이 0번이다.

### TC-epic-20261102-026 이벤트 매개변수와 수집 요청 전체에 허용 셋 밖의 값과 생년월일·아이디가 없다
verifies: AC-epic-20261102-023; oracle: widget

- 전제: 생년월일 픽스처로 `submitBirthForm({ locale: 'ko', start: 'match', birth })` 를 불러 결과 아이디 RID 를 얻는다. 궁합 아이디 MID 는 기존 궁합 만들기 시험 도움(ADR-0014 `createMatchForTest`)으로 얻는다. jsdom 주소를 `https://crossfate.app/result/<RID>?start=match`, `document.referrer` 를 `https://crossfate.app/match/<MID>` 로 두고 `document.title` 에 생년월일 문자열을 넣는다. GA4 대역(동의 granted). `AnalyticsLoader` 를 `measurementId: 'G-TEST1234'`·`siteOrigin: 'https://crossfate.app'` 로 렌더해 config 호출과 넣은 `script` 요소를 기록한다.
- 동작: TC-epic-20261102-022~025 의 흐름(메인 렌더, 카드 셋 누름, 결제 화면 렌더, 동의 뒤 결제 버튼 누름)을 이 주소에서 돈다. 결제창 대역 인자의 결제 아이디(주문 아이디) OID 를 기록한다. 대역 호출 전부와 `script` 요소의 `src` 를 `JSON.stringify` 로 이은 문자열 S 를 만든다. 따로 `sanitizePageUrl` 을 `https://crossfate.app/result/abc?x=1#y`·`https://crossfate.app/en/match/m1`·`https://other.example/p?q=1`·`''` 로 부른다.
- 관측 결과: 이벤트마다 사용자 정의 매개변수 키가 `ANALYTICS_EVENT_PARAMS` 의 그 이벤트 키 하나뿐이고 모두 `layout`·`card`·`product` 가운데 하나다. S 에 `1990-05-17`·`19900517`·`1990.05.17`·`08:30`·`Seoul`·RID·MID·OID 가 0번 나온다. config 호출의 `send_page_view` 가 false 이고 `page_location` 이 `https://crossfate.app/result/_` 다. `sanitizePageUrl` 결과는 `https://crossfate.app/result/_`, `https://crossfate.app/en/match/_`, `https://other.example/`, `''` 다. 대조로 RID·MID 가 jsdom 주소와 `document.referrer` 에 실제로 있는지 먼저 단언한다(값이 비어 거짓 통과하는 일을 막는다).

### TC-epic-20261102-027 GA4 가 막혀도 카드 이동과 결제창 열기가 이어지고 잡히지 않은 오류가 없다
verifies: AC-epic-20261102-024; oracle: widget

- 전제: 경우 셋. (가) 측정 아이디 없음: `window.gtag` 가 없다. (나) GA4 차단: `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: null })`(콜백을 부르지 않는다). (다) gtag 가 부를 때마다 throw 하는 대역. `window` 의 `error`·`unhandledrejection` 리스너와 `console.error` 로 잡히지 않은 오류를 센다. `location.assign` 기록. 1절 「결제 흐름」 진입점.
- 동작: 경우마다 한국어 `HomeDashboard` 의 `01.card_group` 을 누르고, (나)는 `vi.advanceTimersByTime(ANALYTICS_HANDOFF_TIMEOUT_MS)` 로 시간을 옮긴다(이 TC 만 타이머 대역을 쓴다). 경우마다 luck-deep 결제 화면에서 동의 칸을 체크하고 결제 버튼을 누른다(필요하면 같은 만큼 옮긴다).
- 관측 결과: 세 경우 모두 `location.assign` 이 `homeCardHref('group', 'ko')` 로 1번 불리고 `opener.open` 이 1번 불린다. (가)·(다)는 시간을 옮기지 않아도 바로 불린다. (나)는 옮기기 전에는 0번, 300ms 를 옮긴 뒤 1번이고 더 옮겨도 1번이다. 잡히지 않은 오류 수가 0 이다.

### TC-epic-20261102-028 판정 기간 동안 결제 전 안내를 보지 못했다는 환불 다툼 문의가 0건이다
verifies: AC-epic-20261102-026; oracle: device_manual

- 전제: 이 에픽이 운영에 배포됐고 배포 체크리스트(ADR-0025 6절)에 D 가 있으며 판정 기간이 끝났다(hypothesis 3절).
- 동작: 서명자가 배포 체크리스트의 「환불 다툼 문의 주간 기록」·「접힘 되돌림(F)」·「판정 기간 끝 문의 합계」 항목을 연다.
- 관측 결과: D 부터 판정 기간 끝까지 빈 주 없이 주마다 줄이 있고 각 줄에 그 주 해당 문의 수가 숫자로 있다. 「판정 기간 끝 문의 합계」 항목에 D·끝 날짜·합계가 있고 합계가 주별 수의 합과 같으며 0 이다. 「접힘 되돌림(F)」 이 해당 없음이다. 애매한 문의 요지가 있으면 그 문의가 셈에 들었는지 함께 적혀 있다. 서명에 체크리스트 위치, D, 끝 날짜, 합계를 적는다.

### TC-epic-20261102-030 저장된 선택이 없으면 메인·결제 화면에 설명·처리방침 링크·같은 꼴 두 버튼을 담은 배너가 보이고 Tab 으로 닿는다
verifies: AC-epic-20261102-027; oracle: widget

- 전제: 1절 「동의 문맥」, `initialConsent: null`, `document.cookie` 비어 있음. 영어 문맥. 결과 수 원천 (가) `{ personal: 300, match: 0 }`. `@testing-library/user-event`.
- 동작: `renderWithConsent` 로 (1) `homePageElement('ko')`, (2) `homePageElement('en')`, (3) 1절 「결제 흐름」 진입점의 luck-deep 결제 화면을 각각 새로 렌더한다. 렌더마다 `05.banner` 안에서 문서 처음부터 Tab 을 눌러 포커스가 `05.privacy_link` → `05.accept_button` → `05.reject_button` 으로 가는지 본다(배너 앞 요소들은 Tab 으로 지나간다).
- 관측 결과: 렌더마다 `05.banner` 가 하나 있고 `section` 이며 `aria-label` 이 그 로캘 `regionLabel` 이다. `05.banner_text` 텍스트가 그 로캘 `CONSENT_MESSAGES_*.text` 와 같고 비어 있지 않다. `05.privacy_link` 가 `a` 이고 `href` 가 `privacyGa4Href(locale)` 이며 `#google-analytics` 로 끝나고(`ko` 는 `/en/` 이 없고 `en` 은 `/en/` 으로 시작한다) 텍스트가 `privacyLink` 다. `05.accept_button`·`05.reject_button` 이 둘 다 `button` 이고 텍스트가 `accept`·`reject` 이며 `class` 값이 서로 같고 `data-sdlc-consent` 가 각각 `accept`·`reject` 다. 셋이 이 문서 순서이고 `05.banner` 가 `main` 보다 뒤다. 배너가 뜬 뒤 `document.activeElement` 가 배너 안 요소가 아니다(포커스를 옮기지 않는다). Tab 으로 세 요소에 차례로 포커스가 가고 셋 모두 `tabIndex` 가 음수가 아니다. 포커스 표시가 실제로 보이는지는 TC-epic-20261102-037 이 본다.

### TC-epic-20261102-031 고르기 전과 거부 뒤에는 GA4 요청과 GA4 쿠키가 0이다
verifies: AC-epic-20261102-028; oracle: widget

- 전제: 1절 「동의 문맥」, `initialConsent: null`. 1절 「이동」 기록. 대조로 같은 파일의 앞 TC 에서 허용한 문맥의 (ㄱ) 1·`home_view` 1건을 단언해 둔다.
- 동작: `homePageElement('ko')` 를 렌더하고 `01.card_personal` 을 누른다(`location.assign` 은 기록만 한다). 새 문서처럼 `resetAnalyticsForTest()`·`resetConsentForTest()` 뒤 `birthPageElement('ko')` 를 렌더한다. 거기서 `05.reject_button` 을 누른다. 다시 새 문서처럼 초기화하고 `initialConsent: readAnalyticsConsent(document.cookie)` 로 `homePageElement('ko')` 와 luck-deep 결제 화면을 렌더한다.
- 관측 결과: 전 과정에서 1절 「동의 문맥」 의 (ㄱ)·(ㄴ)·(ㄷ) 합이 0 이고 `window.gtag` 와 `window.dataLayer` 가 정의되지 않았으며 `gaCookieNames(document.cookie)` 가 빈 목록이다. 거부 뒤 `readAnalyticsConsent(document.cookie)` 가 `'denied'` 이고 다시 연 두 화면에 `05.banner` 가 없다. 카드 누름은 `location.assign` 을 1번 부른다. 실제 gtag.js 가 만드는 `_ga` 쿠키는 jsdom 에서 생기지 않으므로 실제 브라우저의 쿠키 0 은 TC-epic-20261102-037 이 본다.

### TC-epic-20261102-032 허용하면 문서를 다시 받지 않고 배너가 닫히며 지금 화면의 보기 이벤트가 한 번 나간다
verifies: AC-epic-20261102-029; oracle: widget; observes: EVT-epic-20261102-01, EVT-epic-20261102-03

- 전제: 1절 「동의 문맥」, `initialConsent: null`. `window.location.assign`·`window.location.reload`·`window.location.replace` 를 기록 대역으로 둔다. 결과 수 원천 (가).
- 동작: `homePageElement('ko')` 를 렌더한다. 허용 전 (ㄱ)·(ㄴ)이 0 인지 본다. `05.accept_button` 을 누른다. 새 문서처럼 초기화하고 luck-deep 결제 화면을 렌더해 같은 일을 한다.
- 관측 결과: 허용 전에는 (ㄱ)·(ㄴ)이 0 이다. 누른 뒤 `05.banner` 가 없고, `location.assign`·`reload`·`replace` 호출이 0 이며, (ㄱ)이 1 이고 그 `src` 가 `id=G-TEST1234` 를 담는다. 메인에서는 `home_view` 가 정확히 1건이고 그 매개변수의 `layout` 이 `dashboard` 이며 다른 사용자 정의 매개변수가 없다. config 항목의 매개변수에 `send_page_view: false` 가 있다. 결제 화면에서는 `checkout_view` 가 정확히 1건이고 `product` 가 `luck-deep` 다. 쿠키 `analytics_consent` 가 `granted` 다. 처음 뜬 배너를 버튼으로 닫았으므로 닫힌 뒤 `document.activeElement` 가 `main` 이다(ADR-0024 2.2 포커스 돌려주기).

### TC-epic-20261102-033 고른 뒤 다시 열면 배너 없이 저장된 선택을 따르고 선택 쿠키는 180일이다
verifies: AC-epic-20261102-030; oracle: widget

- 전제: 1절 「동의 문맥」. `next/headers` 의 `cookies()` 를 모듈 대체해 정해진 요청 쿠키를 내게 한다.
- 동작: (1) 새 문서에서 `05.accept_button` 을 누른 뒤 남은 `document.cookie` 를 기록한다. 새 문서처럼 초기화하고 그 쿠키를 요청 쿠키로 둔 채 `readConsentFromRequest()` 를 부르고, 그 값으로 `renderToString(renderWithConsent(homePageElement('ko')))` 의 HTML 을 만든 뒤 같은 요소를 jsdom 에 렌더한다. (2) 같은 일을 거부로 한다. 따로 `consentCookieString('granted', true)`·`('denied', false)` 를 부른다.
- 관측 결과: (1) `readConsentFromRequest()` 가 `'granted'` 이고 서버 HTML 에 `ux.epic_20261102.05.banner` 가 없으며 jsdom 렌더 뒤에도 `05.banner` 가 없고 `home_view` 가 1건, (ㄱ)이 1 이다. (2) `'denied'` 이고 서버 HTML·렌더 모두 배너가 없으며 (ㄱ)·(ㄴ)·(ㄷ) 합이 0 이다. `consentCookieString('granted', true)` 가 `analytics_consent=granted; Path=/; Max-Age=15552000; SameSite=Lax; Secure` 이고 `('denied', false)` 가 `Secure` 없이 같은 꼴이다. `ANALYTICS_CONSENT_MAX_AGE_S` 가 15,552,000 이다.

### TC-epic-20261102-034 선택을 저장할 수 없는 브라우저에서는 그 페이지에서만 따르고 다음 화면에서 다시 묻는다
verifies: AC-epic-20261102-031; oracle: widget; observes: EVT-epic-20261102-01

- 전제: 1절 「동의 문맥」, `initialConsent: null`. `document.cookie` 쓰기를 버리는 대역(`Object.defineProperty` 로 setter 를 바꾼다)과 `localStorage.setItem`·`sessionStorage.setItem` 이 throw 하는 대역을 둔다.
- 동작: `homePageElement('ko')` 를 렌더하고 `05.accept_button` 을 누른다. 경우 (가) 클라이언트 이동: `history.pushState(null, '', '/birth')` 뒤 같은 `ConsentProvider` 안에서 `birthPageElement('ko')` 로 바꿔 그린다. 경우 (나) 문서 이동: `01.card_personal` 을 누르고 새 문서처럼 초기화한 뒤(쓰기 막음은 그대로) `birthPageElement('ko')` 를 렌더한다. 두 경우 모두 다음 화면에서 `05.accept_button` 을 다시 누른다. 따로 `setConsent('granted')` 의 반환값을 본다.
- 관측 결과: `setConsent('granted')` 가 `{ persisted: false }` 다. 첫 허용 뒤 메인에서 `home_view` 가 1건이다. (가) 이동 뒤 `05.banner` 가 다시 보이고 `window['ga-disable-G-TEST1234']` 가 true 이며, 다시 허용하기 전까지 (ㄴ)의 `event` 항목 수와 (ㄷ)이 늘지 않는다. (나) 새 문서에서 `05.banner` 가 보이고 다시 허용하기 전까지 (ㄱ)·(ㄴ)·(ㄷ) 합이 0 이다. 두 경우 모두 다시 허용하면 배너가 닫히고 `ga-disable` 표지가 꺼진다(가) 또는 (ㄱ)이 1 이 된다(나). 웹 저장소 쓰기 시도가 throw 해도 잡히지 않은 오류가 0 이다.

### TC-epic-20261102-035 쿠키 설정에서 거부로 바꾸면 GA4 쿠키가 지워지고 수집이 멈추며 결제 화면에도 쿠키 설정이 있다
verifies: AC-epic-20261102-032; oracle: widget

- 전제: 1절 「동의 문맥」, jsdom 주소 `https://crossfate.app/`, `document.cookie` 에 `analytics_consent=granted` 와 `_ga=GA1.1.111.222; Path=/`·`_ga=GA1.1.111.222; Domain=crossfate.app; Path=/`·`_ga_TEST1234=GS1.1.333; Domain=crossfate.app; Path=/` 를 넣는다. `initialConsent: 'granted'`. 1절 「이동」 기록.
- 동작: `homePageElement('ko')` 를 렌더해 `home_view` 1건과 (ㄱ) 1을 확인한다. 바닥의 `05.cookie_settings` 를 누르고 다시 열린 배너에서 `05.reject_button` 을 누른다. 같은 렌더에서 `01.card_group` 을 누른다. 새 문서처럼 초기화하고(쿠키는 그대로) luck-deep 결제 화면을 렌더한 뒤 그 화면의 `05.cookie_settings` 를 누른다. 따로 `privacyPageElement('ko')` 를 렌더해 `06.cookie_settings_link` 를 누른다.
- 관측 결과: 쿠키 설정을 누르기 전 배너가 없고 누른 뒤 `05.banner` 가 보인다. 거부 뒤 `gaCookieNames(document.cookie)` 가 빈 목록이고 `readAnalyticsConsent(document.cookie)` 가 `'denied'` 이며 `window['ga-disable-G-TEST1234']` 가 true 다. 거부 뒤 카드 누름까지 (ㄴ)의 `event` 항목 수와 (ㄷ)이 거부 직전 값에서 늘지 않고 `location.assign` 은 1번 불린다. 배너가 닫힌 뒤 `document.activeElement` 가 `05.cookie_settings` 다. 결제 화면 렌더에 `05.cookie_settings` 가 하나 있고 `ux.open_to_unlock.04.pay_button` 보다 문서 순서 뒤이며 누르면 `05.banner` 가 보이고, 새 문서 동안 (ㄱ)·(ㄴ)·(ㄷ) 합이 0 이다. 처리방침의 `06.cookie_settings_link` 를 누르면 `05.banner` 가 보인다.

### TC-epic-20261102-036 배너가 떠 있어도 결제 버튼 앞 두 요소의 이웃 관계가 그대로이고 띠 높이만큼 끝 여백이 생긴다
verifies: AC-epic-20261102-033; oracle: widget

- 전제: 1절 「동의 문맥」, `initialConsent: null`. `ResizeObserver` 대역은 관찰한 요소에 높이 180 을 알리는 콜백을 바로 부른다. 결과 수 원천 (가).
- 동작: `homePageElement('ko')` 와 luck-deep 결제 화면을 각각 렌더한다. 결제 화면에서 `05.accept_button` 을 누른다. 전역 CSS 파일(루트 레이아웃이 불러오는 파일, N절 2)을 문자열로 읽는다.
- 관측 결과: 배너가 떠 있는 동안 `document.documentElement.style.getPropertyValue('--consent-banner-h')` 가 `180px` 이고, 닫힌 뒤 빈 값이다. 전역 CSS 에 `scroll-padding-bottom: var(--consent-banner-h` 와 `padding-bottom: var(--consent-banner-h` 가 있다. 메인의 세 카드와 결제 화면의 `04.restriction_sentence`·`consent_label`·`pay_button` 이 모두 `05.banner` 의 자손이 아니고 문서 순서에서 배너보다 앞이다. 결제 화면에서 `pay_button.previousElementSibling` 이 `consent_label`, `consent_label.previousElementSibling` 이 `restriction_sentence` 다(TC-epic-20261102-013 의 단언이 배너가 있어도 선다). `05.banner` 에 `aria-modal` 이 없고 `role` 이 `dialog` 가 아니며 `document.body` 의 `overflow` 가 `hidden` 이 아니다. 실제 배치에서 가리지 않는지는 TC-epic-20261102-037 이 본다.

### TC-epic-20261102-037 실제 브라우저에서 배너가 카드·결제 영역을 가리지 않고 포커스가 보이며 고르기 전·거부 뒤 GA4 요청과 _ga 쿠키가 0이다
verifies: AC-epic-20261102-033, AC-epic-20261102-027, AC-epic-20261102-028; oracle: device_manual

- 전제: 이 에픽 코드가 든 시험 빌드. 빌드 환경에 GA4 시험 속성의 측정 ID 를 넣는다(ADR-0025 배포 전 확인 3의 시험 빌드와 같아도 된다). Chrome(Playwright 로 열어도 된다). 폭 375px(높이 812)와 1280px(높이 720) 두 창. 영어가 켜진 서버.
- 동작: 폭마다 저장된 선택이 없는 새 브라우저 문맥으로 `/`·`/en`·luck-deep 결제 화면을 연다. 배너가 뜬 채 메인의 카드마다, 결제 화면의 `04.restriction_sentence`·`ux.open_to_unlock.04.consent_label`·`.pay_button` 마다 `scrollIntoView({ block: 'end' })` 하고 그 요소 경계 상자 가운데 점의 `document.elementFromPoint` 를 읽는다. 375px 에서 `document.documentElement.scrollWidth` 와 `innerWidth` 를 읽는다. 마우스 없이 Tab 으로 배너의 처리방침 링크·허용·거부 버튼에 차례로 포커스를 옮기며 찍는다. 그동안 개발자 도구 네트워크 기록과 쿠키 목록을 본다. 메인에서 카드를 눌러 생년월일 입력까지 간 뒤 거부를 누르고 메인과 luck-deep 결제 화면을 다시 연다. 대조로 다른 새 문맥에서 허용을 눌러 gtag.js 요청과 `_ga` 쿠키가 생기는지 본다.
- 관측 결과: 요소마다 `elementFromPoint` 결과가 그 요소 자신이거나 그 자손이다. 375px 에서 `scrollWidth <= innerWidth` 다. 링크와 두 버튼이 포커스를 받을 때마다 포커스 고리가 눈에 보인다(스크린샷). 고르기 전부터 거부 뒤 다시 연 화면까지 `googletagmanager.com`·`google-analytics.com`·`analytics.google.com` 으로 가는 요청이 0건이고 이름이 `_ga` 로 시작하는 쿠키가 0개다. 대조 문맥에서는 허용 뒤 gtag.js 요청이 1건 이상 있고 `_ga` 쿠키가 생긴다. 서명에 빌드 커밋, 브라우저 판, 두 폭, 화면마다 결과와 스크린샷 위치, 네트워크 기록 요약을 적는다.

### TC-epic-20261102-038 배너를 고르지 않은 채 카드 이동과 결제창 열기가 되고 GA4 요청은 0이다
verifies: AC-epic-20261102-034; oracle: widget

- 전제: 1절 「동의 문맥」, `initialConsent: null`. 1절 「이동」 기록과 「결제 흐름」 진입점(`opener` 는 `{ kind: 'paid', paymentId }`). 실제 타이머.
- 동작: 배너가 떠 있는 메인에서 배너를 건드리지 않고 `01.card_group` 을 누른다. 새 문서처럼 초기화하고 luck-deep 결제 화면에서 배너를 건드리지 않고 `consent_checkbox` 를 체크한 뒤 결제 버튼을 누른다.
- 관측 결과: 카드 누름 직후(타이머를 기다리지 않고) `location.assign` 이 `homeCardHref('group', 'ko')` 로 1번 불린다. 결제 버튼 누름 뒤 `opener.open` 이 1번 불린다. 두 경우 모두 `05.banner` 는 그대로 떠 있고 (ㄱ)·(ㄴ)·(ㄷ) 합이 0 이며 잡히지 않은 오류가 0 이다.

### TC-epic-20261102-039 처리방침에 GA4 항목 다섯과 개정 시행일이 있고 배너 링크가 그 자리로 연다
verifies: AC-epic-20261102-035; oracle: integration

- 전제: 영어 문맥.
- 동작: 로캘 `ko`·`en` 마다 `privacyPageElement(locale)` 를 렌더한다. `privacyGa4Href(locale)` 의 경로 부분이 그 처리방침 route 경로와 같은지 본다. 따로 `formatEffectiveDate('2026-11-16', 'ko', getPrivacyGa4Messages('ko').effectiveDateTemplate)` 와 `en` 판을 부른다.
- 관측 결과: 렌더마다 `06.ga4_section` 이 하나 있고 그 안에 `06.ga4_heading`(`h2`, `id="google-analytics"`, `tabindex="-1"`)이 있으며 `privacyGa4Href(locale)` 의 해시가 `#google-analytics` 다. `06.effective_date` 텍스트가 `formatEffectiveDate(PRIVACY_GA4_EFFECTIVE_DATE, locale, …)` 와 같고 `PRIVACY_GA4_EFFECTIVE_DATE` 가 `^\d{4}-\d{2}-\d{2}$` 꼴이다. `06.processed_items`·`06.purpose`·`06.retention`·`06.transfer`·`06.withdrawal` 이 이 차례로 있고 각각 앞에 `h3` 소제목이 있으며 텍스트가 `getPrivacyGa4Messages(locale)` 의 그 값과 같고 비어 있지 않다. `06.transfer` 가 `dl` 이고 그 안에 `06.transfer_recipient`·`06.transfer_country`·`06.transfer_items`·`06.transfer_method` 가 모두 `dd` 이며 비어 있지 않다. `06.withdrawal_text` 텍스트가 그 로캘 쿠키 설정 이름(`getConsentMessages(locale).cookieSettings` 의 글이나 `cookieSettingsLink`)을 담고, `06.withdrawal` 안에 `06.cookie_settings_link`(`button`)가 있다. 형식 함수 결과는 `개정 시행일: 2026년 11월 16일`·`Effective date of this revision: November 16, 2026` 이다. `ko` 와 `en` 렌더의 `06.ga4_section` 텍스트가 서로 다르다(로캘 말로 쓰였다).

### TC-epic-20261102-040 처리방침의 GA4 항목 밖 본문은 바뀌기 전 렌더와 같고 보유 기간은 GA4 설정 상수와 같다
verifies: AC-epic-20261102-036; oracle: golden

- 전제: 골든 `privacy-page.<locale>.json`. 영어 문맥. 골든 본문 텍스트가 비어 있지 않고 `Google Analytics` 를 담지 않는지 먼저 단언한다(바뀐 판에서 뽑은 골든을 막는다).
- 동작: 로캘마다 `privacyPageElement(locale)` 를 렌더하고 `main` 의 복제본에서 `06.ga4_section` 요소를 지운 뒤 텍스트(공백을 접은 값)를 뽑는다. `06.retention` 텍스트를 읽는다. 따로 `formatRetention(locale)` 와 `formatRetention(locale, 3)` 을 부른다.
- 관측 결과: 로캘마다 지운 뒤 텍스트가 골든 본문과 글자 그대로 같다(절 번호를 이을 때 GA4 절 제목 앞 번호는 그 절 안이라 지워진다). `GA4_DATA_RETENTION_MONTHS` 가 14 이고, `06.retention` 텍스트가 `formatRetention(locale)` 를 담으며 그 안에 숫자 `14` 가 있고, `formatRetention(locale, 3)` 은 `3` 을 담고 `14` 를 담지 않는다(문구가 상수에서 나온다). GA4 속성에 실제로 설정된 보존 기간이 이 상수와 같은지는 ADR-0025 배포 전 확인 1 의 운영자 기록이 본다(N절 9).

## 3. 비기능 검증(원문)

NFR 은 TC, CI 체크(CIC), 수동 검증 가운데 하나로 덮는다. 수동이면 PRD 의 그 NFR 링크 줄에 `verification: manual` 과 `verification-reason` 을 적는다.

- NFR-epic-20261102-01 은 아래 TC 가 `verifies` 로 잇는다. 인수 테스트 경로 아래 있어 ADR-0003 7절의 CIC-0002(비필수 acceptance job)에서 돈다(ADR-0025 7절).
- NFR-epic-20261102-02 는 PRD 링크 줄에 `verification: manual` 과 사유가 있다. 그 AC(AC-epic-20261102-026)는 TC-epic-20261102-028 의 운영 서명으로 덮는다. 서명은 판정 기간 끝 뒤에야 남길 수 있어 그때까지 S5 는 사람이 만든 면제(WVR)로 넘긴다.

### TC-epic-20261102-029 결과 수 조회가 더하는 메인 렌더 시간 중앙값이 100ms 이하다
verifies: NFR-epic-20261102-01, AC-epic-20261102-025; oracle: integration

- 측정 방법: 같은 프로세스에서 `sqliteD1()` 에 개인 결과 1,000건을 넣고 원천 (라)를 쓴다. 판 A(결과 수를 보이는 판, `HOME_READING_COUNT` 없음)와 판 B(`vi.stubEnv('HOME_READING_COUNT', 'off')`)를 번갈아 각각 30번 잰다. 한 번은 `resetReadingCountCache()` 뒤 `performance.now()` 로 `homePageElement('ko')` 를 만들어 HTML 로 렌더할 때까지의 시간이다(캐시가 맞지 않는 가장 나쁜 경우를 매번 잰다). 재기 전에 두 판을 한 번씩 버리는 렌더로 데운다. `메인 렌더 중앙값: A=<ms> B=<ms> 차=<ms>` 한 줄을 출력한다. 대조로 판 A 렌더에 `01.reading_count` 가 있고 `1,000` 을 담는지, 판 B 렌더에 `01.reading_count` 가 없고 원천 호출 수가 0 인지 먼저 단언한다(두 판이 실제로 다른지 확인).
- 기준값: 중앙값(A) − 중앙값(B) ≤ 100ms. 실행기 속도로 흔들리면 기준값을 늘리지 않고 S5 가 flaky 로 판정한다(ADR-0025 7절).

## 4. 실행 환경(원문)

- 테스트 루트: widget·golden TC 는 `test/acceptance/epic-20261102/`, integration TC 는 `integration_test/acceptance/epic-20261102/` 에 둔다. 골든 파일은 `test/acceptance/epic-20261102/__golden__/` 에 둔다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0025 7절이 가리키는 CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)이 돈다. CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다.
- 실행기: vitest. widget·golden TC 파일은 머리에 `// @vitest-environment jsdom` 을, integration TC 파일은 `// @vitest-environment node` 를 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다. 페이지 진입점 HTML 은 `react-dom/server` 로 만든다(안에 async 서버 컴포넌트가 있으면 스트리밍 렌더).
- 시간대: 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다.
- 환경 값: `GA4_MEASUREMENT_ID`·`HOME_READING_COUNT`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES` 를 job 환경에 넣지 않는다(ADR-0025 7절 전제). 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘기고, 결과 수 끄기는 TC-epic-20261102-029 만 `vi.stubEnv` 로 걸고 끝에서 되돌린다.
- 분석 동의 TC(030~036·038)는 jsdom 주소를 `https://crossfate.app/...` 로 두어 `Domain=crossfate.app` 쿠키와 `Secure` 판정이 서게 한다. 테스트 파일마다 끝에서 `document.cookie` 의 모든 쿠키를 지우고 `resetAnalyticsForTest()`·`resetConsentForTest()` 를 부른다. 「새 문서처럼 초기화」 는 이 두 함수를 부르고 렌더를 언마운트한 뒤 `document.head` 에서 gtag `script` 요소를 지우고 `window.gtag`·`window.dataLayer`·`ga-disable-*` 를 지우는 것이다(쿠키는 남긴다). TC-epic-20261102-037 은 GA4 시험 속성 측정 ID 를 넣은 시험 빌드에서만 하고 운영 속성 ID 를 쓰지 않는다.
- 시험 DB: TC-epic-20261102-004·006·008·009·012·026·029 는 기존 대역 `sqliteD1()` 을, TC-epic-20261102-008 은 임시 디렉터리 파일 구현도 쓴다. 다른 TC 는 메모리 구현이나 원천 대역이다.
- 결과 소유 쿠키의 HMAC 키는 기존 시험이 쓰는 시험 값 방식을 따른다. 운영 키나 새 CI 환경 값을 쓰지 않는다.
- 도구 판: Node, vitest, React Testing Library, `@testing-library/user-event`, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. TC-epic-20261102-007 은 개발 서버와 Chrome(Playwright 로 열어도 된다)으로, TC-epic-20261102-037 은 GA4 시험 속성 측정 ID 를 넣은 시험 빌드와 Chrome 으로, TC-epic-20261102-021 은 S5 시험 대상 커밋의 로컬 실행과 Product 저장소 git 으로, TC-epic-20261102-028 은 배포 체크리스트로 확인한다.
- 외부 호출: GA4·결제 대행사·운영 저장소에 닿지 않는다. 자동 TC 는 실제 gtag.js 를 불러오지 않고(측정 아이디가 없거나 대역) 결제창은 `PaymentWindowOpener` 대역이다. 그 밖의 네트워크 호출은 막는다.

## 5. 회귀 보존(원문)

- open-to-unlock 결제 화면 인수 시험(TC-open-to-unlock-050·051·053·059): REQ-epic-20261102-015 대로 이 에픽 접힘 구현과 같은 PR 에서 고친다(ADR-0023 2.4). 050 의 「`withdrawal_notice` 텍스트가 청약철회 안내 전체와 같다」 는 `withdrawal_notice` 와 `04.restriction_sentence` 를 공백 하나로 이은 값으로 대조하고, 「열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다」 를 담는지는 `04.restriction_sentence` 에서 본다. 051 의 다섯 요소 문서 순서와 053 의 고지 위치(`withdrawal_notice` 뒤·`consent_label` 앞)는 새 배치에서도 그대로 서므로 단언을 바꾸지 않는다. 059 의 숨은 값 금지·속성 넘김은 그대로다. 고친 묶음에 제한 사실 문장이 접힘 밖에 보이는지 보는 검사를 더한다(TC-epic-20261102-021).
- global-launch 결제 흐름 시험(`checkoutFlowScreenElement` 를 쓰는 TC, ADR-0012): 결제 시작·결제창 대역 호출 수와 진행·실패·거절 표시 단언은 그대로 서야 한다. 이 에픽은 `CheckoutOpenStepBlock` 의 `payButtonAddon`·`afterPayButton`·`paySlot`(ADR-0012 6절) 동작을 바꾸지 않는다(N절 1).
- fortune-calendar 결과 화면 그룹 자리 시험(`ux.fortune_calendar.05.*`): 시작 표시가 없으면 결과 화면은 이 에픽 전 그대로다(ADR-0023 2.3). 그 시험의 Key·문구·동작 단언은 바꾸지 않는다.
- 메인 페이지 기존 시험(seo-geo-aeo 메타·JSON-LD·대표 주소, ADR-0009·0021): 바뀌지 않아야 한다. 「무료로 내 운세 보기」 버튼을 찾는 기존 시험이 있으면 그 단언만 `01.card_personal` 로 옮기고 행선지(`/birth`) 단언은 그대로 둔다.
- 생년월일 입력·제출 기존 시험: 시작 인자가 없을 때 화면·제출 결과 주소·저장 꼴이 그대로여야 한다(REQ-epic-20261102-003, ADR-0023 2.3).
- 결과 지우기 시험(ADR-0018): 결과 행을 지우는 동작은 그대로다. TC-epic-20261102-008 이 그 동작에 기대어 지운 결과를 뺀다.
- 약관·환불 정책 페이지 시험: 본문은 그대로다(REQ-epic-20261102-013). TC-epic-20261102-018 이 골든으로 함께 본다.
- 개인정보처리방침 기존 시험(ADR-0020): GA4 항목 밖 본문 단언은 그대로 서야 한다. 본문 전체 텍스트를 글자 그대로 대조하는 기존 시험이 있으면 그 단언만 `06.ga4_section` 을 뺀 텍스트로 옮기고 기대값은 바꾸지 않는다(TC-epic-20261102-040 과 같은 규칙).
- 루트 레이아웃을 쓰는 기존 페이지 시험: 레이아웃에 `ConsentProvider`·`CookieSettingsButton`·배너가 더해진다(ADR-0024 2.2). 기존 시험이 페이지 진입점(레이아웃 밖)을 렌더하면 영향이 없다. 레이아웃까지 렌더하거나 페이지 전체 텍스트·링크 수를 세는 기존 시험이 있으면 배너·쿠키 설정 요소를 뺀 뒤 기존 기대값 그대로 대조한다. Cloudflare Web Analytics 비콘(쿠키 없는 기존 분석)은 이 에픽이 바꾸지 않는다.

## N. Notes(원문, 2~3·6·9·10 만 옮김)

2. ADR 6절에 없거나 어긋나 S4a TASK-0a 가 확인해 ADR N절에 적어야 TC 가 끝까지 닿는 것(엔지니어 확인 요청, 제안 표지 `[S3]`):
   - ADR-0023 6절 `CheckoutOpenStepBlockProps` 에 ADR-0012 가 더한 `payButtonAddon`·`afterPayButton`·`paySlot` 이 없다. TC-epic-20261102-013·020 은 그 셋이 남아 진행 표시가 버튼 안, 실패 표시가 버튼 뒤라고 본다. 선택지: ADR-0023 6절 props 에 셋을 다시 적는다 / 뺐다면 진행·실패 표시 자리를 6절에 적는다. 앞쪽을 권한다.
   - 결제 버튼을 누르는 TC(019·020·024·025·027)는 ADR-0012 `checkoutFlowScreenElement` 를 쓴다. ADR-0024 6절은 `checkout_view`·`openCheckoutWithTracking` 을 「기존 결제 화면 컴포넌트」·「기존 결제창을 여는 클라이언트 코드」 에 단다고만 적었다. 그 진입점이 운영과 같은 `CheckoutPayFlow` 를 그리고 `opener.open` 을 `openCheckoutWithTracking` 으로 감싼 채 부르는지 ADR-0024 6절이나 N절에 적어 달라. 다른 진입점을 새로 두면 이 TC 들의 진입점 이름만 바꾼다.
   - `checkout_view` 를 내는 자리(결제 화면이 별도 주소인지 결과·궁합 페이지 안 블록인지, ADR-0024 N절)가 정해지면 TC-epic-20261102-024 의 렌더 대상을 그 컴포넌트로 맞춘다. 기대값(상품마다 정확히 1건)은 그대로다.
   - 궁합 초대 만들기 버튼의 기존 Key(keys.md N절, ADR-0023 N절). TC-epic-20261102-005·006·007 의 `MATCH_INVITE_BUTTON` 이 이 값이다.
   - 페이지 시험 진입점(`homePageElement`·`birthPageElement`·`privacyPageElement`)은 루트 레이아웃 밖이라 `ConsentProvider`·`CookieSettingsButton` 이 들지 않는다. 동의 TC 는 1절 「동의 문맥」 의 `renderWithConsent` 로 레이아웃과 같은 꼴을 테스트 안에서 만든다. 선택지: ADR-0024 6절에 레이아웃을 함께 감싼 시험 진입점(예: `withRootLayoutForTest(element, { locale, initialConsent })`)을 더한다 / 테스트 안 감쌈을 그대로 쓰고 TASK-0a 가 루트 레이아웃의 실제 감쌈 순서(바닥글 자리, `main` 의 `tabIndex`)를 ADR-0024 N절에 적는다. 앞쪽을 권한다(레이아웃이 바뀌면 시험이 따라간다).
   - TC-epic-20261102-036 이 읽는 전역 CSS 파일 경로와, 바뀌기 전 처리방침을 뽑을 그 커밋의 진입점(1절 골든 `privacy-page.<locale>.json`). ADR-0024 N절의 TASK-0a 확인 목록(처리방침 route·본문 파일)과 같은 자리다.
3. TC-epic-20261102-008 은 개인 결과 1,200건·궁합 결과 40건을 두 구현에 넣어야 하는데 ADR-0023 6절에는 결과를 만드는 저장소 메서드가 없다(`submitBirthForm` 을 1,240번 부르는 것은 느리다). 선택지: TASK-0a 가 기존 저장소의 결과 저장·궁합 저장 메서드를 ADR-0023 N절에 적는다 / 테스트가 D1 은 SQL 로 바로 넣고 파일 구현은 기존 파일 꼴로 쓴다. 앞쪽을 권한다. 표 이름과 섞임 확인(ADR-0023 N절)이 끝나야 픽스처가 확정된다.
6. `baseline: green` 은 TC-epic-20261102-018·019·020 에만 붙였다. 셋은 바뀌기 전 커밋에서 뽑은 골든과 지금 동작이 같은지만 보고 이 에픽 새 심볼을 쓰지 않아 작성 직후 green 이다. TC-epic-20261102-014·017 은 바뀌기 전과 같은 글을 보지만 새 Key(`04.notice_fold`·`04.restriction_sentence`)와 새 심볼(`splitWithdrawalNotice`·`CHECKOUT_FOLDED_SENTENCES_KO`)에 기대어 작성 직후 red 다.
9. AC-epic-20261102-036 의 「배포 설정에 적은 GA4 데이터 보존 기간」 은 ADR-0024 2.5 대로 코드 상수 `GA4_DATA_RETENTION_MONTHS` 로 읽는다. TC-epic-20261102-040 은 문구가 그 상수에서 나오는지까지 보고, GA4 속성의 실제 설정 값은 CI 가 읽지 않아(ADR-0025 7절 전제) ADR-0025 배포 전 확인 1 의 운영자 기록이 맡는다.
10. AC-epic-20261102-028 의 `_ga` 쿠키 0 은 jsdom 에서 gtag.js 가 돌지 않아 자동 TC 만으로는 비어 있는 참이 된다. 자동 TC-epic-20261102-031 은 쿠키를 만들 수 있는 유일한 길(gtag.js `script` 삽입)이 0 인지로 보고, 실제 쿠키는 TC-epic-20261102-037 이 시험 속성 측정 ID 를 넣은 실제 브라우저에서 허용 대조와 함께 본다. AC-epic-20261102-027 의 「포커스 표시가 보인다」 와 AC-epic-20261102-033 의 가리지 않음도 배치가 있어야 판정되어 같은 TC 가 본다.
