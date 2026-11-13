# epic-20261102 설계 사본 — 테스트 계획 원문(머리말·1절·TC 001~021)

S4a 생산 세션이 S4b 워커용으로 옮긴 사본이다. S4b 워커는 Product 를 읽지 못한다. 원문과 다르면 원문이 이긴다. 나머지(TC 022~040, 3·4·5·N절)는 `context/TASK-0d.md` 에 있다.

| Product 경로 | git blob | 입력 사본 sha256 |
|---|---|---|
| epics/epic-20261102/test-plan.md | 7f7396f4e79070cde6bd068fd9d4fe2c149505f8 | 83a665759cef2634b9a0f5811c3b1f959b76917a3484b014bc2726da5ce5e293 |

## 머리말 원문

S3 설계에서 QA 가 쓴다. 입력은 PRD, UXDR, UX Key 레지스트리, ADR 시그니처 절이고 구현 코드는 보지 않는다.
TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
`verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-epic-20261102-001 한국어 메인에 카드 셋이 같은 꼴로 보인다', ...)`. 테스트 태그에는 두지 않는다.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
지금 동작이 그대로인지 보는 새 TC(예: 이관 전후 같은 값)는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 작성 task 검증의 red-first 가 S3 승인본의 이 칸을 보고 green 을 받아 준다. 동작을 바꾸는 TC 에는 붙이지 않는다.
ID 꼴과 링크 키의 정본은 `references/sdlc-trace-schema.toml` 이다.

## 1. 범위와 전략(원문)

이 에픽의 위험은 아홉이다.

1. 메인 카드 꼴과 로케일별 카드 목록이 어긋나 영어 메인에 그룹 카드나 `/group/` 링크가 남는 일(REQ-epic-20261102-001·002).
2. 결과 수가 지운 결과·궁합 결과를 잘못 세거나 파일·D1 두 구현이 다르게 세는 일, 하한 100·조회 실패·500ms 초과·60분 반영 규칙이 틀려 0 이나 지어낸 수가 보이거나 메인이 늦는 일(REQ-epic-20261102-006~009, NFR-epic-20261102-01).
3. 시작 표시가 생년월일 입력에서 결과 화면까지 넘어가지 않거나, 결과 화면이 그 자리에 포커스를 두지 않거나, 시작 표시가 공유 주소에 남는 일(REQ-epic-20261102-004·005).
4. 결제 화면에서 제한 사실 문장이나 동의 칸이 접힘 안에 들거나 결제 버튼과의 사이에 다른 요소가 끼는 일, 접힘 밖 나머지 설명이 남는 일, 접힘이 키보드·오프라인에서 안 되는 일(REQ-epic-20261102-010~012).
5. 문장 나누기나 배치 변경이 제한 사실 문장·동의 칸 문구·약관·환불 정책 본문이나 결제 진행 동작을 바꾸는 회귀(REQ-epic-20261102-013·014).
6. GA4 이벤트가 두 번 나가거나 빠지거나 이동·결제창보다 늦게 나가는 일, 허용 셋 밖 매개변수나 생년월일·결과 아이디가 수집 요청에 실리는 일, GA4 장애가 카드 이동·결제창을 막는 일(REQ-epic-20261102-016~021).
7. open-to-unlock 인수 시험이 새 배치에서 깨지거나 승인된 AC 문장이 바뀌는 일(REQ-epic-20261102-015).
8. 분석 동의 전이나 거부 뒤에 GA4 스크립트·수집 요청·`_ga` 쿠키가 생기는 일, 허용해도 지금 화면의 보기 이벤트가 빠지거나 두 번 나가는 일, 선택이 저장되지 않거나 저장 실패 때 다음 화면까지 따라가는 일, 거둔 뒤에도 수집과 쿠키가 남는 일, 배너가 카드·결제 영역을 가리거나 고르지 않은 방문자의 카드 이동·결제를 막는 일(REQ-epic-20261102-022~027).
9. 개인정보처리방침 GA4 항목이 빠지거나 보유 기간 값이 GA4 설정 상수와 어긋나는 일, 그 밖의 처리방침 본문이 바뀌는 일(REQ-epic-20261102-028).

그래서 메인·생년월일 입력·결과 화면·결제 화면의 배치와 결과 수 규칙은 ADR-0023 의 시험 진입점(`homePageElement`·`birthPageElement`·`submitBirthForm`·`resultPageWithStartElement`)과 ADR-0004 `checkoutScreenElement` 를 서버 렌더한 HTML 로 보는 integration TC 로, 접힘 조작·시작 자리 포커스·카드 누름·결제 버튼 누름과 GA4 이벤트는 jsdom 에서 누르는 widget TC 로, 바뀌기 전과 같아야 하는 문구·약관 본문·결제 진행 동작은 바뀌기 전 커밋에서 뽑아 커밋한 골든 파일과 견주는 golden TC 로, 실제 화면 폭에서만 판정할 수 있는 시작 자리 위치와 운영 기록·다른 에픽 시험 결과는 device_manual TC 로 사람 서명을 받는다. 분석 동의(배너·선택 저장·거두기)는 ADR-0024 의 실제 `ConsentProvider`·`AnalyticsLoader` 를 jsdom 에서 돌리는 widget TC 로, 처리방침 GA4 항목은 `privacyPageElement` 서버 렌더 integration TC 와 바뀌기 전 처리방침 골든으로, 배너가 실제 배치에서 가리지 않는지와 실제 gtag.js 가 만드는 `_ga` 쿠키는 실제 브라우저 device_manual TC 로 본다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR 6절) |
|---|---|---|
| integration | Node 환경 프로세스 안에서 순수 함수·서버 모듈·페이지 시험 진입점·제출 처리기를 부르고 반환값·저장소 상태·HTML 을 본다. HTML 은 `react-dom/server` 로 만든 문자열을 `jsdom` 의 `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | ADR-0023 `homePageElement`·`getHomeReadingCount`·`resetReadingCountCache`·`isReadingCountEnabled`·`READING_COUNT_*`·`createD1ReadingCountSource`·`createFileReadingCountSource`·`HOME_CARDS`·`homeCardHref`·`HOME_MESSAGES_KO`·`HOME_MESSAGES_EN`·`formatReadingCountLine`·`parseStartIntent`·`withStartIntent`·`stripStartIntent`·`resultPathAfterBirth`·`resolveStartSlot`·`START_INTENT_MESSAGES`·`birthPageElement`·`submitBirthForm`·`resultPageWithStartElement`·`splitWithdrawalNotice`·`CHECKOUT_RESTRICTION_SENTENCE_KO`·`CHECKOUT_FOLDED_SENTENCES_KO`·`CHECKOUT_FOLD_MESSAGES_KO`, ADR-0004 `checkoutScreenElement`·`OPEN_STEP_CHECKOUT_MESSAGES_KO`, ADR-0021 `publicPath`·`isPaidSaleOpen` |
| widget | jsdom 에서 컴포넌트와 시험 진입점 결과를 `@testing-library/react` 로 렌더하고 누르거나 키보드로 고른 뒤 `[data-ux-key="..."]`·`aria-*`·`hidden`·`document.activeElement` 와 GA4 대역의 호출 목록을 본다 | ADR-0023 `HomeDashboard`·`HomeCardLink`·`StartSlot`·`StartSlotFocus`·`CheckoutNoticeFold`·`CheckoutOpenStepBlock`, ADR-0024 `installGtagProbe`·`trackEvent`·`trackEventThen`·`openCheckoutWithTracking`·`resetAnalyticsForTest`·`ANALYTICS_HANDOFF_TIMEOUT_MS`·`AnalyticsLoader`·`TrackOnMount`·`sanitizePageUrl`·`ANALYTICS_EVENT_PARAMS`, ADR-0012 `checkoutFlowScreenElement`·`PaymentWindowOpener`·`MemoryPurchaseStore` |
| golden | 이 에픽 epic root 가 갈라진 main 커밋에서 작성 task(TASK-0b)가 뽑아 커밋한 텍스트·JSON 파일과 지금 판을 글자 그대로 견준다. 픽셀 비교는 하지 않는다 | 1절 「골든 파일」 |
| device_manual | 사람이 개발 서버의 실제 브라우저(Playwright 로 연 Chrome 포함)·S5 시험 대상 커밋의 시험 결과·Product 저장소 diff·배포 체크리스트(ADR-0025 6절 항목)를 보고 `sdlc sign` 으로 서명한다 | — |

공통 규칙:

- Key 표기: 이 문서는 이 에픽 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.epic_20261102.` 를 붙인 문자열이다(예: `04.restriction_sentence` = `ux.epic_20261102.04.restriction_sentence`). 테스트는 레지스트리 Key(`uxkey:` 를 뗀 값)를 상수로 두고 쓴다. 기존 화면 요소는 원래 에픽 Key 를 그대로 쓴다(keys.md N절): `ux.open_to_unlock.04.consent_checkbox`·`.consent_label`·`.pay_button`·`.delivery_method`·`.withdrawal_notice`·`.anyone_opens_notice`, 결과 화면 그룹 자리 `ux.fortune_calendar.05.group_title`·`.create_button`, 결제 진행·실패 `ux.open_to_unlock.04.pay_progress`·`.pay_error`(ADR-0012 6절). 궁합 초대 만들기 버튼 Key 는 N절 2 의 확인 뒤 상수로 둔다(이 문서는 `MATCH_INVITE_BUTTON` 으로 적는다).
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
- 결과 수 원천: 테스트 파일마다 `vi.mock('…/server/home/reading-count-source')` 로 `getReadingCountSource()` 가 그 TC 의 원천을 내게 한다. 원천은 (가) 고정 값 `{ personal, match }` 를 내는 대역, (나) `countReadings` 가 throw 하는 대역, (다) 정해진 ms 뒤에 값을 내는 대역, (라) `sqliteD1()` 위 `createD1ReadingCountSource`, (마) 임시 디렉터리 위 `createFileReadingCountSource` 다. 모든 결과 수 TC 는 `resetReadingCountCache()` 로 시작하고 `HOME_READING_COUNT` 를 정하지 않는다(ADR-0025 7절 전제). 대역 (가)·(나)·(다)는 부른 수를 센다.
- 영어 문맥: `en` 렌더가 필요한 TC 는 `vi.mock` 으로 ADR-0015 `isGlobalLaunchEnabled` 가 true 를 내게 하고 파일 머리에서 `en` 이 켜졌는지 먼저 단언한다. 끝에서 되돌린다(ADR-0025 7절 전제).
- 소유 쿠키 문맥: 결과 화면 TC 는 ADR-0016 `request-cookie` 모듈 대체로 `readRequestCookieHeader()` 가 `creatorCookieHeader([그 결과 id])` 를 내게 한다. "다른 브라우저" 는 null 이다. 그룹 기능 단계 표지(ADR-0008)는 열린 값으로 모듈 대체한다.
- GA4 대역: 이벤트를 보는 widget TC 는 `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent: 'granted', measurementId: 'G-TEST1234', callbackDelayMs: 0 })` 를 놓고 끝에서 `restore()` 한다. `calls` 가운데 `command === 'event'` 인 것을 이벤트로 센다. 테스트 머리에서 대역이 늘 0건을 내 거짓 통과하는 일을 막으려고 `trackEvent('home_view', { layout: 'dashboard' })` 를 한 번 불러 `home_view` 가 1건인지 먼저 단언하고 대역을 다시 놓는다. 이벤트 매개변수 가운데 GA4 기본 칸(`page_location`·`page_referrer`·`page_title`·`event_callback`·`event_timeout`·`transport_type`)을 뺀 키를 "사용자 정의 매개변수" 로 본다(ADR-0024 2절).
- 동의 문맥: 분석 동의를 보는 TC(030~036·038)는 GA4 대역 대신 ADR-0024 의 실제 코드를 돌린다. `resetAnalyticsForTest()`·`resetConsentForTest()` 뒤 jsdom 주소를 `https://crossfate.app/`(영어는 `/en`) 로 두고, 시험 대상 요소를 루트 레이아웃과 같은 꼴 `<ConsentProvider initialConsent={…} measurementId="G-TEST1234" siteOrigin="https://crossfate.app" locale>…<main tabIndex={-1}>{페이지 요소}</main><CookieSettingsButton label={getConsentMessages(locale).cookieSettings} /></ConsentProvider>` 로 감싸 렌더한다(이 감쌈을 `renderWithConsent(element, { locale, initialConsent })` 로 테스트 안에 둔다). jsdom 은 바깥 스크립트를 내려받지 않아 gtag.js 가 돌지 않으므로 "GA4 요청" 은 셋의 합으로 센다: (ㄱ) `src` 가 `https://www.googletagmanager.com/gtag/js` 로 시작하는 `script` 요소 수, (ㄴ) `window.dataLayer` 에 쌓인 항목 가운데 첫 값이 `'config'`·`'event'` 인 것의 수(`window.dataLayer` 가 없으면 0), (ㄷ) 주소가 `googletagmanager.com`·`google-analytics.com`·`analytics.google.com` 을 담는 `fetch`·`navigator.sendBeacon`·`XMLHttpRequest.prototype.open`·`Image.src` 호출 수(대역으로 센다). "보기 이벤트 n건" 은 (ㄴ) 가운데 둘째 값이 그 이벤트 이름인 항목 수다. 거짓 통과를 막으려고 각 동의 TC 는 같은 파일 안에서 한 번, 허용한 문맥에서 (ㄱ) 이 1 이고 `home_view` 가 1건임을 먼저 단언한다(ADR-0025 7절 전제 「가짜 측정 ID 를 넘겨 허용하면 gtag.js 요청이 실제로 생기는 판에서 0 을 센다」). 쿠키는 `gaCookieNames(document.cookie)` 와 `readAnalyticsConsent(document.cookie)` 로 읽는다. jsdom 의 `ResizeObserver` 가 없으면 기록만 하는 대역을 둔다.
- 결제 흐름: 결제 버튼을 누르는 TC 는 ADR-0012 `checkoutFlowScreenElement({ product, subjectId, locale: 'ko', renderCountry: 'KR', store, opener, startCalls })` 를 렌더한다. `store` 는 새 `MemoryPurchaseStore`, `opener` 는 `open` 호출과 인자를 기록하고 정해진 `PaymentWindowResult` 를 내는 대역이다. "결제 대행 요청 수" 는 `opener.open` 호출 수, "결제 시작 요청 수" 는 `startCalls.count` 다(global-launch 테스트 계획 1절과 같다). 결제 화면을 이 진입점으로 그리면 이 에픽의 접힘·`checkout_view`·`openCheckoutWithTracking` 이 운영과 같이 들어 있어야 한다(N절 2).
- 이동: 카드 누름 뒤 이동은 `window.location.assign` 을 `vi.spyOn` 으로 바꿔 부른 인자와 부른 차례를 기록한다. GA4 대역 호출과 이동·결제창 열기의 선후는 한 배열에 같이 쌓은 기록의 차례로 본다.
- 문서 순서: "A 가 B 보다 앞" 은 `A.compareDocumentPosition(B) & Node.DOCUMENT_POSITION_FOLLOWING` 이 참이라는 뜻이다. "접힌 영역 안" 은 그 요소나 조상이 `hidden` 속성, `aria-hidden="true"`, `open` 이 없는 `details` 의 `summary` 밖 자손 가운데 하나라는 뜻이다(AC-epic-20261102-011 의 세 꼴).
- 문구: 판정의 정본은 화면 명세 3절 표와 UXDR-0019 2절이다. 이 입력 사본에 화면 명세가 없어 TC 는 ADR-0023 6절 상수(`HOME_MESSAGES_*`·`START_INTENT_MESSAGES`·`CHECKOUT_FOLD_MESSAGES_KO`)와 ADR-0024 6절 상수·함수(`CONSENT_MESSAGES_KO`·`CONSENT_MESSAGES_EN`·`getPrivacyGa4Messages`)를 기대값으로 쓰고, TASK-0b 가 화면 명세 3절 표 값을 테스트 안 상수로 옮겨 ADR 상수와 글자 그대로 같은지 먼저 단언한다. 제한 사실 문장은 테스트 안 상수 `'열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.'`(UXDR-0019 2절)로 따로 적는다.
- 생년월일 픽스처: 생년월일 `1990-05-17`, 출생 시각 `08:30`, 출생지 `Seoul`(출생지 칸이 있으면). `BirthFixtureInput` 꼴은 ADR-0019 6절이다.
- 시각: 테스트는 `TZ` 를 정하지 않는다. 시계를 옮기는 TC 는 `vi.useFakeTimers({ toFake: ['Date'] })` 와 `vi.setSystemTime` 만 쓴다(ADR-0023 2.1 시계). 500ms 겨루기를 보는 TC 는 실제 타이머로 돈다.

골든 파일: TASK-0b 가 이 에픽 epic root 가 갈라진 main 커밋에서 아래를 뽑아 `test/acceptance/epic-20261102/__golden__/` 에 커밋한다. 파일마다 머리 칸 `source_commit`(뽑은 커밋 sha)과 `extracted_by`(뽑은 명령)를 둔다. 뽑는 코드는 그 커밋에 이미 있는 심볼만 쓴다.

- `checkout-text.<product>.ko.json`: `checkoutScreenElement({ product, subjectId, locale: 'ko', phase: 'idle' })` 렌더의 `ux.open_to_unlock.04.delivery_method`·`.withdrawal_notice`·`.anyone_opens_notice`·`.consent_label` 텍스트(공백을 접은 값)와, 앞 셋을 마침표 뒤 공백에서 나눈 문장 목록 `guidance_sentences`.
- `legal-pages.<locale>.json`: 로케일 `ko`·`en` 마다 이용약관 페이지와 환불 정책 페이지 시험 진입점(ADR-0003 `termsPageElement`·`refundPolicyPageElement`, 로케일 인자는 ADR-0014 의 꼴) 렌더의 본문(`main`) 텍스트(공백을 접은 값).
- `checkout-flow.<product>.ko.json`: 1절 「결제 흐름」 진입점으로 경우 셋을 돌린 기록. (빈) 동의 칸을 비운 채 결제 버튼을 누른 뒤의 `startCalls.count`·`opener.open` 호출 수·`store.all().length`·`consent_checkbox` 의 `validity.valid`·결제 영역(`consent_label` 부터 `pay_button` 과 그 뒤 형제까지) 텍스트와 `disabled`·`aria-busy` 값. (성공) 동의 칸을 채우고 누른 뒤 `opener` 대역이 `{ kind: 'paid', paymentId }` 를 낼 때의 같은 값과 `opener.open` 인자 전체, 새 구매 기록의 상품·금액·대상 아이디·결제 확인 칸 체크 시각이 null 이 아닌지 여부. (실패) `opener` 대역이 `{ kind: 'failed', code: 'TEST_FAIL' }` 를 낼 때 누른 뒤의 결제 영역 텍스트·`pay_error` 의 `role`·결제 버튼 `disabled` 값, 그리고 대역을 성공으로 돌려 다시 누른 뒤의 `opener.open` 호출 수.
- `privacy-page.<locale>.json`: 로케일 `ko`·`en` 마다 그 커밋의 운영 개인정보처리방침 route 가 렌더하는 페이지(ADR-0020 의 처리방침 자리. 그 커밋의 진입점 이름은 N절 2 의 확인 뒤 정한다) 본문(`main`) 텍스트(공백을 접은 값).

## 2. 테스트 케이스(원문, TC 001~021)

### TC-epic-20261102-001 한국어 메인에 기능 카드 셋이 같은 꼴로 펼침 없이 보인다
verifies: AC-epic-20261102-001; oracle: integration

- 전제: 결과 수 원천 (가) `{ personal: 300, match: 0 }`. 로캘 `ko`.
- 동작: `homePageElement('ko')` 를 렌더한다. 따로 `HOME_CARDS.ko` 를 읽는다.
- 관측 결과: `HOME_CARDS.ko` 가 `['personal', 'group', 'match']` 다. `01.card_list` 안에 `01.card_personal`·`01.card_group`·`01.card_match` 가 이 차례로 하나씩 있고 셋 모두 `a` 다. 세 카드 모두 접힌 영역 안이 아니다. 세 `01.card_<id>_name` 이 모두 `h2` 이고 텍스트가 `HOME_MESSAGES_KO.cards.<id>.name` 과 같으며 비어 있지 않다. 세 `01.card_<id>_desc` 텍스트가 `HOME_MESSAGES_KO.cards.<id>.desc` 와 같고 비어 있지 않다. 세 카드 링크의 `class` 속성 값이 서로 같고, 세 이름 요소의 `class` 값이 서로 같으며, 세 설명 요소의 `class` 값이 서로 같다(같은 크기 단계 토큰). 카드 안에 이름·설명·`aria-hidden="true"` 장식 말고 다른 Key 요소가 없다.

### TC-epic-20261102-002 영어 메인에는 개인 운세·궁합 카드 둘만 있고 그룹 링크가 0개다
verifies: AC-epic-20261102-002; oracle: integration

- 전제: 결과 수 원천 (가) `{ personal: 300, match: 0 }`. 영어 문맥.
- 동작: `homePageElement('en')` 를 렌더한다. 따로 `homeCardHref('group', 'en')` 를 부른다.
- 관측 결과: `HOME_CARDS.en` 이 `['personal', 'match']` 다. `01.card_personal`·`01.card_match` 가 이 차례로 하나씩 있고 TC-epic-20261102-001 과 같은 꼴 조건(같은 `class`, `h2` 이름, `HOME_MESSAGES_EN` 값과 같은 이름·설명, 접힌 영역 밖)을 만족한다. `01.card_group`·`01.card_group_name`·`01.card_group_desc` 가 없다. 페이지 전체에서 `href` 에 `/group/` 이 든 `a` 가 0개이고 `href` 에 `start=group` 이 든 `a` 도 0개다. `homeCardHref('group', 'en')` 이 throw 한다.

### TC-epic-20261102-003 개인 운세 카드를 누르면 같은 로케일의 생년월일 입력이 시작 표시 없이 열린다
verifies: AC-epic-20261102-003; oracle: widget

- 전제: GA4 대역을 놓지 않는다(측정 아이디 없음). `window.location.assign` 기록. 영어 문맥.
- 동작: 로캘 `ko`·`en` 마다 `HomeDashboard` 를 `getHomeMessages(locale)`·`readingCount: null` 로 렌더하고 `01.card_personal` 을 누른다. 따로 `birthPageElement(locale)`(시작 인자 없음)를 렌더한다.
- 관측 결과: `ko` 는 `location.assign` 이 `publicPath('ko', '/birth')`(= `/birth`)로, `en` 은 `publicPath('en', '/birth')`(= `/en/birth`)로 1번 불린다. 두 카드 링크의 `href` 가 그 값과 같고 쿼리가 없다. 생년월일 입력 렌더에 `02.intent_form` 이 있고 그 안에 기존 입력 폼이 있으며 `02.intent_title`·`02.intent_lead` 와 `input[name="start"]` 가 없다.

### TC-epic-20261102-004 그룹 운세 카드로 들어와 생년월일을 내면 결과 1건이 생기고 결과 화면이 그룹 만들기 자리를 시작 자리로 감싼다
verifies: AC-epic-20261102-004; oracle: integration

- 전제: 로캘 `ko`. 시험 저장소(`sqliteD1()`) 결과 수 n0 을 센다. 소유 쿠키 문맥.
- 동작: `homeCardHref('group', 'ko')` 를 부른다. `birthPageElement('ko', { start: 'group' })` 를 렌더한다. `submitBirthForm({ locale: 'ko', start: 'group', birth: 생년월일 픽스처 })` 를 부른다. 돌아온 `resultId` 로 `resultPageWithStartElement('ko', resultId, 'group')` 를 소유 쿠키 문맥과 다른 브라우저 문맥으로 렌더하고, 소유 쿠키 문맥으로 시작 인자 없이도 렌더한다.
- 관측 결과: 카드 주소가 `/birth?start=group` 이다. 입력 렌더의 `02.intent_title` 텍스트가 `START_INTENT_MESSAGES.ko.group.birthTitle` 이고 `그룹` 을 담으며 `02.intent_lead` 가 있다. 둘 다 `02.intent_form` 안 기존 폼보다 앞이고, 기존 폼 안에 `input[type="hidden"][name="start"][value="group"]` 가 하나 있다. 제출 뒤 저장소 개인 결과 수가 n0 + 1 이고 `location` 이 `resultPathAfterBirth('ko', resultId, 'group')`(= `/result/<resultId>?start=group`)다. 소유 쿠키 문맥 결과 렌더에 `03.start_slot` 이 하나 있고 그 첫 요소 자식이 `03.start_heading`(`h2`, `tabindex="-1"`, `id="start-slot-heading"`, 텍스트 `START_INTENT_MESSAGES.ko.group.slotHeading`)이며 `ux.fortune_calendar.05.create_button` 이 `03.start_slot` 안에 있고 접힌 영역 안이 아니다. `03.start_slot` 이 ADR-0016 접힌 구획 안에 있으면 그 구획 제목이 `aria-expanded="true"` 다. 다른 브라우저 문맥과 시작 인자 없는 렌더에는 `03.start_slot`·`03.start_heading` 이 없다.

### TC-epic-20261102-005 시작 자리가 처음 그려지면 제목으로 스크롤·포커스하고 주소에서 시작 표시를 지운다
verifies: AC-epic-20261102-004, AC-epic-20261102-005; oracle: widget

- 전제: jsdom 주소 `https://crossfate.app/result/r-1?start=group&utm_source=x#top`. `Element.prototype.scrollIntoView` 를 기록하는 대역으로 둔다. `window.matchMedia('(prefers-reduced-motion: reduce)')` 를 경우마다 true·false 로 둔다. `history.replaceState` 를 감싸 인자를 기록한다.
- 동작: 경우마다 `StartSlot` 을 `intent` `group`·`match`, `heading` 은 그 intent 의 `slotHeading`, children 은 Key `ux.fortune_calendar.05.create_button`(group)이나 `MATCH_INVITE_BUTTON`(match)을 단 버튼으로 렌더한다. 따로 `stripStartIntent` 를 `/result/r-1?start=match`, `/result/r-1?a=1&start=group&b=2#h`, `/result/r-1` 으로, `resolveStartSlot` 을 여덟 조합(intent `group`·`match`·null × 두 자리 있음·없음 가운데 대표 여덟)으로 부른다.
- 관측 결과: 렌더 뒤 `document.activeElement` 가 `03.start_heading` 이고 만들기 버튼이 아니다. `scrollIntoView` 가 그 제목에서 1번, `block: 'start'` 로 불렸고 `behavior` 가 동작 줄이기면 `'auto'`, 아니면 `'smooth'` 다. `replaceState` 가 1번 불렸고 지금 주소가 `https://crossfate.app/result/r-1?utm_source=x#top` 이다. 만들기 버튼은 눌리지 않았다(그룹·궁합이 만들어지지 않는다). 다시 렌더(리렌더)해도 `scrollIntoView`·`replaceState` 호출 수가 늘지 않는다. `stripStartIntent` 결과는 `/result/r-1`, `/result/r-1?a=1&b=2#h`, `/result/r-1` 이다. `resolveStartSlot` 은 `group`+그룹 자리 있음 → `group`, `group`+그룹 자리 없음 → null, `match`+궁합 자리 있음 → `match`, `match`+궁합 자리 없음 → null, null → null 이다.

### TC-epic-20261102-006 궁합 카드로 들어와 생년월일을 내면 결과 1건이 생기고 결과 화면이 궁합 초대 자리를 시작 자리로 감싼다
verifies: AC-epic-20261102-005; oracle: integration

- 전제: 로캘 `ko`·`en`(영어 문맥). 시험 저장소 결과 수 n0. 소유 쿠키 문맥.
- 동작: 로캘마다 `homeCardHref('match', locale)` 를 부르고 `birthPageElement(locale, { start: 'match' })` 를 렌더하며 `submitBirthForm({ locale, start: 'match', birth })` 를 부르고 `resultPageWithStartElement(locale, resultId, 'match')` 를 렌더한다. 따로 `parseStartIntent` 를 `'match'`·`'group'`·`''`·`'admin'`·`['match']`·`undefined` 로 `ko`·`en` 마다 부르고, `birthPageElement('en', { start: 'group' })` 와 `submitBirthForm({ locale: 'en', start: 'group', birth })` 를 돌린다.
- 관측 결과: 카드 주소가 `ko` `/birth?start=match`, `en` `/en/birth?start=match` 다. 입력 렌더의 `02.intent_title` 텍스트가 `START_INTENT_MESSAGES.<locale>.match.birthTitle` 이고 기존 폼 안에 `input[name="start"][value="match"]` 가 있다. 제출마다 저장소 개인 결과 수가 1 늘고 `location` 이 `resultPathAfterBirth(locale, resultId, 'match')` 다. 결과 렌더에 `03.start_slot` 이 하나 있고 `03.start_heading` 텍스트가 그 로캘 `match.slotHeading` 이며 `MATCH_INVITE_BUTTON` 이 그 안에 있고 접힌 영역 안이 아니다. `parseStartIntent` 는 `'match'` 를 두 로캘에서, `'group'` 을 `ko` 에서만 받고 나머지는 null 이다. `en`+`group` 입력 렌더에는 `02.intent_title` 과 `input[name="start"]` 가 없고 제출 `location` 에 `start` 가 없다.

### TC-epic-20261102-007 실제 브라우저 375px·1280px 에서 시작 자리 버튼이 스크롤 없이 보이고 누르면 그룹 주소·궁합 링크가 보인다
verifies: AC-epic-20261102-004, AC-epic-20261102-005; oracle: device_manual

- 전제: 이 에픽 코드가 든 개발 서버. 그룹 기능 단계 표지가 열려 있다. 브라우저 폭 375px(높이 812)와 1280px(높이 720) 두 창. 영어 경로를 보려면 영어가 켜진 개발 서버.
- 동작: 폭마다 새 브라우저 문맥으로 (1) `/` 에서 그룹 운세 카드를 눌러 생년월일을 내고, (2) `/` 와 `/en` 에서 궁합 카드를 눌러 생년월일을 낸다. 결과 화면이 열리면 아무 스크롤도 하지 않고 확인한 뒤 만들기 버튼을 누른다. 마지막으로 주소창 값을 복사해 새 브라우저 문맥(소유 쿠키 없음)으로 연다.
- 관측 결과: 경우마다 결과 화면이 열린 직후 그룹 만들기 버튼(궁합은 궁합 초대 만들기 버튼)의 경계 상자가 뷰포트 안에 모두 들고 고정 머리에 가리지 않으며, `document.activeElement` 가 `03.start_heading` 이나 그 버튼이다. 주소창에 `start` 가 없다. 그룹 만들기 버튼을 누르면 그룹 주소와 초대 링크가 보이고, 궁합 초대 만들기 버튼을 누르면 이 에픽 전과 같은 궁합 초대 링크가 보인다. 복사한 주소로 연 새 문맥에는 `03.start_slot` 이 없다. 서명에 서버·커밋·브라우저 판·두 폭·경우마다의 결과와 스크린샷 위치를 적는다.

### TC-epic-20261102-008 결과 수는 남아 있는 개인·궁합 결과의 합이고 결과 수 문구로 보인다
verifies: AC-epic-20261102-006; oracle: integration

- 전제: 원천 (라)·(마) 두 구현마다 같은 픽스처를 만든다. 개인 결과 1,200건을 기존 저장소의 결과 저장 경로로 넣고(N절 3) 그 가운데 5건을 ADR-0018 결과 지우기(`deleteResult`)로 지운다. 궁합 결과 40건을 넣는다. 영어 문맥.
- 동작: 구현마다 `countReadings()` 를 부르고 `getHomeReadingCount({ source })` 를 부른다. 구현마다 그 원천으로 `homePageElement('ko')`·`homePageElement('en')` 을 렌더한다. 따로 `formatReadingCountLine(1235, 'ko')`·`(1235, 'en')`·`(1000000, 'ko')` 를 부른다.
- 관측 결과: 두 구현 모두 `countReadings()` 가 `{ personal: 1195, match: 40 }` 이고 `getHomeReadingCount` 가 1235 다. `ko` 렌더의 `01.reading_count` 가 하나 있고 텍스트가 `1,235` 와 `번` 과 `운세` 를 담고 `명` 을 담지 않으며 `formatReadingCountLine(1235, 'ko')` 와 같다. `en` 렌더의 `01.reading_count` 텍스트가 `1,235` 를 담고 `/\b(people|users|members|persons)\b/i` 가 맞지 않으며 `formatReadingCountLine(1235, 'en')` 과 같다. 두 구현의 렌더 텍스트가 같다. `01.reading_count` 가 `01.card_list` 보다 앞이다. `formatReadingCountLine(1000000, 'ko')` 가 `1,000,000` 을 담는다.

### TC-epic-20261102-009 결과 수가 99 면 수 줄이 없고 하나 더해 100 이 되면 갱신 뒤 보인다
verifies: AC-epic-20261102-007; oracle: integration

- 전제: 원천 (라) `sqliteD1()` 에 개인 결과 60건·궁합 결과 39건. 시계 `vi.setSystemTime('2026-11-02T10:00:00+09:00')`.
- 동작: `homePageElement('ko')` 를 렌더한다. 개인 결과 1건을 더하고 시계를 `READING_COUNT_TTL_MS` + 1ms 옮긴 뒤 다시 렌더한다. 따로 원천 (가) `{ personal: 99, match: 0 }`·`{ personal: 0, match: 100 }` 으로 `getHomeReadingCount` 를 부른다.
- 관측 결과: `READING_COUNT_MIN` 이 100 이다. 첫 렌더에 `01.reading_count` 가 없고 숫자 `99` 와 `HOME_MESSAGES_KO.readingCountTemplate` 의 `{count}` 앞 글이 텍스트에 없으며 `01.card_personal`·`01.card_group`·`01.card_match` 가 있다. 둘째 렌더에 `01.reading_count` 가 있고 텍스트가 `100` 을 담는다. 대역 호출은 99 → null, 100 → 100 이다.

### TC-epic-20261102-010 결과 수 조회가 실패하면 수 줄 없이 정상 렌더된다
verifies: AC-epic-20261102-008; oracle: integration

- 전제: 원천 (나) `countReadings` 가 `new Error('d1 down')` 으로 reject 한다. `console.error`·`console.warn` 를 기록한다.
- 동작: `getHomeReadingCount()` 를 부른다. `homePageElement('ko')` 를 렌더한다. 같은 시험 안에서 렌더를 한 번 더 한다.
- 관측 결과: `getHomeReadingCount()` 가 throw 하지 않고 null 이다. 페이지 요소 만들기와 렌더가 throw 하지 않는다(Next.js 가 상태 200 으로 내는 정상 렌더). 렌더 HTML 에 `01.reading_count` 가 없고, `readingCountTemplate` 의 `{count}` 앞뒤 글과 숫자 `0` 만으로 된 결과 수 자리가 없으며, 세 카드가 있다. 서버 로그 기록이 1줄 이상이다. 두 번째 렌더 때 원천 호출 수가 늘지 않는다(쉼 `READING_COUNT_RETRY_AFTER_MS`).

### TC-epic-20261102-011 결과 수 조회가 2초 걸리면 수 줄 없이 1초 안에 렌더된다
verifies: AC-epic-20261102-009; oracle: integration

- 전제: 원천 (다) 2,000ms 뒤 `{ personal: 500, match: 0 }` 을 낸다. 실제 타이머.
- 동작: `performance.now()` 로 `homePageElement('ko')` 를 만들어 HTML 로 렌더할 때까지의 시간을 잰다.
- 관측 결과: `READING_COUNT_TIMEOUT_MS` 가 500 이다. 걸린 시간이 1,000ms 미만이다. 렌더가 throw 하지 않고 `01.reading_count` 가 없으며 세 카드가 있다. 2,100ms 를 더 기다린 뒤 새로 렌더하면 원천 호출 수가 늘지 않은 채 `01.reading_count` 텍스트가 `500` 을 담는다(늦게 끝난 값은 캐시에 남는다, ADR-0023 2.1).

### TC-epic-20261102-012 결과가 늘면 60분 안에 화면의 결과 수가 따라간다
verifies: AC-epic-20261102-010; oracle: integration

- 전제: 원천 (라) `sqliteD1()` 에 개인 결과 500건. 시계 `vi.useFakeTimers({ toFake: ['Date'] })`, `vi.setSystemTime('2026-11-02T10:00:00+09:00')`.
- 동작: `homePageElement('ko')` 를 렌더한다. 개인 결과 10건을 더한다. 시계를 60분 옮긴 뒤 다시 렌더한다.
- 관측 결과: 첫 렌더 `01.reading_count` 가 `500` 을 담는다. 60분 뒤 렌더는 `510` 을 담고 `500` 을 담지 않는다. `READING_COUNT_TTL_MS` 가 3,600,000 이하다.

### TC-epic-20261102-013 결제 화면의 제한 사실 문장과 동의 칸이 결제 버튼 바로 앞 접힘 밖에 있다
verifies: AC-epic-20261102-011; oracle: integration

- 전제: 결제 화면이 있는 로케일 = `isPaidSaleOpen(locale)` 이 true 인 로케일이다. 그 목록이 `ko` 를 담는지 먼저 단언한다.
- 동작: 그 로케일마다 luck-deep·match-deep 각각 `phase` 를 `'idle'`·`'pending'`·`'failed'` 로 `checkoutScreenElement` 를 렌더한다.
- 관측 결과: 렌더마다 `04.restriction_sentence`·`ux.open_to_unlock.04.consent_label`·`.consent_checkbox`·`.pay_button` 이 하나씩 있고 어느 것도 접힌 영역 안이 아니며 `04.notice_fold` 의 자손이 아니다. `pay_button.previousElementSibling` 이 `consent_label` 이고 `consent_label.previousElementSibling` 이 `restriction_sentence` 다(같은 부모, 사이에 다른 요소가 없다). `consent_checkbox` 가 `consent_label` 의 자손이다. `restriction_sentence` 텍스트가 1절 제한 사실 문장 상수와 같다. `pending`·`failed` 렌더도 같고, 결제 진행 표시는 `pay_button` 안에, 실패 표시는 `pay_button` 뒤에 있다. `04.notice_fold`·`04.refund_link` 가 `restriction_sentence` 보다 앞이다.

### TC-epic-20261102-014 처음 렌더에서 바뀌기 전 안내 설명 문장은 보이지 않고 접힘 안이나 환불 정책 페이지에 있다
verifies: AC-epic-20261102-012; oracle: golden

- 전제: 골든 `checkout-text.<product>.ko.json` 의 `guidance_sentences` 에서 제한 사실 문장을 뺀 목록 G. G 가 비어 있지 않은지 먼저 단언한다(거짓 통과 막기). 환불 정책 페이지 렌더 텍스트 R(`refundPolicyPageElement`, 로캘 `ko`).
- 동작: luck-deep·match-deep 각각 `checkoutScreenElement({ product, subjectId, locale: 'ko', phase: 'idle' })` 를 렌더한다. `04.refund_link` 의 `href` 를 읽어 같은 경로의 환불 정책 페이지 진입점을 렌더한다. 따로 `CHECKOUT_FOLDED_SENTENCES_KO` 를 읽는다.
- 관측 결과: G 의 문장마다 (가) 화면에서 접힌 영역 밖의 텍스트에 없고, (나) `04.notice_fold` 의 숨은 본문 텍스트 안에 있거나 R 안에 있다. `CHECKOUT_FOLDED_SENTENCES_KO` 가 G 와 같은 목록이다. 접힘 본문 안의 `ux.open_to_unlock.04.delivery_method`·`.withdrawal_notice`·`.anyone_opens_notice` 가 이 차례이고 모두 숨어 있다. `04.notice_toggle` 은 숨어 있지 않다. `04.refund_link` 가 `a` 이고 숨어 있지 않으며 `href` 가 `publicPath('ko', '/legal/' + 환불 정책 slug)` 이고 `target` 이 없다. 그 경로로 렌더한 환불 정책 페이지가 throw 없이 렌더되고 본문이 골든 `legal-pages.ko.json` 의 환불 정책 본문과 같다.

### TC-epic-20261102-015 접힌 설명을 마우스와 키보드로 펼치고 접으며 aria-expanded 가 같이 바뀐다
verifies: AC-epic-20261102-013; oracle: widget

- 전제: `CheckoutOpenStepBlock` 을 `messages={OPEN_STEP_CHECKOUT_MESSAGES_KO}`·`foldMessages={CHECKOUT_FOLD_MESSAGES_KO}`·`refundPolicyHref` 로 렌더한다. `@testing-library/user-event`.
- 동작: `04.notice_toggle` 을 누르고, 다시 누른다. 문서 처음에서 Tab 을 눌러 포커스가 `04.notice_toggle` 에 갈 때까지 옮기고 Enter, 다시 Enter 를 누른다. Space 로도 한 번 펼치고 접는다.
- 관측 결과: 처음에 `notice_toggle` 이 `button[type="button"]`, `aria-expanded="false"`, 텍스트 `결제 전 안내 더 보기` 이고 `aria-controls` 가 가리키는 id 의 요소가 `hidden` 이며 그 안에 `delivery_method` 가 있다. 첫 누름 뒤 본문이 `hidden` 이 아니고 `aria-expanded="true"`, 텍스트 `결제 전 안내 접기` 다. 둘째 누름 뒤 처음 상태다. Tab 으로 `notice_toggle` 에 포커스가 가고(마우스 없이), Enter 마다 본문 보임과 `aria-expanded` 가 같이 바뀐다. Space 도 같다. 펼침과 접힘 어느 때도 `restriction_sentence`·`consent_label`·`pay_button` 의 위치와 보임이 바뀌지 않는다.

### TC-epic-20261102-016 다 불러온 결제 화면을 오프라인으로 두고 접힌 설명을 펼치면 본문이 보이고 네트워크 요청이 0이다
verifies: AC-epic-20261102-014; oracle: widget

- 전제: TC-epic-20261102-015 의 렌더. 렌더 뒤 `navigator.onLine` 을 false 로 두고 전역 `fetch`, `XMLHttpRequest.prototype.open`, `navigator.sendBeacon` 을 부르면 reject·throw 하며 수를 세는 대역으로 바꾼다. `next/navigation` 의 `useRouter` 를 모듈 대체해 `push`·`replace`·`refresh`·`prefetch` 호출을 센다.
- 동작: `04.notice_toggle` 을 누른다.
- 관측 결과: 본문이 보이고 `aria-expanded="true"` 다. 누른 동안 `fetch`·`XMLHttpRequest`·`sendBeacon` 호출 수 합이 0 이고 라우터 호출 수가 0 이다.

### TC-epic-20261102-017 제한 사실 문장은 지금 청약철회 안내의 둘째 문장 그대로이고 두 요소를 이으면 지금 글과 같다
verifies: AC-epic-20261102-015; oracle: integration

- 전제: 1절 제한 사실 문장 상수. 골든 `checkout-text.<product>.ko.json` 의 `withdrawal_notice` 텍스트 W(바뀌기 전 청약철회 안내 전체).
- 동작: `splitWithdrawalNotice(OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice)` 를 부른다. 결제 화면이 있는 로케일·상품마다 `checkoutScreenElement` 를 `phase: 'idle'` 로 렌더한다. 따로 `splitWithdrawalNotice('마침표가 없는 한 문장')` 을 부른다.
- 관측 결과: `OPEN_STEP_CHECKOUT_MESSAGES_KO.withdrawalNotice` 가 W 와 같다. 나눈 `restriction` 이 제한 사실 문장 상수와 같고 `CHECKOUT_RESTRICTION_SENTENCE_KO` 와 같으며, `beforeOpen + ' ' + restriction` 이 W 와 같다. 렌더마다 `04.restriction_sentence` 텍스트가 제한 사실 문장 상수와 글자 그대로 같고, `ux.open_to_unlock.04.withdrawal_notice` 텍스트가 `beforeOpen` 과 같다. 나눌 곳이 없는 입력은 throw 한다.

### TC-epic-20261102-018 동의 칸 문구와 약관·환불 정책 본문이 바뀌기 전 렌더와 같다
verifies: AC-epic-20261102-015; oracle: golden; baseline: green

- 전제: 골든 `checkout-text.<product>.ko.json`(`consent_label`)과 `legal-pages.<locale>.json`. 영어 문맥(약관 `en` 판 렌더).
- 동작: 결제 화면이 있는 로케일·상품마다 `checkoutScreenElement` 를 `phase: 'idle'` 로 렌더한다. 로케일 `ko`·`en` 마다 이용약관·환불 정책 페이지 진입점을 렌더한다.
- 관측 결과: 렌더마다 `ux.open_to_unlock.04.consent_label` 텍스트(공백을 접은 값)가 골든의 그 상품 `consent_label` 과 글자 그대로 같다. 로케일마다 두 약관 페이지 본문 텍스트가 골든과 글자 그대로 같다. 골든 머리의 `source_commit` 이 이 에픽 epic root 가 갈라진 main 커밋이다.

### TC-epic-20261102-019 동의 칸을 비우면 결제창이 열리지 않고 채우면 바뀌기 전과 같은 결제 요청이 1건 나간다
verifies: AC-epic-20261102-016; oracle: golden; baseline: green

- 전제: 골든 `checkout-flow.<product>.ko.json` 의 (빈)·(성공) 기록. 1절 「결제 흐름」 진입점, `opener` 는 `{ kind: 'paid', paymentId }` 를 낸다. GA4 대역은 놓지 않는다.
- 동작: luck-deep·match-deep 각각 새 저장소로 렌더해 동의 칸을 비운 채 결제 버튼을 누르고 기록을 뜬다. 새 렌더에서 `ux.open_to_unlock.04.consent_checkbox` 를 체크하고 결제 버튼을 눌러 결제창 대역 결과를 기다린 뒤 기록을 뜬다.
- 관측 결과: 빈 경우의 `opener.open` 호출 수가 0 이고 `startCalls.count`·`store.all().length`·`validity.valid`·결제 영역 텍스트·`disabled`·`aria-busy` 가 골든 (빈)과 같다. 성공 경우의 `opener.open` 호출 수가 1 이고 그 인자 전체가 골든 (성공)의 인자와 같으며 새 구매 기록의 상품·금액·대상 아이디와 결제 확인 칸 체크 시각 기록 여부(null 아님)가 골든과 같다.

### TC-epic-20261102-020 결제가 실패하면 바뀌기 전과 같은 실패 표시가 보이고 다시 눌러 결제할 수 있다
verifies: AC-epic-20261102-017; oracle: golden; baseline: green

- 전제: 골든 `checkout-flow.<product>.ko.json` 의 (실패) 기록. `opener` 대역이 처음에는 `{ kind: 'failed', code: 'TEST_FAIL' }` 를 낸다.
- 동작: luck-deep·match-deep 각각 동의 칸을 체크하고 결제 버튼을 누른다. 실패 표시를 기다린 뒤 대역을 `{ kind: 'paid', paymentId }` 로 돌리고 결제 버튼을 다시 누른다.
- 관측 결과: 첫 누름 뒤 결제 영역 텍스트·`pay_error` 의 `role`·결제 버튼 `disabled` 값이 골든 (실패)와 같고 `pay_error` 가 `pay_button` 뒤에 있다. 결제 버튼이 `disabled` 가 아니다. 다시 누른 뒤 `opener.open` 호출 수가 골든의 다시 누른 뒤 값과 같고(첫 누름까지 합쳐 2), `pay_error` 가 사라진다.

### TC-epic-20261102-021 고친 open-to-unlock 인수 시험이 새 판에서 통과하고 제한 사실 문장 검사를 담으며 승인 AC 본문은 그대로다
verifies: AC-epic-20261102-018; oracle: device_manual

- 전제: S5 시험 대상 커밋(결제 화면 배치를 바꾼 판). Product 저장소에서 이 에픽 S3 승인 커밋과 S5 시점 HEAD.
- 동작: 서명자가 그 커밋에서 `corepack pnpm test test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock --reporter=default` 를 돌린다(경로는 open-to-unlock 테스트 계획 4절의 루트). 그 묶음 파일에서 `ux.epic_20261102.04.restriction_sentence` 를 찾는 시험을 찾아 연다. Product 저장소에서 `git diff <이 에픽 S2 승인 커밋>..HEAD -- epics/open-to-unlock/prd.md` 를 본다.
- 관측 결과: 실행 결과 실패가 0건이고 건너뜀이 고치기 전보다 늘지 않았다. 묶음 안에 제한 사실 문장 요소가 있고 그 요소나 조상이 `hidden`·`aria-hidden="true"`·닫힌 `details` 가 아니라고 단언하는 시험이 하나 이상 있고 그 시험이 통과했다. prd.md diff 에서 `### AC-open-to-unlock-` 항목 본문 줄의 변경이 0줄이다. 서명에 커밋 sha, 실행 결과 요약(통과·실패·건너뜀 수), 찾은 시험 이름, diff 범위를 적는다.
