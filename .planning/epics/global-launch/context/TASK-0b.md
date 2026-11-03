# global-launch 설계 사본 — 테스트 계획 원문과 화면 명세 3절 문구

S4a 생산 세션이 S4b 워커(QA TASK-0b·0d 와 구현 task)용으로 옮긴 사본이다. S4b 워커는 Product 를 읽지 못한다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| Product 경로 | 입력 사본 sha256 |
|---|---|
| epics/global-launch/test-plan.md | 4f7bba77ad29592e6ee596b2d07df24f868cd7e0f948bef3c49c24790eb0f08f |
| epics/global-launch/ux/screens/UX-global-launch-01.md | 512ae93c5404595a881e6afda89fbc22b701a2030e299de0a5dee9b9e80938e8 |
| epics/global-launch/ux/screens/UX-global-launch-02.md | 347fa0a065863df784ab4c498329560d15ec51ffb45c140ac31bb2ee98ade3f8 |
| epics/global-launch/ux/screens/UX-global-launch-03.md | 8a5b7781058d14d0dae5ce01ac0d451b19c5bb9051de1aaceb62d8ed0d42bf06 |
| epics/global-launch/ux/screens/UX-global-launch-04.md | c43f783127336183af3a1c954c785bda971318c32253a6a74d38a0bc1ed85055 |
| epics/global-launch/ux/screens/UX-global-launch-05.md | 09b0488ca74a8a9b7488b6112a296b585f360744aaac2d1f6e62b7da15023353 |
| epics/global-launch/ux/screens/UX-global-launch-06.md | c433af01dcaf5e2f23129a77487cbc69ecb05e42e3829560558602f5528ffc1e |

화면 명세 2절(상태별 명세)과 4절(Key)은 brief.md 5절에 있다.

## 2. 테스트 계획 원문

### 머리말

TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
`verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-global-launch-001 en 첫 화면은 lang en 이고 고정 문구가 영어 사전 값이다', ...)`. 테스트 태그에는 두지 않는다.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
지금 동작이 그대로인지 보는 새 TC(예: 이관 전후 같은 값)는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 작성 task 검증의 red-first 가 S3 승인본의 이 칸을 보고 green 을 받아 준다. 동작을 바꾸는 TC 에는 붙이지 않는다.

### 1. 범위와 전략

이 에픽의 위험은 여덟이다. EU·영국 접속에 결제창을 여는 요소가 나가거나 서버가 결제 시작을 받는 일(REQ-global-launch-010·011, NFR-global-launch-01), 접속 갈래(한국·해외 판매·나라 모름·EU·영국·막는 나라)와 화면 언어의 조합에서 가격·통화·채널이 틀리는 일(REQ-global-launch-005·006·019·020·023), 엑심베이 결제가 금액·통화 대조 없이 결제 확인되거나 결제 하나로 다른 구매가 결제 확인되는 일(REQ-global-launch-007), 영어 화면에 한글 문구가 대신 나오는 일(REQ-global-launch-002·003·008·016), 로케일 없는 경로의 첫 진입 언어가 틀리는 일(REQ-global-launch-021·024), 달러 결제 환불이 원화로 바뀌거나 국내와 다른 기준으로 판정되는 일(REQ-global-launch-018), 결제 확인하지 못한 엑심베이 구매가 결과를 받기 전 구매와 같게 보여 손님이 문의처를 못 보거나 반대로 결과를 받기 전 구매에 안내가 나오는 일(REQ-global-launch-025), 결제 화면을 연 뒤 EU·영국 접속으로 거절된 결제 시작이 실패 안내와 다시 누를 버튼으로 보이는 일(REQ-global-launch-026)이다. 엑심베이 채널 키가 빈 환경에서 국내 결제까지 멈추는 일(Q-global-launch-19 답 "국내는 그대로")도 함께 본다.

그래서 접속 판정·판매 제안·결제 시작·결제 확인·환불·첫 진입 언어는 ADR-0012~9003 6절의 순수 함수와 의존성 주입 함수를 직접 부르는 integration TC 로 나라 코드 표 전체를 덮고, 화면은 ADR-0012·9003 의 시험 진입점(`resultPageElement`·`matchPageElement`·`invitePageElement`·`localePageElement`·ADR-0004 `checkoutScreenElement`)을 HTML 로 렌더해 Key 로 요소를 찾는 integration TC 로, 결제 진행·실패·거절 뒤 안내와 열어보기 클릭 같은 상태 전환은 ADR-0012 시험 진입점 `checkoutFlowScreenElement` 와 ADR-0001 `OpenStepReport` 를 jsdom 에서 누르는 widget TC 로 덮는다. 엑심베이 테스트 결제창, 운영 배포 체크리스트, 검증 배포의 연기 테스트, 90일 지표처럼 코드로 판정할 수 없는 AC 는 device_manual TC 로 사람 서명을 받는다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR 6절) |
|---|---|---|
| integration | Node 환경 프로세스 안에서 순수 함수·서버 함수·시험 진입점을 부르고 반환값·저장소 상태·렌더 HTML 을 본다. 저장소는 ADR-0001 `MemoryPurchaseStore`(ADR-0013 가 더한 `all()`)나 기존 시험 대역 `sqliteD1()` 위의 D1 저장소, 포트원 설정은 `TEST_PORTONE_CONFIG`(엑심베이 키 없는 환경은 `TEST_PORTONE_CONFIG_NO_EXIMBAY`), 결제 조회는 ADR-0013 `createFakePaymentLookup`, 결제 확인 전 엑심베이 행은 `eximbayPendingRecord`, 결제 취소는 호출을 세는 `PaymentCanceller` 스텁, 시계는 고정 `Clock` 이다 | ADR-0012 `classifyAccess`·`normalizeCountry`·`EU_UK_COUNTRY_CODES` 등 상수·`withAccessCountryHeader`·`saleContextFor`·`resolveSaleOffer`·`formatPriceLine`·`startCheckout`·`startCheckoutForTest`·`checkoutStartOutcomeOf`·`checkoutStartOutcomeOfResult`·`checkoutPayReducer`·`payButtonCount`·`resultPageElement`·`matchPageElement`·`invitePageElement`·`getSaleMessages`, ADR-0013 `getPortOneConfig`·`checkEximbayPaid`·`settleEximbayPayment`·`getReportView`(`unconfirmed` 갈래)·`getUnconfirmedMessages`·`UNCONFIRMED_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_KO`·`getRefundContact`·`countConfirmedByChannel`·`formatRefundAmount`, ADR-0014 `pickEntryLocale`·`entryResponseForTest`·`localePageElement`·`createFreeResultForTest`·`createMatchForTest`·`missingMessageKeys`·`emptyMessageKeys`·`pickLegalEdition`·`legalHref`·`hangulCount`·`visibleText`, ADR-0015 `checkLaunchReadiness`·`parseLaunchChecklist`, ADR-0002 `runRefund`·`decideRefund`·`formatRefundOutcome` |
| widget | jsdom 에서 ADR-0012 `checkoutFlowScreenElement`(운영 결제 화면과 같은 컴포넌트에 `start` 를 `startCheckoutForTest` 로, `opener` 를 대역으로 바꾼 요소)·ADR-0001 `OpenStepReport` 를 `@testing-library/react` 로 렌더하고 `[data-ux-key="..."]` 로 요소를 찾아 누름 이벤트를 준다. `opener`·`startCalls`·`fetch` 는 테스트가 넣는다 | ADR-0012 `checkoutFlowScreenElement`·`CheckoutPayFlow`·`CHECKOUT_PAYMENT_MESSAGES_EN`·`getCheckoutPaymentMessages`·`getSaleMessages`·`PaymentWindowOpener`, ADR-0014 `OPEN_STEP_MESSAGES_EN`·`openReport`(locale) |
| golden | 쓰지 않는다. 이 에픽은 새 배치를 만들지 않고 문구와 요소 있음·없음이 AC 의 관측 대상이라 픽셀 비교가 AC 를 더 덮지 않는다 | — |
| device_manual | 사람이 검증 배포본·운영 배포 체크리스트·운영 구매 기록과 포트원 콘솔을 보고 `sdlc sign` 으로 서명한다 | — |

공통 규칙:

- 스위치: CI job 환경에 `GLOBAL_LAUNCH` 가 없다(ADR-0015 7절). 그래서 자동 TC 는 환경 값에 기대지 않는다. 시험 진입점과 `startCheckoutForTest` 는 `globalLaunch` 인자(기본 true)를 쓰고, `entryResponseForTest` 는 `globalLaunch` 칸(기본 true)을 쓰며, `getSaleContext`·`isLocaleEnabled` 를 지나는 경로는 `vi.mock` 으로 `isGlobalLaunchEnabled` 가 true 를 내게 한다. 각 파일 머리에서 `isLocaleEnabled('en')` 이 true 인지 먼저 단언한다.
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꿔 `access-country-source`·`report-content` 를 부를 수 있게 한다.
- UX Key: 이 에픽 Key 는 `uxKeyGL(screen, element)` 로 만든 문자열과 레지스트리 Key 문자열(`uxkey:` 를 뗀 값)을 둘 다 상수로 두고 같은지 먼저 확인한 뒤 쓴다. open-to-unlock 이 단 요소(리포트 자리 `ux.open_to_unlock.01.*`·`02.*`, 결제 화면 `ux.open_to_unlock.04.*`, 약관 `ux.open_to_unlock.03.*`)는 open-to-unlock 레지스트리 문자열로 찾는다(UXDR-0012 2절 Key, `keys.md` N절).
- 결제창을 여는 요소: `payButtonCount(root)`(ADR-0012 6절)로 센다. 테스트 머리에서 손으로 만든 DOM 조각(`ux.open_to_unlock.04.pay_button` 하나와 `ux.global_launch.02.buy_button` 하나, 그 밖의 Key 요소 둘)에서 값이 2 이고 빈 조각에서 0 인지 먼저 단언한다. 셈 도우미가 늘 0 을 내 EU·영국 TC 가 거짓 통과하는 일을 막는다.
- 한글 글자 수: `hangulCount(visibleText(root), exclude)` 로 센다. `exclude` 는 그 TC 가 손님 입력으로 넣은 값(출생지 도시 이름, 이름 칸이 있으면 그 값)이다. 테스트 머리에서 `hangulCount('Life 원 Flow') === 1`, `hangulCount('ㄱ') === 1`, `hangulCount('서울 Seoul', ['서울']) === 0` 을 먼저 단언한다. 이 에픽 TC 의 생년월일 픽스처는 숫자뿐이고 출생지는 넣지 않는다(넣는 TC 는 영문 도시 이름 `Seoul` 을 쓴다).
- 한국어 화면의 대조값: "이 에픽 전 배포본의 로케일 ko 화면" 은 같은 진입점을 `globalLaunch: false` 로 렌더하거나 부른 값이다. ADR-0012 2절이 스위치를 끄면 이 에픽 전 동작이라고 정했다. 그 대조값과 견주는 TC 는 테스트 머리에서 `globalLaunch: false` 의 결과가 국내 채널·KRW·`domesticPriceKrw(product)` 인지 먼저 단언한다.
- 나라 코드 표: 테스트 안 상수로 PRD 용어집 eu_uk_access·eu_uk_dependent_territory 의 38개를 따로 적는다(EU 27개 AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE, GB, GI IM JE GG AX RE GP MQ GF YT). 구현 상수 `EU_UK_COUNTRY_CODES` 를 그대로 돌리지 않고 이 독립 표를 돈다(TC-global-launch-022 가 둘이 같은지 본다).
- 결제 대행사 결제 요청 수: 서버 시험에서는 `startCheckout` 의 `ready` 결과 수, 브라우저 시험에서는 `PaymentWindowOpener.open` 호출 수다(ADR-0012 2절). 브라우저 시험의 결제 시작 요청 수는 `checkoutFlowScreenElement` 의 `startCalls.count` 이고 새 구매 기록 수는 넘긴 저장소의 `all().length` 다.
- 결제 확인 칸: `checkoutFlowScreenElement` 로 결제 버튼을 누르는 widget TC 는 누르기 전에 `ux.open_to_unlock.04.consent_checkbox` 를 체크한다(ADR-0012 6절 "결제 확인 칸 체크는 시험이 한다").
- 결제 미확인 구매 픽스처: 메모리 저장소에 `eximbayPendingRecord` 로 결제 확인 전 엑심베이 행을 넣고, `createFakePaymentLookup` 에 그 `paymentKey` 의 `PaidPayment`(`status: 'PAID'`)를 주어 `settleEximbayPayment(…, { store, lookup, clock })` 를 먼저 돌린 뒤 같은 저장소를 화면 진입점의 `store` 로 넘긴다(ADR-0013 6절 끝 주석). 금액은 포트원 단위(USD 199 = 1.99)다.
- 시각 픽스처: 환불 TC 는 AC 에 적힌 KST 시각을 그대로 쓴다. 그 밖의 TC 는 기준 결제 확인 시각 C = `2026-11-02T10:00:00+09:00` 을 쓴다.
- 문구 판정의 정본은 화면 명세 3절 표다(UXDR-0013 2절). 이 계획의 입력 사본에 화면 명세가 없어 TC 는 ADR 6절 상수(`SALE_MESSAGES_EN`·`OPEN_STEP_MESSAGES_EN`·`OPEN_STEP_CHECKOUT_MESSAGES_EN`·`CHECKOUT_PAYMENT_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_KO`·`COMMON_ENGLISH_LEGAL_MESSAGES`)를 기대값으로 쓰고, TASK-0b 가 화면 명세 3절 표의 영어 값을 테스트 안 상수로 옮겨 그 상수와 ADR 상수가 글자 그대로 같은지 먼저 단언한다(N절).

### 2. 테스트 케이스

### TC-global-launch-001 en 첫 화면과 생년월일 입력 화면은 200·lang en 이고 고정 문구가 영어 문구 파일 값이다
verifies: AC-global-launch-001; oracle: integration

- 전제: 스위치 켬. 영어 문구 파일 `apps/web/i18n/en/*.json` 을 `JSON.parse` 로 읽는다(데이터 파일 확인).
- 동작: `entryResponseForTest({ url: '/en', acceptLanguage: 'en-US' })` 와 생년월일 입력 경로 같은 꼴을 부르고, `localePageElement({ page: 'home', locale: 'en', country: 'US' })`·`({ page: 'birth', ... })` 를 HTML 로 렌더한다.
- 관측 결과: 두 진입 결과가 `'pass'` 다(막힘·이동이 없어 페이지가 200 으로 렌더된다). 두 HTML 의 `<html>` 의 `lang` 이 `en` 이다. 생년월일 입력 화면의 `ux.global_launch.01.birth_form`·`.birth_date_input`·`.submit_button`·`.match_link` 가 있고, 그 요소들의 보이는 글(`visibleText`)이 각각 영어 문구 파일의 해당 키 값과 같다. 두 페이지 `visibleText` 의 한글 글자 수가 0 이다.

### TC-global-launch-002 en 생년월일 입력에서 만든 개인 결과는 en 경로이고 한글이 없다
verifies: AC-global-launch-002; oracle: integration

- 전제: 스위치 켬. 생년월일 `1990-05-17`, 출생시 `08:30`.
- 동작: `createFreeResultForTest({ birthDate, birthTime, locale: 'en' })` 를 부르고 돌려준 `resultId` 로 `localePageElement({ page: 'result', locale: 'en', country: 'US', params: { id: resultId } })` 를 렌더한다. 같은 입력을 출생지 `Seoul` 로 한 번 더 만든다.
- 관측 결과: 돌려준 `path` 가 `/en/result/<resultId>` 다. 두 결과 페이지에 `ux.global_launch.02.free_result` 가 있고 그 안 글이 비어 있지 않다. 페이지 `visibleText` 에서 손님 입력(`Seoul`)을 뺀 한글 글자 수가 0 이다.

### TC-global-launch-003 en 궁합 초대와 궁합 페이지는 en 경로이고 한글이 없다
verifies: AC-global-launch-003; oracle: integration

- 전제: 스위치 켬. 초대한 사람 생년월일 `1990-05-17`, 상대 `1992-11-03`.
- 동작: `createMatchForTest({ inviterBirthDate, partnerBirthDate, locale: 'en' })` 를 부르고 `invitePageElement({ locale: 'en', country: 'US', id: inviteId })`·`matchPageElement({ locale: 'en', country: 'US', id: matchId })` 를 렌더한다.
- 관측 결과: `invitePath` 가 `/en/` 로, `matchPath` 가 `/en/` 로 시작한다. 초대 페이지에 `ux.global_launch.03.partner_form` 이, 궁합 페이지에 `ux.global_launch.03.free_match` 가 있다. 두 페이지 `visibleText` 의 한글 글자 수가 0 이다.

### TC-global-launch-004 한국어 문구 파일의 키가 영어 문구 파일에 모두 있고 영어 값에 빈 문자열이 없다
verifies: AC-global-launch-004; oracle: integration

- 전제: 저장소의 `apps/web/i18n/ko/`·`apps/web/i18n/en/` 그대로.
- 동작: `missingMessageKeys('ko', 'en')`·`emptyMessageKeys('en')` 를 부른다.
- 관측 결과: 두 결과가 모두 빈 배열이다. 실패 메시지에 빠진 키와 빈 키 목록을 그대로 낸다. `flattenMessageKeys('ko')` 의 크기가 0 이 아니다(빈 사전 비교로 거짓 통과하지 않는다).

### TC-global-launch-005 키 짝 도우미는 빠진 키·빈 값·배열 원소를 잡는다
verifies: AC-global-launch-004; oracle: integration

- 전제: 임시 디렉터리에 `ko/a.json` = `{ "x": "가", "y": { "z": "나" }, "list": ["다", "라"] }`, `en/a.json` = `{ "x": "X", "y": { "z": "  " }, "list": ["D"] }` 를 쓴다.
- 동작: 그 디렉터리를 `root` 로 `missingMessageKeys('ko', 'en', root)`·`emptyMessageKeys('en', root)`·`flattenMessageKeys('ko', root)` 를 부른다.
- 관측 결과: 빠진 키가 `['a.list[1]']`, 빈 키가 `['a.y.z']` 다. `flattenMessageKeys` 의 키 집합이 `a.x`·`a.y.z`·`a.list[0]`·`a.list[1]` 이다. TC-global-launch-004 의 판정 도구가 실제로 결함을 잡는지 본다.

### TC-global-launch-006 en 주요 열네 화면을 US 접속으로 렌더하면 한글이 없다
verifies: AC-global-launch-005; oracle: integration

- 전제: 스위치 켬. 결과·궁합·초대는 픽스처, luck-deep·match-deep 결제 화면은 판매 갈래다.
- 동작: `EN_PAGES_FOR_HANGUL_CHECK` 의 값마다 `localePageElement({ page, locale: 'en', country: 'US' })` 를 렌더한다.
- 관측 결과: `EN_PAGES_FOR_HANGUL_CHECK` 가 `home`·`birth`·`result`·`invite`·`match`·`type`·`system`·`compare`·`terms`·`privacy`·`refund`·`checkout_luck`·`checkout_match` 를 모두 담는다(AC 의 첫 화면, 생년월일 입력, 개인 결과, 궁합 초대, 궁합, 유형, 체계 해설, 체계 비교, 약관 세 페이지, 두 결제 화면). 화면마다 `visibleText` 의 한글 글자 수가 0 이고 실패 메시지에 화면 이름과 한글이 든 첫 조각을 낸다.

### TC-global-launch-007 배포 준비 판정은 모델 검수·운영자 훑어봄이 영어판 켜기 시각보다 앞서 확인됨일 때만 ready 다
verifies: AC-global-launch-006; oracle: integration

- 전제: 체크리스트 마크다운 픽스처 셋. (a) `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 의 앞 일곱 항목이 모두 `확인됨` 이고 확인 시각이 `2026-11-10T09:00:00+09:00` 이전 (b) (a) 에서 `모델 검수` 확인 시각만 `2026-11-10T09:00:00+09:00` (c) (a) 에서 `운영자 훑어봄` 상태만 `미확인`.
- 동작: 각 픽스처에 `parseLaunchChecklist` 를 부르고 `checkLaunchReadiness(items, new Date('2026-11-10T09:00:00+09:00'))` 를 부른다. 실행기 시간대를 `TZ=UTC` 로 둔다.
- 관측 결과: (a) 는 `{ ready: true }`, (b) 는 `ready: false` 이고 `blocking` 에 `모델 검수` 가 있다(같은 시각은 앞서지 않는다), (c) 는 `ready: false` 이고 `blocking` 에 `운영자 훑어봄` 이 있다. `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 에 `모델 검수`·`운영자 훑어봄` 이 있다.

### TC-global-launch-008 운영 배포 체크리스트에 모델 검수 기록과 운영자 훑어봄 확인이 영어판 켜기 전 시각으로 있다
verifies: AC-global-launch-006; oracle: device_manual

- 전제: 영어 로케일을 켠 운영 배포가 끝났다. Source `.planning/epics/global-launch/deploy-checklist.md`(ADR-0015 6절).
- 동작: 사람이 체크리스트의 `모델 검수`·`운영자 훑어봄`·`영어판 켜기 배포` 행을 읽는다.
- 관측 결과: `모델 검수` 근거 칸에 검수한 대상 목록·고친 내용·검수 날짜·검수한 커밋 sha 가 있고, `운영자 훑어봄` 근거 칸에 훑어본 화면 목록과 확인한 사람이 있다. 두 행의 상태가 `확인됨` 이고 확인 시각이 `영어판 켜기 배포` 행의 영어판을 연 시각보다 앞선다. `영어판 켜기 배포` 근거 칸의 `git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n` 종료 코드가 0 이다. 서명에 체크리스트 커밋 sha 를 적는다.

### TC-global-launch-009 US·SG 접속의 en·ko 두 결제 화면 여덟 개는 모두 US$1.99 이고 원화 표시가 없다
verifies: AC-global-launch-007; oracle: integration

- 전제: 스위치 켬.
- 동작: country `US`·`SG` × locale `en`·`ko` × 상품 luck-deep·match-deep 로 `checkoutScreenElement` 를 렌더한다(ADR-0012 6절이 더한 `country`·`globalLaunch` 칸).
- 관측 결과: 여덟 화면 모두 `ux.global_launch.04.price` 가 하나 있고 그 글에 `1.99` 와 `$` 가 있다. en 은 `US$1.99 · One-time payment`, ko 는 `US$1.99 · 한 번만 결제` 와 같다(`formatPriceLine` 값). 화면 `visibleText` 에 `원` 글자와 `₩` 가 없고 `domesticPriceKrw(product)` 를 `formatKrwDigits` 로 쓴 글도, 쉼표 없는 숫자 글도 없다.

### TC-global-launch-010 해외 판매 접속의 결과·궁합 안내 자리 가격 줄은 결제 화면 가격과 같다
verifies: AC-global-launch-007, AC-global-launch-005; oracle: integration

- 전제: 스위치 켬.
- 동작: country `US` × locale `en`·`ko` 로 `resultPageElement`·`matchPageElement` 와 같은 조건의 `checkoutScreenElement`(luck-deep·match-deep)를 렌더한다.
- 관측 결과: 결과 페이지 `ux.global_launch.02.offer_price` 의 글이 luck-deep 결제 화면 `ux.global_launch.04.price` 의 글과 같고, 궁합 페이지 `ux.global_launch.03.offer_price` 의 글이 match-deep 결제 화면의 글과 같다(UXDR-0012 2절 "같은 값"). en 결과 페이지 `ux.global_launch.02.offer_area` 안에 한글과 `원` 이 없다.

### TC-global-launch-011 US 접속 en·ko 의 두 상품 결제 시작 네 건은 엑심베이 채널 USD 199 요청이다
verifies: AC-global-launch-008; oracle: integration

- 전제: 메모리 저장소. 스위치 켬.
- 동작: country `US` × locale `en`·`ko` × 상품 luck-deep·match-deep 로 `startCheckoutForTest(input, store)` 를 부른다.
- 관측 결과: 네 결과 모두 `status: 'ready'` 이고 `checkout.channelKey` 가 `TEST_PORTONE_CONFIG.channelKeys.eximbay`(`'channel-eximbay-test'`), `checkout.currency` 가 `'USD'`, `checkout.totalAmount` 가 `199` 다. `toPortOneAmount('USD', USD_PRICE_MINOR)` 가 `199` 이고 `formatMajorAmount('USD', 199)` 가 `'1.99'` 다(199 가 1.99달러에 해당하는 값이라는 S3 단위 결정, ADR-0013 2절). en 의 `checkout.locale` 은 `'EN_US'`, ko 는 `'KO_KR'` 다. `store.all()` 의 네 행이 `payChannel: 'eximbay'`, `currency: 'USD'`, `amount: 199`, 결제 확인 전이고 각 행의 `paymentKey` 가 그 결과의 `checkout.paymentId` 와 같다.

### TC-global-launch-012 엑심베이 테스트 결제창 하나에 해외 카드 선택지가 있고 테스트 카드로 결제를 마친다
verifies: AC-global-launch-009; oracle: device_manual

- 전제: ADR-0015 2절 3 의 검증 배포(`GLOBAL_LAUNCH=on`, `ALLOW_TEST_COUNTRY=1`, 엑심베이 테스트 채널 키). 데스크톱 Chrome 에 `x-crossfate-test-country: US` 헤더를 붙이는 확장을 켠다.
- 동작: 사람이 `/en` 에서 결과를 만들고 luck-deep 결제 화면에서 결제 확인 칸을 체크하고 `Pay now` 를 누른다. 열린 결제창에서 해외 카드를 골라 엑심베이 테스트 카드로 결제한다.
- 관측 결과: 결제창이 하나만 열리고 그 안에 해외 카드 결제 선택지가 있다. 결제창 금액이 US$1.99 다. 결제가 끝나 결과 페이지로 돌아오고 리포트 자리에 열어보기 버튼이 보인다. 결과를 체크리스트 `검증 배포 확인` 근거 칸에 적고 서명에 미리보기 주소와 커밋 sha 를 적는다.

### TC-global-launch-013 엑심베이 결제 대조는 (1.99, USD) 만 match 다
verifies: AC-global-launch-010; oracle: integration

- 전제: 없음.
- 동작: `checkEximbayPaid` 에 `{ total: 199, currency: 'USD' }`·`{ total: 99, currency: 'USD' }`·`{ total: 199, currency: 'KRW' }`·`{ total: 99, currency: 'KRW' }`·`{ total: 199, currency: 'usd' }` 를 넣는다.
- 관측 결과: 차례로 `match`·`amount_mismatch`·`currency_mismatch`·`currency_mismatch`·`currency_mismatch` 다(통화는 대소문자를 바꾸지 않고 `'USD'` 와 견준다, ADR-0013 6절).

### TC-global-launch-014 금액이나 통화가 다른 엑심베이 결제는 결제 확인되지 않고 리포트에 열어보기 버튼이 없다
verifies: AC-global-launch-010; oracle: integration

- 전제: 메모리 저장소에 `startCheckoutForTest`(country `US`, locale `en`, luck-deep)로 만든 엑심베이 구매 셋 A·B·C. `createFakePaymentLookup` 이 A·B·C 의 `paymentKey` 에 각각 `{ status: 'PAID', total: 199, currency: 'USD' }`·`{ status: 'PAID', total: 99, currency: 'USD' }`·`{ status: 'PAID', total: 199, currency: 'KRW' }` 를 낸다. 고정 시계 C.
- 동작: 각 구매에 `settleEximbayPayment({ purchaseId, paymentId: paymentKey }, { store, lookup, clock })` 를 부르고, 세 구매의 대상으로 `resultPageElement({ locale: 'en', country: 'US', id })` 를 렌더한다.
- 관측 결과: A 는 `{ status: 'settled' }` 이고 저장소 행이 결제 확인 상태다. B 는 `rejected`·`amount_mismatch`, C 는 `rejected`·`currency_mismatch` 이고 두 행은 결제 확인 전 그대로다(`paymentConfirmedAt` 없음). B·C 행의 `settleFailure` 는 차례로 `'amount_mismatch'`·`'currency_mismatch'` 이고 `settleCheckedAt` 이 C 다(ADR-0013 2절 5)). A 행의 `settleFailure` 는 null 이다. A 의 결과 페이지에는 `ux.open_to_unlock.01.open_button` 이 있고 B·C 의 결과 페이지에는 `ux.open_to_unlock.01.open_button` 이 없다. 같은 A 에 한 번 더 부르면 `already_settled` 다.

### TC-global-launch-015 결제 하나의 paymentId 로 다른 엑심베이 구매를 결제 확인하지 못한다
verifies: AC-global-launch-010; oracle: integration

- 전제: TC-global-launch-014 와 같은 꼴로 엑심베이 구매 P·Q. `createFakePaymentLookup` 은 P 의 `paymentKey` 에 `{ status: 'PAID', total: 199, currency: 'USD' }` 를 내고 `calls` 에 호출을 쌓는다. 국내 구매 R 하나(`globalLaunch: false` 로 만든 것).
- 동작: `settleEximbayPayment({ purchaseId: Q.id, paymentId: P.paymentKey })`, `settleEximbayPayment({ purchaseId: R.id, paymentId: R.paymentKey })`, `settleEximbayPayment({ purchaseId: 'missing', paymentId: P.paymentKey })` 를 부른다. 이어 저장소의 `markSettled(Q.id, P.paymentKey, C, 'eximbay')` 를 바로 부른다.
- 관측 결과: 첫 호출은 `payment_mismatch` 이고 `lookup.calls` 가 비어 있으며 Q 는 결제 확인 전 그대로다. 둘째는 `not_eximbay`, 셋째는 `not_found` 다. `markSettled` 는 `{ result: 'not_settled', reason: 'payment_mismatch' }` 이고 Q 는 그대로다(ADR-0013 3절 리스크 셋째 행).

### TC-global-launch-016 en 결제 확인 리포트의 열기 전 자리는 목차·안내·고지·버튼이 있고 한글이 없다
verifies: AC-global-launch-011; oracle: integration

- 전제: 메모리 저장소에 결제 확인 상태이고 열람 시각이 없는 luck-deep 구매와 match-deep 구매. 리포트·궁합 유료 항목 원천은 open-to-unlock 테스트 계획과 같은 모듈 대체 픽스처이고, 대체 원천은 `locale` 인자가 `'en'` 이면 영어 픽스처, 아니면 한국어 픽스처를 낸다(ADR-0014 6절).
- 동작: `resultPageElement({ locale: 'en', country: 'US', id })`·`matchPageElement({ locale: 'en', country: 'US', id })` 를 렌더한다.
- 관측 결과: 결과 페이지에 `ux.open_to_unlock.01.toc`·`.pre_open_notice`·`.anyone_opens_notice`·`.open_button` 이, 궁합 페이지에 `ux.open_to_unlock.02.` 의 같은 넷이 있다. 두 페이지의 `ux.open_to_unlock.01.report_area`·`02.report_area` 안 `visibleText` 의 한글 글자 수가 0 이다. 안내·고지·버튼 글이 `OPEN_STEP_MESSAGES_EN` 의 `notice`·`anyoneOpensNotice`·`openButton` 과 같다. 원천이 `locale: 'en'` 으로 불렸다.

### TC-global-launch-017 en 리포트 자리에서 열어보기를 누르면 같은 자리에 영어 본문이 보인다
verifies: AC-global-launch-011; oracle: widget

- 전제: jsdom. TC-global-launch-016 과 같은 구매·픽스처. 전역 `fetch` 를 대체해 요청 본문을 기록하고 `openReport(body, request, { store, ... })` 로 응답을 만든다. luck-deep·match-deep 각각.
- 동작: `OpenStepReport` 를 `locale: 'en'`·`OPEN_STEP_MESSAGES_EN` 으로 렌더하고 `ux.open_to_unlock.01.open_button`(match-deep 은 `02.open_button`)을 누른다.
- 관측 결과: 요청 본문의 `locale` 이 `'en'` 이다. 같은 `report_area` 요소 안에 `section_body` 가 하나 이상 생기고 영어 픽스처 본문 문장이 있으며 `report_area` 안 `visibleText` 의 한글 글자 수가 0 이다. 저장소 행에 열람 시각이 남는다.

### TC-global-launch-018 엑심베이 결제 확인 건수를 세면 2이고 두 기록은 USD 1.99 다
verifies: AC-global-launch-012; oracle: integration

- 전제: 기존 시험 대역 `sqliteD1()`(open-to-unlock 테스트 계획 4절) 위에 이관 `<다음 번호>_purchase_currency_channel.sql` 까지 적용한다. D1 저장소로 엑심베이 구매 둘(결제 확인)과 결제 확인 전 엑심베이 구매 하나, 국내 구매 셋(결제 확인)을 만든다. 이관 전 스키마로 넣은 국내 행 하나를 함께 둔다.
- 동작: `countConfirmedByChannel(db, 'eximbay')`·`countConfirmedByChannel(db, 'domestic')` 를 부른다.
- 관측 결과: eximbay 결과는 `count: 2` 이고 `purchases` 두 행 모두 `currency: 'USD'`, `amount: 199`, `amountMajor: '1.99'` 다. 결제 확인 전 엑심베이 구매는 들지 않는다. domestic 결과는 `count` 가 4(이관 전 행이 기본값 `'domestic'`·`'KRW'` 로 읽힌다)이고 모두 `currency: 'KRW'` 다. `GLOBAL_LAUNCH_PURCHASE_COLUMNS` 의 네 칸(`currency`·`pay_channel`·`settle_failure`·`settle_checked_at`)이 이관 뒤 표에 있다.

### TC-global-launch-019 EU·영국 일곱 나라의 en·ko 결과·궁합·두 결제 화면에는 결제창을 여는 요소가 없다
verifies: AC-global-launch-013; oracle: integration

- 전제: 스위치 켬. 결과·궁합은 결제 기록이 없는 픽스처다.
- 동작: country `DE`·`FR`·`IE`·`GB`·`JE`·`GI`·`RE` × locale `en`·`ko` 로 `resultPageElement`·`matchPageElement`·`checkoutScreenElement`(luck-deep·match-deep)를 렌더한다. 대조로 `US`(en)·`KR`(ko) 의 같은 네 화면을 렌더한다.
- 관측 결과: EU·영국 쉰여섯 화면 모두 `payButtonCount` 가 0 이고 `ux.global_launch.02.offer_price`·`03.offer_price`·`04.price` 와 `ux.open_to_unlock.04.consent_checkbox` 가 없으며 결제 화면 경로를 가리키는 `a[href]` 가 없다(숨김 처리 포함, UXDR-0012 2절). 결제 화면에는 `ux.global_launch.04.eu_unavailable_notice` 가 있다. 대조 여덟 화면은 모두 `payButtonCount` 가 1 이상이다.

### TC-global-launch-020 EU·영국 서른여덟 나라 코드의 결제 시작 요청은 모두 거절되고 기록과 결제 요청이 없다
verifies: AC-global-launch-014; oracle: integration

- 전제: 메모리 저장소 하나. 스위치 켬.
- 동작: 독립 표의 38개 × locale `en`·`ko` × 상품 luck-deep·match-deep 152건마다 `startCheckoutForTest(input, store)` 를 부른다. 나라 코드는 대문자 그대로와 소문자 둘 다 돈다.
- 관측 결과: 모든 결과가 `{ status: 'rejected', code: 'sale_unavailable' }` 이고 `ready` 결과 수가 0 이며 `store.all().length` 가 0 이다. 같은 입력으로 `resolveSaleOffer` 는 `kind: 'unavailable'`, `reason: 'eu_uk'` 다.

### TC-global-launch-021 진입점은 손님이 보낸 나라 헤더를 버리고 시험 나라 헤더는 시험 환경 값이 있을 때만 읽는다
verifies: AC-global-launch-013, AC-global-launch-014; oracle: integration

- 전제: `ALLOW_TEST_COUNTRY` 를 두지 않은 기본 환경.
- 동작: 헤더 `x-crossfate-access-country: US`·`x-crossfate-test-country: US` 를 단 요청으로 `withAccessCountryHeader(request, 'de', {})`, `withAccessCountryHeader(request, 'de', { ALLOW_TEST_COUNTRY: '1' })`, `withAccessCountryHeader(request, undefined, {})` 를 부른다.
- 관측 결과: 첫째는 `readAccessCountry(headers)` 가 `'DE'` 이고 시험 헤더가 없다. 둘째는 `'US'` 이고 시험 헤더가 없다. 셋째는 `ACCESS_COUNTRY_HEADER` 가 없어 `readAccessCountry` 가 null 이다. 손님 헤더로 EU·영국 막기를 피할 수 없다(ADR-0012 3절 리스크 첫 행).

### TC-global-launch-022 접속 갈래 판정은 PRD 용어집의 나라 목록과 순서를 따른다
verifies: AC-global-launch-014, AC-global-launch-017, AC-global-launch-026; oracle: integration

- 전제: 테스트 안 독립 표(1절 공통 규칙).
- 동작: `EU_MEMBER_COUNTRY_CODES`·`EU_UK_DEPENDENT_TERRITORY_CODES`·`EU_UK_COUNTRY_CODES`·`UNKNOWN_COUNTRY_CODES`·`BLOCKED_COUNTRY_CODES` 를 읽고, `classifyAccess` 에 독립 표 38개, `'KR'`, `'kr'`, `' kr '`, `'SA'`·`'QA'`·`'CN'`, `'US'`·`'SG'`·`'JP'`·`'AU'`·`'BR'`·`'MF'`, `null`·`undefined`·`''`·`'XX'`·`'xx'`·`'T1'`·`'USA'`·`'1A'` 를 넣는다.
- 관측 결과: 상수가 독립 표와 원소·개수(27·10·38·2·3)가 같다. 38개는 `eu_uk`, KR 셋은 `kr`, SA·QA·CN 은 `blocked`, US·SG·JP·AU·BR·MF 는 `overseas`(MF 는 용어집 목록 밖이라 넣지 않는다, PRD N절), 나머지는 `unknown` 이다.

### TC-global-launch-023 같은 생년월일의 무료 결과와 무료 궁합은 DE·GB·JE·US 에서 같다
verifies: AC-global-launch-015; oracle: integration

- 전제: 스위치 켬. TC-global-launch-002·003 의 생년월일.
- 동작: `createFreeResultForTest({ ..., locale: 'en' })` 로 결과 하나를 만들고 country `DE`·`GB`·`JE`·`US` 로 `resultPageElement` 를 렌더한다. 나라마다 결과를 따로 만든 경우도 돈다. 궁합은 `createMatchForTest` 와 `matchPageElement` 로 같은 넷을 돈다.
- 관측 결과: 네 결과 페이지의 `ux.global_launch.02.free_result` 안 HTML 이 글자 그대로 같고(무료 결과 구획 목록과 결과 문장), 따로 만든 네 결과의 그 HTML 도 서로 같다. 네 궁합 페이지의 `ux.global_launch.03.free_match` 안 HTML 이 같다. DE·GB·JE 페이지에도 `free_result`·`free_match` 가 있다.

### TC-global-launch-024 DE·GB 접속 en·ko 결과 페이지 안내 자리는 결제 버튼 대신 화면 언어의 결제 불가 안내다
verifies: AC-global-launch-016; oracle: integration

- 전제: 스위치 켬.
- 동작: country `DE`·`GB` × locale `en`·`ko` 로 `resultPageElement` 를 렌더한다.
- 관측 결과: 네 화면 모두 `ux.global_launch.02.offer_area` 안에 `ux.global_launch.02.offer_title` 과 `ux.global_launch.02.eu_unavailable_notice` 가 있고 `buy_button`·`offer_price` 가 없다. 안내 글이 en 은 `SALE_MESSAGES_EN.unavailableNotice` 와 같고 한글 글자 수가 0, ko 는 `SALE_MESSAGES_KO.unavailableNotice` 와 같고 한글 글자 수가 1 이상이다. `getSaleMessages('en')`·`getSaleMessages('ko')` 가 두 상수와 같다.

### TC-global-launch-025 US·SG·JP·AU·BR 접속은 en·ko 모두 결제 버튼이 있고 결제를 시작할 수 있다
verifies: AC-global-launch-017; oracle: integration

- 전제: 메모리 저장소. 스위치 켬.
- 동작: country `US`·`SG`·`JP`·`AU`·`BR` × locale `en`·`ko` 로 `resultPageElement` 를 렌더하고 같은 조건으로 luck-deep `startCheckoutForTest` 를 부른다.
- 관측 결과: 열 화면 모두 `ux.global_launch.02.buy_button` 이 있고 `payButtonCount` 가 1 이상이다. 열 결제 시작이 모두 `ready` 다.

### TC-global-launch-026 SA·QA·CN 접속의 en 경로 요청은 ko 요청과 같은 차단 응답이다
verifies: AC-global-launch-017; oracle: integration

- 전제: 스위치 켬.
- 동작: cfCountry `SA`·`QA`·`CN` 마다 `entryResponseForTest({ url: '/en', cfCountry })`·`({ url: '/ko', cfCountry })` 를 부른다. 스위치를 끈 `({ url: '/ko', cfCountry, globalLaunch: false })` 도 부른다.
- 관측 결과: 아홉 결과 모두 `'pass'` 가 아닌 `Response` 다. 나라마다 en·ko·스위치 끔 세 응답의 상태 코드와 본문 글이 같다(이 에픽 전 차단 응답 그대로, ADR-0014 2절).

### TC-global-launch-027 en 약관 세 페이지는 US·SG·JP·KR 에서 같은 본문이고 한글이 없다
verifies: AC-global-launch-018; oracle: integration

- 전제: 스위치 켬.
- 동작: page `terms`·`privacy`·`refund` × country `US`·`SG`·`JP`·`KR` 로 `localePageElement({ page, locale: 'en', country })` 를 렌더한다. `pickLegalEdition({ locale: 'en', country })` 를 같은 넷과 `null`·`DE` 로 부른다.
- 관측 결과: 페이지마다 네 나라의 `ux.global_launch.05.legal_body` 안 HTML 이 글자 그대로 같고 `visibleText` 의 한글 글자 수가 0 이다. `pickLegalEdition` 은 모두 `COMMON_ENGLISH_LEGAL_EDITION`(`'GLOBAL.en'`)이다. `apps/web/i18n/legal/GLOBAL.en.json` 을 `JSON.parse` 로 읽은 값의 모든 문자열에 한글이 없다.

### TC-global-launch-028 en 결제 화면은 고지 다섯 요소가 영어이고 약관·환불 링크가 /en/legal 이다
verifies: AC-global-launch-019; oracle: integration

- 전제: 스위치 켬.
- 동작: country `US`·`KR` × luck-deep·match-deep 로 locale `en` 의 `checkoutScreenElement` 를 렌더한다.
- 관측 결과: 네 화면 모두 `ux.open_to_unlock.04.consent_checkbox`·`.consent_label`·`.withdrawal_notice`·`.anyone_opens_notice`·`.pay_button`·`.delivery_method` 가 있고 그 글이 `OPEN_STEP_CHECKOUT_MESSAGES_EN` 의 해당 칸과 같으며(결제 버튼 `Pay now`) 다섯 요소 글의 한글 글자 수가 0 이다. `ux.global_launch.04.terms_link`·`.refund_link` 의 `href` 가 `legalHref('en', TERMS_SLUG)`·`legalHref('en', REFUND_POLICY_SLUG)` 이고 `/en/legal/` 로 시작한다. 화면 안의 다른 약관 링크(`a[href*="/legal/"]`)도 모두 `/en/legal/` 로 시작한다.

### TC-global-launch-029 en 환불 정책은 국내와 같은 기준 두 문장과 결제 통화 그대로 환불 문장을 영어로 담는다
verifies: AC-global-launch-020; oracle: integration

- 전제: 스위치 켬. `apps/web/i18n/legal/global-en-clauses.json` 을 `JSON.parse` 로 읽는다.
- 동작: `localePageElement({ page: 'refund', locale: 'en', country: 'US' })` 를 렌더한다.
- 관측 결과: 읽은 값이 `COMMON_ENGLISH_LEGAL_MESSAGES` 와 엄격히 같다. `ux.global_launch.05.legal_body` 안에 `ux.open_to_unlock.03.clause_open_start`·`.clause_refund_window`·`ux.global_launch.05.refund_same_currency` 가 있고 글이 각각 `openTerms.clauseOpenStart`·`openTerms.clauseRefundWindow`·`refundSameCurrency` 와 같다. 뜻 확인으로 `clauseOpenStart` 글이 `/open/i` 와 `/change of mind/i` 에, `clauseRefundWindow` 글이 `/KST/`·`/7/`·`/full refund/i` 에, `refundSameCurrency` 글이 `/currency/i` 와 `/(US\$|USD|dollar)/i` 에 맞는다. `refund_same_currency` 는 문서 순서에서 `ux.open_to_unlock.03.clause_toc_preview` 뒤다(ADR-0014 2절). 세 글의 한글 글자 수가 0 이다.

### TC-global-launch-030 열지 않았고 기간 안인 달러 결제는 USD 1.99 취소 요청 한 번이다
verifies: AC-global-launch-021; oracle: integration

- 전제: 메모리 저장소에 엑심베이 구매 하나(`payChannel: 'eximbay'`, `currency: 'USD'`, `amount: 199`, 결제 확인 `2026-10-01T14:00:00+09:00`, 열람 시각 없음). 호출을 세는 `PaymentCanceller` 스텁. `TZ=UTC`.
- 동작: `runRefund({ purchaseId, inquiryAt: new Date('2026-10-08T23:59:59+09:00') }, { store, canceller, clock })` 를 부르고 결과에 `formatRefundOutcome` 을 부른다.
- 관측 결과: `cancel` 호출이 1회이고 인자가 `{ amount: 199, currency: 'USD', paymentKey: <그 구매의 값> }` 이며 원화 금액(`currency: 'KRW'`)의 호출은 0회다. 구매 기록에 환불 시각이 남는다. 출력에 `환불: 전액 US$1.99 취소 요청함` 이 있고 끝 JSON 줄의 `currency` 가 `'USD'` 다. `formatRefundAmount(199, 'USD')` 는 `'US$1.99'`, `formatRefundAmount(9900, 'KRW')` 는 `'9900원'` 이다.

### TC-global-launch-031 연 달러 결제와 기간이 지난 달러 결제의 환불 실행은 거절이고 기록이 그대로다
verifies: AC-global-launch-022; oracle: integration

- 전제: 엑심베이 구매 둘. X 는 열람 시각이 있다. Y 는 결제 확인 `2026-10-01T14:00:00+09:00`, 열람 시각 없음. `PaymentCanceller` 스텁. `TZ=UTC`.
- 동작: 각 구매의 실행 전 저장소 행을 떠 두고 X 에 기간 안 문의 시각으로, Y 에 `2026-10-09T00:00:00+09:00` 으로 `runRefund` 를 부른다. 같은 입력으로 `decideRefund` 를 부르고, 통화만 KRW 로 바꾼 같은 꼴 국내 구매에도 `decideRefund` 를 부른다.
- 관측 결과: 두 실행 모두 거절로 끝나고 `cancel` 호출이 0회이며 두 행이 실행 전과 같다. 엑심베이 구매와 국내 구매의 `decideRefund` 판정 갈래가 같다(국내와 같은 기준).

### TC-global-launch-032 KR 접속의 en·ko 두 결제 화면과 결제 시작은 이 에픽 전 원화 가격과 국내 채널 KRW 다
verifies: AC-global-launch-023; oracle: integration

- 전제: 메모리 저장소. 대조값은 같은 진입점의 `globalLaunch: false` 결과(1절 공통 규칙).
- 동작: country `KR` × locale `ko`·`en` × luck-deep·match-deep 로 `checkoutScreenElement` 를 렌더하고 `startCheckoutForTest` 를 부른다. 대조로 country `KR`, locale `ko`, `globalLaunch: false` 로 같은 둘을 한다.
- 관측 결과: ko 두 화면의 가격 자리 글이 대조 화면의 가격 자리 글과 같다. en 두 화면의 `ux.global_launch.04.price` 는 `'₩' + formatKrwDigits(domesticPriceKrw(product)) + ' · One-time payment'` 이고 `원` 이 없다. 네 결제 시작 모두 `ready` 이고 `checkout.channelKey` 가 `TEST_PORTONE_CONFIG.channelKeys.domestic`, `currency` 가 `'KRW'`, `totalAmount` 가 `domesticPriceKrw(product)` 이며, ko 의 `checkout` 에서 `paymentId` 를 뺀 칸이 대조 결과와 같다. 저장소 행이 `payChannel: 'domestic'`, `currency: 'KRW'` 다. `formatKrwDigits(1000)` 은 `'1,000'`, `formatKrwDigits(999)` 은 `'999'`, `formatKrwDigits(1234567)` 은 `'1,234,567'` 이다.

### TC-global-launch-033 엑심베이 채널 키가 없는 환경에서도 KR 접속의 국내 결제 시작은 서고 엑심베이 결제 시작은 결과 코드로 거절된다
verifies: AC-global-launch-023; oracle: integration

- 전제: Q-global-launch-19 답 "국내는 그대로"(ADR-0013 2절 채널 키, ADR-0012 2절 `startCheckout` 4)). 메모리 저장소 하나. 스위치 켬. 국내 채널 키 환경 값 이름은 `getPortOneConfig` 가 읽는 이 에픽 전 이름이고 TASK-0b 가 ADR-0013 N절(TASK-0a 기록)에서 옮긴다.
- 동작: (a) `getPortOneConfig({ <국내 키 이름>: 'k-domestic' })`·`getPortOneConfig({ <국내 키 이름>: 'k-domestic', PORTONE_EXIMBAY_CHANNEL_KEY: '' })`·`getPortOneConfig({ <국내 키 이름>: 'k-domestic', PORTONE_EXIMBAY_CHANNEL_KEY: 'k-ex' })`·`getPortOneConfig({ PORTONE_EXIMBAY_CHANNEL_KEY: 'k-ex' })` 를 부른다. (b) `startCheckout(input, saleContextFor({ country, locale, globalLaunch: true }), { store, config: TEST_PORTONE_CONFIG_NO_EXIMBAY, newPaymentId })` 를 country `KR` × locale `ko`·`en`, country `US` × locale `en`·`ko`, country `null` × locale `en`·`ko` 로 luck-deep 각각 부른다. (c) US·en 의 결과를 `checkoutStartOutcomeOfResult` 에 넣고 그 code 로 `checkoutPayReducer({ phase: 'starting' }, { type: 'start_rejected', code })` 를 부른다.
- 관측 결과: (a) 앞 둘은 throw 하지 않고 `channelKeys.eximbay` 가 null, `channelKeys.domestic` 이 `'k-domestic'` 이다. 셋째는 `eximbay` 가 `'k-ex'` 다. 넷째(국내 키 없음)는 throw 한다(이 에픽 전 그대로). (b) KR 두 건과 null·ko 한 건은 `ready` 이고 `checkout.channelKey` 가 `TEST_PORTONE_CONFIG_NO_EXIMBAY.channelKeys.domestic`, `currency` 가 `'KRW'` 다. US 두 건과 null·en 한 건은 예외 없이 `{ status: 'rejected', code: 'channel_unavailable' }` 다. 거절 세 건 뒤 `store.all()` 에 늘어난 행이 없다(구매 기록과 결제 요청 값을 만들지 않는다). (c) 결과가 `{ phase: 'failed' }` 다(UXDR-0014 N절, 실패 안내로 보인다). deps 기본값 경로가 실제 Worker 환경 값을 읽는 것은 이 TC 가 보지 않는다(ADR-0015 7절 전제 b, 2절 2 의 국내 결제 연기 테스트).

### TC-global-launch-034 나라를 알 수 없는 요청은 en·ko 모두 결제 버튼이 있고 결제 시작이 거절되지 않는다
verifies: AC-global-launch-026; oracle: integration

- 전제: 나라마다 새 메모리 저장소. 스위치 켬.
- 동작: country `null`·`'XX'`·`'T1'` × locale `en`·`ko` 로 `resultPageElement` 를 렌더하고 같은 조건으로 luck-deep `startCheckoutForTest` 를 부른다. `withAccessCountryHeader(request, undefined, {})` 로 만든 헤더에서 `readAccessCountry` 로 읽은 값(null)도 같은 경로로 돈다.
- 관측 결과: 여섯 화면 모두 `ux.global_launch.02.buy_button` 이 있다. 여섯 결제 시작 모두 `ready` 이고 경우마다 `store.all().length` 가 1 이며 `ready` 결과(결제 대행사 결제 요청)가 1건이다.

### TC-global-launch-035 로케일 없는 첫 화면 경로는 Accept-Language 네 값에서 en·en·ko·ko 로 보낸다
verifies: AC-global-launch-027; oracle: integration

- 전제: 스위치 켬.
- 동작: `entryResponseForTest({ url: '/', acceptLanguage })` 를 `en-US,en;q=0.9`·`ja-JP,ja;q=0.9`·`ko-KR,ko;q=0.9,en;q=0.8`·`en-US;q=0.5,ko;q=0.9` 로 부른다. 같은 넷으로 `pickEntryLocale` 을 부르고 `/?ref=x` 로 한 번 더 부른다.
- 관측 결과: 네 응답이 이동 응답이고 `Location` 이 차례로 `/en`·`/en`·`/ko`·`/ko` 꼴의 첫 화면 경로다. 응답에 `ENTRY_REDIRECT_HEADERS` 의 `Vary: Accept-Language` 와 `Cache-Control: private, no-store` 가 있다. `pickEntryLocale` 은 차례로 `en`·`en`·`ko`·`ko` 다. `/?ref=x` 의 `Location` 은 질의 문자열 `?ref=x` 를 그대로 붙인다.

### TC-global-launch-036 로케일이 있는 경로는 브라우저 언어로 다른 로케일에 보내지 않는다
verifies: AC-global-launch-028; oracle: integration

- 전제: 스위치 켬.
- 동작: `entryResponseForTest({ url: '/ko', acceptLanguage: 'en-US,en;q=0.9' })`·`({ url: '/en', acceptLanguage: 'ko-KR,ko;q=0.9' })` 를 부르고, `localePageElement({ page: 'home', locale: 'ko', country: 'KR' })`·`({ page: 'home', locale: 'en', country: 'US' })` 를 렌더한다. `entryRedirectLocation(new URL('https://x/ko'), 'en-US', true)` 도 부른다.
- 관측 결과: 두 진입 결과가 `'pass'` 다. 두 페이지의 `<html lang>` 이 차례로 `ko`·`en` 이다. `entryRedirectLocation` 은 null 이다.

### TC-global-launch-037 결제창이 열리기 전에는 진행 중 표시가 화면 언어로 보이고 다시 눌러도 결제 시작 요청이 더 나가지 않는다
verifies: AC-global-launch-029; oracle: widget

- 전제: jsdom. 메모리 저장소. `opener` 대역은 풀지 않은 Promise 를 내고 호출 수를 센다. `startCalls = { count: 0 }`. locale `en`(`CHECKOUT_PAYMENT_MESSAGES_EN`, 결제 버튼 `Pay now`)과 `ko`(`getCheckoutPaymentMessages('ko')`, 이 에픽 전 결제 버튼 글) 각각.
- 동작: `checkoutFlowScreenElement({ product: 'luck-deep', subjectId, locale, renderCountry: 'US', store, opener, startCalls })` 를 렌더하고 결제 확인 칸을 체크한 뒤 결제 버튼을 누르고, 첫 시작 결과를 기다리기 전에 두 번 더 누른다. 시작이 `ready` 로 끝나 `opener.open` 이 불린 뒤(풀리기 전) 다시 누른다. 따로 `CheckoutPayFlow` 를 `start` 대역(풀지 않은 Promise)으로 렌더해 누름 직후 상태를 본다.
- 관측 결과: 첫 누름 뒤 버튼이 `disabled` 이고 `aria-busy="true"` 이며 버튼 안에 `ux.global_launch.04.pay_progress`(`role="status"`)가 있고 글이 en 은 `'Opening the payment window…'`, ko 는 `getCheckoutPaymentMessages('ko').progress` 다. 모든 누름 뒤 `startCalls.count` 가 1, `opener.open` 호출이 1회, `store.all().length` 가 1 이고 그 행이 `payChannel: 'eximbay'`·`currency: 'USD'` 다. `checkoutPayReducer` 는 `starting`·`window_open` 에서 `press` 를 받아도 같은 상태를 낸다. ko 진행 문구가 이 에픽 전 결제 화면 진행 문구(TASK-0b 가 기존 한국어 사전에서 읽은 값)와 같다.

### TC-global-launch-038 결제창이 실패·손님 취소로 닫히면 실패 안내가 보이고 결제 확인되지 않으며 다시 열 수 있다
verifies: AC-global-launch-030; oracle: widget

- 전제: jsdom. 메모리 저장소. `opener` 대역은 첫 호출에 `{ kind: 'cancelled' }` 나 `{ kind: 'failed', code: 'X' }` 를, 둘째 호출에 풀지 않은 Promise 를 낸다. locale `en`·`ko` × 닫힘 두 갈래.
- 동작: `checkoutFlowScreenElement({ product: 'luck-deep', subjectId, locale, renderCountry: 'US', store, opener })` 를 렌더하고 결제 확인 칸을 체크한 뒤 결제 버튼을 누른다. 실패 안내가 보이면 다시 누른다. 따로 `CheckoutPayFlow` 를 `start` 대역이 `{ kind: 'rejected', code }` 를 내게 해 code `invalid_input`·`store_failed`·`channel_unavailable`·`unknown` 으로 렌더하고 누른다.
- 관측 결과: 첫 닫힘 뒤 버튼 바로 다음 형제로 `ux.global_launch.04.pay_error`(`role="alert"`)가 있고 글이 en 은 `CHECKOUT_PAYMENT_MESSAGES_EN.error`, ko 는 `getCheckoutPaymentMessages('ko').error` 다. 버튼이 `disabled` 가 아니다. 저장소의 구매가 결제 확인 전이다(`paymentConfirmedAt` null). 다시 누르면 `pay_error` 가 사라지고 `opener.open` 호출이 2회가 된다. `sale_unavailable` 밖 거절 코드 넷도 `pay_error` 가 보이고 `ux.global_launch.04.eu_unavailable_notice` 는 없다(ADR-0012 2절, UXDR-0014 N절).

### TC-global-launch-039 엑심베이 테스트 결제창의 손님 취소와 결제 실패 뒤 실패 안내와 다시 결제를 사람이 본다
verifies: AC-global-launch-030; oracle: device_manual

- 전제: TC-global-launch-012 와 같은 검증 배포와 시험 나라 헤더 `US`.
- 동작: 사람이 로케일 en 과 ko 의 luck-deep 결제 화면에서 각각 (a) 결제창을 닫아 손님 취소 (b) 엑심베이 테스트 실패 카드로 결제 실패를 낸다. 매번 같은 화면의 결제 버튼을 다시 누른다.
- 관측 결과: 네 경우 모두 결제 버튼 아래에 실패 안내가 그 화면 언어로 보이고(ko 는 국내 판과 같은 글) 결과 페이지에 열어보기 버튼이 없어 구매가 결제 확인 전이며, 다시 누르면 결제창이 다시 열린다. 결과를 체크리스트 `검증 배포 확인` 근거 칸에 적고 서명에 미리보기 주소와 커밋 sha 를 적는다.

### TC-global-launch-040 나라를 알 수 없는 요청은 en 이면 US$1.99·엑심베이, ko 면 이 에픽 전 원화·국내 채널이다
verifies: AC-global-launch-031; oracle: integration

- 전제: 메모리 저장소. 대조값은 country `KR`, locale `ko`, `globalLaunch: false` 결과.
- 동작: country `null`·`'XX'`·`'T1'` × luck-deep·match-deep × locale `en`·`ko` 로 `checkoutScreenElement` 를 렌더하고 `startCheckoutForTest` 를 부른다.
- 관측 결과: en 여섯 경우는 `ux.global_launch.04.price` 가 `US$1.99 · One-time payment` 이고 화면에 `원`·`₩` 가 없으며 결제 요청이 `channelKey` 엑심베이 시험 키, `currency: 'USD'`, `totalAmount: 199` 다. ko 여섯 경우는 가격 자리 글이 대조 화면과 같고 결제 요청이 국내 시험 키, `currency: 'KRW'`, `totalAmount: domesticPriceKrw(product)` 다.

### TC-global-launch-041 브라우저 언어가 없는 로케일 없는 경로는 ko 로 보낸다
verifies: AC-global-launch-032; oracle: integration

- 전제: 스위치 켬.
- 동작: `entryResponseForTest({ url: '/', acceptLanguage: undefined })`·`({ url: '/', acceptLanguage: '' })` 를 부른다. `pickEntryLocale` 을 `null`·`undefined`·`''`·`'   '`·`'en;q=0'` 으로 부른다.
- 관측 결과: 두 응답 모두 이동 응답이고 `Location` 이 `/ko` 꼴의 첫 화면 경로다. `pickEntryLocale` 은 모두 `ko` 다(`'en;q=0'` 은 남는 항목이 없어 브라우저 언어 없음, ADR-0014 2절 3).

### TC-global-launch-045 결제 확인하지 못한 엑심베이 구매의 리포트 자리에 화면 언어의 안내와 문의처가 있고 결과를 받기 전 구매에는 없다
verifies: AC-global-launch-033; oracle: integration

- 전제: 메모리 저장소에 `eximbayPendingRecord` 로 열람 시각 없는 luck-deep 구매 셋 P(결과 전)·M(금액)·N(통화)과 match-deep 구매 셋 P'·M'·N'. `createFakePaymentLookup` 이 M·M' 의 `paymentKey` 에 `{ status: 'PAID', total: 99, currency: 'USD' }`, N·N' 에 `{ status: 'PAID', total: 199, currency: 'KRW' }` 를 낸다. P·P' 는 결제 확인 경로를 돌리지 않는다. 대조로 `startCheckoutForTest`(country `KR`, locale `ko`)로 만든 결제 확인 전 국내 구매 D(luck-deep)·D'(match-deep). 고정 시계 C. 스위치 켬.
- 동작: M·N·M'·N' 에 `settleEximbayPayment` 를 부른다. 이어 luck-deep 셋은 `resultPageElement({ locale, country: 'US', id, store })`, match-deep 셋은 `matchPageElement({ locale, country: 'US', id, store })` 를 locale `en`·`ko` 로 렌더한다(열두 화면). 같은 저장소로 `getReportView(product, subjectId, { store, … }, locale)` 도 부른다.
- 관측 결과: M·N·M'·N' 의 여덟 화면은 `ux.open_to_unlock.01.report_area`(match-deep 은 `02.report_area`) 안에 `report_title` 과 `ux.global_launch.02.unconfirmed_notice`(match-deep 은 `03.`, `role="status"`)·`unconfirmed_contact` 가 이 순서로 있다. 안내 글은 en 이 `UNCONFIRMED_MESSAGES_EN.notice`, ko 가 `UNCONFIRMED_MESSAGES_KO.notice` 와 같고, 문의처 글은 `contactLabel + ' ' + getRefundContact()` 와 같다. en 네 화면은 두 요소 글의 한글 글자 수가 0 이다. 여덟 화면 모두 `open_button`·`toc`·`pre_open_notice`·`anyone_opens_notice`·`section_body` 가 없고 `payButtonCount` 로 센 리포트 자리 안 결제 요소도 0 이다. P·P' 의 네 화면에는 `unconfirmed_notice`·`unconfirmed_contact` 가 없고 리포트 자리 안 Key 요소 목록(`data-ux-key` 값 집합)이 같은 locale 로 렌더한 D·D' 화면의 것과 같다(이 에픽 전 결제 확인 전 표시). `getReportView` 는 M·N 류가 `kind: 'unconfirmed'`, P 류가 `kind: 'unchanged'` 다.

### TC-global-launch-046 결제 미확인 갈래는 결제 대행사가 완료로 알린 어긋난 결제에서만 생기고 문의처는 두 환불 정책 본문과 같은 값이다
verifies: AC-global-launch-033; oracle: integration

- 전제: 메모리 저장소에 `eximbayPendingRecord` 로 엑심베이 구매 넷 W·X·Y·Z. `createFakePaymentLookup` 이 W 에 `{ status: 'FAILED', total: 199, currency: 'USD' }`, X 에 `{ status: 'READY', total: 99, currency: 'USD' }` 를 내고 Y 의 `paymentKey` 는 모른다(null). Z 는 `{ status: 'PAID', total: 99, currency: 'USD' }`. 국내 결제 확인 전 구매 D 하나. 고정 시계 C. `apps/web/i18n/legal/KR.ko.json`·`GLOBAL.en.json` 을 `JSON.parse` 로 읽는다.
- 동작: W·X·Y·Z 에 `settleEximbayPayment` 를 부르고, 이어 Z 의 `paymentKey` 에 `{ status: 'PAID', total: 199, currency: 'USD' }` 를 내는 새 `createFakePaymentLookup` 으로 Z 에 한 번 더 부른다. 각 단계 뒤 `getReportView` 를 W·X·Y·Z·D 에 부른다. `getUnconfirmedMessages('en')`·`('ko')`, `getRefundContact()` 를 부른다.
- 관측 결과: W·X·Y 는 `rejected`·`not_paid` 이고 `settleFailure` 가 null 그대로이며 `getReportView` 가 `unchanged` 다(결과를 받기 전과 같게 본다, ADR-0013 2절 3)). D 도 `unchanged` 다. Z 는 첫 호출 뒤 `amount_mismatch`·`unconfirmed`, 둘째 호출 뒤 `settled` 이고 `settleFailure` 가 null 로 돌아가며 `getReportView` 가 `pre_open` 이다. `getUnconfirmedMessages` 두 값이 `UNCONFIRMED_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_KO` 와 같다. `getRefundContact()` 가 빈 문자열이 아니고 한글 글자 수가 0 이며, 두 JSON 의 환불 정책 문서 문자열 가운데 이 값을 부분 문자열로 담은 것이 각각 하나 이상이다(ADR-0013 6절 `getRefundContact` 주석).

### TC-global-launch-047 결제 화면을 US·KR 로 연 뒤 DE·GB 접속으로 거절된 결제 시작은 결제 불가 안내만 보이고 기록과 결제 요청이 없다
verifies: AC-global-launch-034; oracle: widget

- 전제: jsdom. 경우마다 새 메모리 저장소와 호출 수를 세는 `opener` 대역, `startCalls = { count: 0 }`. 스위치 켬.
- 동작: (a) `checkoutFlowScreenElement({ product: 'luck-deep', subjectId, locale: 'en', renderCountry: 'US', startCountry: 'DE', store, opener, startCalls })` (b) `({ …, locale: 'ko', renderCountry: 'KR', startCountry: 'GB', … })` 를 렌더하고, 누르기 전 화면에 `ux.open_to_unlock.04.pay_button` 이 있는지 확인한 뒤 결제 확인 칸을 체크하고 결제 버튼을 누른다. 결과를 기다린 뒤 화면의 모든 버튼을 한 번씩 누른다.
- 관측 결과: 두 경우 모두 `startCalls.count` 가 1, `store.all().length` 가 0, `opener.open` 호출이 0회다. 화면에 `ux.global_launch.04.pay_error`·`pay_progress` 가 없고 `ux.global_launch.04.eu_unavailable_notice`(`role="status"`)가 하나 있으며 글이 `getSaleMessages(locale).unavailableNotice` 와 같다(en 은 한글 글자 수 0, ko 는 `SALE_MESSAGES_KO.unavailableNotice`). `ux.open_to_unlock.04.consent_checkbox`·`consent_label`·`pay_button` 이 없고 `payButtonCount` 가 0 이다. `ux.global_launch.04.product_name`·`price`·`terms_link`·`refund_link` 와 `ux.open_to_unlock.04.withdrawal_notice`·`anyone_opens_notice`·`delivery_method` 는 남아 있다(UXDR-0014 2절). 뒤 누름으로 `startCalls.count` 가 늘지 않는다.

### TC-global-launch-048 결제 시작 거절 코드는 sale_unavailable 일 때만 결제 불가 상태로 가고 그 상태는 끝 상태다
verifies: AC-global-launch-034; oracle: integration

- 전제: 없음.
- 동작: `checkoutStartOutcomeOf` 에 `{ error: 'x', rejectCode: 'sale_unavailable' }`·`{ error: 'x', rejectCode: 'channel_unavailable' }`·`{ error: 'x' }`·`{ checkout: <TEST 결제 요청 값> }`·`{}` 를 넣는다. `checkoutStartOutcomeOfResult({ status: 'rejected', code: 'sale_unavailable' })` 를 부른다. `checkoutPayReducer({ phase: 'starting' }, { type: 'start_rejected', code })` 를 code `sale_unavailable`·`channel_unavailable`·`invalid_input`·`store_failed`·`unknown` 으로 부르고, `{ phase: 'unavailable' }` 에 사건 여섯 종류를 하나씩 넣는다.
- 관측 결과: `checkoutStartOutcomeOf` 는 차례로 `rejected`·`sale_unavailable`, `rejected`·`channel_unavailable`, `rejected`·`unknown`, `ready`, `rejected`·`unknown` 이다. `checkoutStartOutcomeOfResult` 는 `rejected`·`sale_unavailable` 이다. 리듀서는 `sale_unavailable` 만 `unavailable` 이고 나머지 넷은 `failed` 다. `unavailable` 은 어떤 사건에도 `unavailable` 그대로다(ADR-0012 6절 `checkoutPayReducer`). 서버 쪽 `unlockReport` 가 `rejectCode` 를 싣는지는 S4b 리뷰가 보고(ADR-0012 3절 리스크 끝 행) 화면 결과는 TC-global-launch-047 이 본다.

### TC-global-launch-049 나라를 알 수 없는 접속의 en 엑심베이 결제창이 열리는 동안 진행 중 표시가 영어로 보이고 결제 시작 요청이 한 번만 나간다
verifies: AC-global-launch-035; oracle: widget

- 전제: jsdom. 경우마다 새 메모리 저장소. `opener` 대역은 풀지 않은 Promise 를 내고 호출 수를 센다. `startCalls = { count: 0 }`. 스위치 켬.
- 동작: renderCountry `null`·`'XX'`·`'T1'` 마다 `checkoutFlowScreenElement({ product: 'luck-deep', subjectId, locale: 'en', renderCountry, store, opener, startCalls })` 를 렌더하고 결제 확인 칸을 체크한 뒤 결제 버튼을 누르고, 시작 결과를 기다리기 전에 두 번 더, `opener.open` 이 불린 뒤 한 번 더 누른다.
- 관측 결과: 세 경우 모두 첫 누름 뒤 버튼이 `disabled`·`aria-busy="true"` 이고 버튼 안 `ux.global_launch.04.pay_progress`(`role="status"`)의 글이 `CHECKOUT_PAYMENT_MESSAGES_EN.progress` 이며 한글 글자 수가 0 이다. 모든 누름 뒤 `startCalls.count` 가 1, `opener.open` 호출이 1회다. `opener.open` 의 인자가 `channelKey: 'channel-eximbay-test'`·`currency: 'USD'`·`totalAmount: 199` 이고 `store.all()` 의 한 행이 `payChannel: 'eximbay'` 다(엑심베이 채널 결제라 이 요구 안이다, PRD N절 Q-global-launch-22).

### TC-global-launch-050 나라를 알 수 없는 접속의 en 엑심베이 결제 실패나 손님 취소 뒤 실패 안내가 영어로 보이고 결제 확인되지 않으며 다시 열 수 있다
verifies: AC-global-launch-036; oracle: widget

- 전제: jsdom. 경우마다 새 메모리 저장소. `opener` 대역은 첫 호출에 `{ kind: 'cancelled' }` 나 `{ kind: 'failed', code: 'X' }` 를, 둘째 호출에 풀지 않은 Promise 를 낸다. 스위치 켬.
- 동작: renderCountry `null`·`'XX'`·`'T1'` × 닫힘 두 갈래(여섯 경우)마다 `checkoutFlowScreenElement({ product: 'luck-deep', subjectId, locale: 'en', renderCountry, store, opener })` 를 렌더하고 결제 확인 칸을 체크한 뒤 결제 버튼을 누른다. 실패 안내가 보이면 다시 누른다.
- 관측 결과: 여섯 경우 모두 첫 닫힘 뒤 결제 버튼 바로 다음 형제로 `ux.global_launch.04.pay_error`(`role="alert"`)가 있고 글이 `CHECKOUT_PAYMENT_MESSAGES_EN.error` 이며 한글 글자 수가 0 이다. 버튼이 `disabled` 가 아니다. `store.all()` 의 엑심베이 행이 결제 확인 전(`paymentConfirmedAt` null)이다. 다시 누르면 `pay_error` 가 사라지고 `opener.open` 호출이 2회가 된다.

### TC-global-launch-051 엑심베이 테스트 결제창에서 나라를 알 수 없는 접속 en 의 손님 취소와 결제 실패 뒤 실패 안내와 다시 결제를 사람이 본다
verifies: AC-global-launch-036; oracle: device_manual

- 전제: TC-global-launch-012 와 같은 검증 배포. 시험 나라 헤더 `XX`·`T1` 각각.
- 동작: 사람이 로케일 en 의 luck-deep 결제 화면이 US$1.99 인지 본 뒤 (a) 결제창을 닫아 손님 취소 (b) 엑심베이 테스트 실패 카드로 결제 실패를 낸다. 매번 같은 화면의 결제 버튼을 다시 누른다.
- 관측 결과: 네 경우 모두 결제 버튼 아래에 영어 실패 안내가 보이고 결과 페이지에 열어보기 버튼이 없어 구매가 결제 확인 전이며, 다시 누르면 결제창이 다시 열린다. 결과를 체크리스트 `검증 배포 확인` 근거 칸에 적고 서명에 미리보기 주소와 커밋 sha 를 적는다. 나라 정보가 없는 접속은 이 TC 로 만들 수 없어(N절) TC-global-launch-050 이 덮는다.

### 3. 비기능 검증

NFR-global-launch-01 은 아래 TC 둘(단위 integration, 검증 배포의 연기 테스트 device_manual)로 덮는다. CI 체크 CIC-0001·0002 의 `checks:` 는 이 NFR 을 잇지 않는다(ADR-0015 7절). NFR-global-launch-02 는 PRD 가 `verification: manual` 로 적었고 아래 device_manual TC 가 AC-global-launch-025 와 함께 서명을 받는다.

### TC-global-launch-042 단위 테스트에서 EU·영국 서른여덟 나라 코드 × en·ko × 네 화면의 결제창 열림이 0회로 보고된다
verifies: NFR-global-launch-01, AC-global-launch-024; oracle: integration

- 측정 방법: 독립 표 38개 × locale `en`·`ko` × [`resultPageElement`, `matchPageElement`, `checkoutScreenElement` luck-deep, match-deep] 304 화면의 `payButtonCount` 합을 센다. 각 결제 화면에 `CheckoutPayFlow` 가 렌더되지 않았는지(`ux.global_launch.04.pay_progress`·`pay_error` 자리와 `ux.open_to_unlock.04.pay_button` 이 없음)도 본다. TC-global-launch-020 의 152건 서버 결제 시작에서 `ready` 수를 더한다. 테스트가 `eu_uk_payment_window_opened=<합>` 한 줄을 출력한다.
- 기준값: 합이 0 이다. 같은 시험에서 대조 US(en)·KR(ko) 여덟 화면의 합이 8 이상이다(셈이 늘 0 이 아님).

### TC-global-launch-043 검증 배포에서 연기 테스트가 EU·영국 결제창 열림 0회와 대조 정상을 보고한다
verifies: NFR-global-launch-01, AC-global-launch-024; oracle: device_manual

- 측정 방법: 운영자가 ADR-0015 2절 3 의 검증 배포 주소에 `node scripts/smoke.mjs --base-url <미리보기 주소> --eu-uk` 를 돌린다(ADR-0015 6절).
- 기준값: 끝 두 줄이 `eu_uk_payment_window_opened=0`·`control_payment_elements_ok=true` 이고 종료 코드가 0 이다. 그 두 줄과 미리보기 주소·커밋 sha 를 체크리스트 `검증 배포 확인` 근거 칸에 적고 서명에도 적는다.

### TC-global-launch-044 영어판을 연 날부터 90일째 날에 엑심베이 해외 결제 건수가 콘솔과 같고 1 이상이다
verifies: NFR-global-launch-02, AC-global-launch-025; oracle: device_manual

- 측정 방법: 영어판을 연 날(체크리스트 `영어판 켜기 배포` 의 시각, KST)을 1일로 쳐서 90일째 날에 운영자가 `count-purchases-by-channel --channel eximbay` 출력의 결제 확인 건수와 포트원 콘솔의 엑심베이 채널 결제 내역 건수를 견주고, 운영자가 직접 낸 테스트 결제 id 를 양쪽에서 뺀다(ADR-0015 2절 90일 지표).
- 기준값: 두 건수가 같고 1 이상이다. 셈한 날, 두 건수, 뺀 테스트 결제 id, 최종 건수를 체크리스트 `90일 해외 결제 건수` 행에 적고 서명에 같은 값을 적는다.

### 4. 실행 환경

- 테스트 루트: Product `pipeline.yaml` 의 `trace.test_roots` 와 같은 `test/`·`integration_test/` 다. widget TC 는 `test/acceptance/global-launch/`, integration TC 는 `integration_test/acceptance/global-launch/` 에 둔다. 둘 다 QA 소스 쓰기 범위(`test/acceptance/**`·`integration_test/acceptance/**`) 안이고 CIC-0002 가 돌리며 CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다(ADR-0015 7절).
- 실행기: vitest. widget TC 파일은 머리에 `// @vitest-environment jsdom`, integration TC 파일은 `// @vitest-environment node` 를 둔다. integration TC 가 렌더 HTML 을 DOM 으로 읽을 때는 `jsdom` 의 `JSDOM` 을 테스트 안에서 만든다. 공유 설정 파일을 더하지 않는다(open-to-unlock 테스트 계획 4절과 같다).
- 시간대: integration TC 파일은 시각을 만들기 전에 `process.env.TZ = 'UTC'` 를 둔다. 환불·체크리스트 시각 TC(TC-global-launch-007·030·031)는 KST 오프셋이 든 시각만 쓴다(ADR-0015 7절 `TZ` 전제).
- 환경 값: CI job 에 `GLOBAL_LAUNCH`·`ALLOW_TEST_COUNTRY`·`PORTONE_EXIMBAY_CHANNEL_KEY` 가 없다. 그 값이 필요한 TC 는 테스트 안에서 `vi.stubEnv` 로 정하고 `afterEach` 에서 `vi.unstubAllEnvs()` 로 되돌린다. 결제 시험은 `TEST_PORTONE_CONFIG` 를 쓴다.
- 시험 DB: TC-global-launch-018 은 기존 시험 대역 `sqliteD1()`(Node 내장 SQLite)에 이 에픽 이관을 더 적용한다. 나머지 저장소 TC 는 `MemoryPurchaseStore` 다.
- 외부 호출: 포트원·엑심베이와 운영 저장소에 닿지 않는다. `PaymentLookup`·`PaymentCanceller`·`PaymentWindowOpener` 는 대역이고, 서버 액션처럼 밖으로 나가는 경로는 전역 `fetch` 대체로 막는다.
- 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 고정 판을 따른다. device_manual 은 데스크톱 Chrome 최신 안정판 한 대로 하고 시험 나라 헤더는 요청 헤더를 바꾸는 확장으로 붙인다.

### 5. 회귀 보존

- open-to-unlock 인수 테스트 전부(`test/acceptance/open-to-unlock/`·`integration_test/acceptance/open-to-unlock/`): 이 에픽은 `ux.open_to_unlock.*` 요소에 새 Key 를 달지 않고(UXDR-0012), 원천·읽기 함수의 로케일 인자는 끝 선택 인자이고 기본 `'ko'` 이며(ADR-0014 2절), `OpenStepTermsSection` 의 `children` 은 선택 prop 이다. 그 테스트가 고침 없이 green 이어야 한다. 깨지면 이 에픽이 국내 판을 바꾼 것이다.
- open-to-unlock 환불 TC: `decideRefund` 판정은 그대로이고 `formatRefundOutcome` 의 KRW 줄 `환불: 전액 <금액>원 취소 요청함` 도 그대로다(ADR-0013 2절). `PaymentCanceller.cancel` 입력에 `currency` 가 늘어 대역의 인자 단언이 칸 하나를 더 받을 수 있지만 기존 칸의 기대값은 바뀌지 않는다.
- open-to-unlock 결제 화면·리포트 자리 TC: ADR-0004 `CheckoutOpenStepBlock` 에 선택 prop 셋(`payButtonAddon`·`afterPayButton`·`paySlot`)이 늘지만 셋 다 없으면 이 에픽 전 마크업 그대로다(ADR-0012 2절). ADR-0001 `ReportView` 의 새 갈래 `unconfirmed` 는 `settleFailure` 가 있는 엑심베이 행에만 생겨 국내 구매의 리포트 자리 판정은 그대로다(ADR-0013 2절). 그 TC 들이 고침 없이 green 이어야 한다.
- payment-launch 결제 화면 테스트: 국내 채널 진행·실패 표시가 `CheckoutPayFlow` 로 옮겨진다(ADR-0012 3절 Negative). 기존 테스트는 고침 없이 green 이어야 한다. 요소를 찾는 선택자가 Key 가 아닌 구조에 기대어 깨지면 S4b 가 그 사유를 리뷰에 적는다.
- fortune-calendar 등 앞 에픽의 페이지 테스트: 결과·궁합·결제 화면이 동적 렌더가 되고(ADR-0012 2절 페이지 캐시) 루트 레이아웃의 `lang` 이 로케일을 따른다. ko 경로의 기존 기대값은 바뀌지 않아야 한다.
- 스위치 끔 동작: `globalLaunch: false` 의 대조값(1절 공통 규칙)이 이 에픽 전 동작의 기준이다. TC-global-launch-026·032·040 이 그 값을 함께 본다.

### N. Notes(원문 요지)

- `baseline: green` 은 어느 TC 에도 붙이지 않았다. 지금 동작을 보존하는지 보는 부분도 이 에픽이 새로 만드는 심볼로 부르므로 S4b 작성 task 가 쓰자마자 스텁에서 red 다. 기존 동작 보존은 5절의 기존 테스트가 그대로 green 인 것으로 본다.
- TC-global-launch-033 안 `<국내 키 이름>` 은 이 에픽 전 국내 채널 키 환경 값 이름이고 TASK-0a 가 확인한 값을 TASK-0b 가 옮긴다(S4a 가 본 값 `PORTONE_CHANNEL_KEY`, `context/TASK-0a.md` 4절).
- 입력 사본에 화면 명세와 open-to-unlock `keys.md` 가 들지 않았다. 문구 기대값은 ADR 6절 상수로, open-to-unlock Key 는 open-to-unlock 레지스트리 문자열로 적었다. TASK-0b 는 화면 명세 3절 표의 영어 값(아래 3절)을 상수로 옮겨 ADR 상수와 먼저 견준다.
- AC-global-launch-001 의 "응답이 200" 은 진입점이 막거나 보내지 않고(`'pass'`) 페이지가 렌더되는 것으로 본다.
- AC-global-launch-013 의 "결제 시작 동작" 은 결제창을 여는 요소(`payButtonCount`)와 결제 화면 경로 링크와 결제 확인 칸으로 본다(TC-019). 서버 쪽 결제 시작 거절은 TC-020 이 본다.
- 검증 배포에서 나라 정보가 없는 접속은 만들 수 없다. TC-051 은 `XX`·`T1` 만 사람이 보고 나라 정보 없음은 TC-050 의 자동 시험으로 덮었다.
- AC-global-launch-033 의 "결과를 받기 전" 구매는 결제 확인 경로를 아직 돌리지 않은 구매(TC-045 의 P)와 포트원이 결제 완료로 알리지 않은 구매(TC-046 의 `not_paid`)로 본다. 문의처 값에 한글이 들면 TC-046 의 한글 0 단언이 red 가 되고 ADR-0013 3절 리스크대로 S4a PO 질문이다.

## 3. 화면 명세 3절 보이는 문구 원문

### UX-global-launch-01

영어(`en`) 정본이다. 기존 영어 문구 파일에 같은 자리의 값이 있고 이 표와 다르면 모델 검수(REQ-global-launch-004)에서 한쪽으로 맞추고 이 표를 먼저 고친다(UXDR-0013).

| 자리 | 문구 |
|---|---|
| 머리줄(자리표시) | Home |
| 첫 화면 소개(자리표시) | [Existing home introduction — English copy from i18n/en] |
| 폼 제목 | Your date of birth |
| 생년월일 칸 이름 | Date of birth |
| 출생지 칸 이름 | Place of birth |
| 제출 버튼 | See my free reading |
| 궁합 링크 | Check compatibility with someone |
| 진행 문구(loading) | Preparing your reading… |
| 도시 검색 0건 안내(empty) | No matching cities. Check the spelling and search again. |
| 입력 오류(error) | Enter a valid date of birth. |

### UX-global-launch-02

영어(`en`) 정본이고 `(ko)` 표시 행은 한국어 정본이다. 리포트 자리 문구는 open-to-unlock UX-open-to-unlock-01 3절 한국어 문구의 영어 판이다(UXDR-0013).

| 자리 | 문구 |
|---|---|
| 머리줄(자리표시) | Your reading |
| 머리줄(자리표시, ko) | 결과 |
| 무료 결과(자리표시) | [Free reading sections — English text, the same for every access country] |
| 무료 결과(자리표시) | [Free reading sections — English text] |
| 무료 결과(자리표시, ko) | [무료 결과 구획 — 접속 나라와 상관없이 같음] |
| 상품 이름 | Life Flow In Depth |
| 상품 이름(ko) | 인생 흐름 상세 |
| 가격 줄(해외 판매 접속, 나라 모름 en) | US$1.99 · One-time payment |
| 가격 줄(해외 판매 접속 ko) | US$1.99 · 한 번만 결제 |
| 가격 줄(한국 접속 en) | ₩<이 에픽 전 원화 금액> · One-time payment |
| 구매 버튼 | Get the full reading |
| 결제 불가 안내 | Paid readings aren't available for purchase in your country. Your free reading is still fully available. |
| 결제 불가 안내(ko) | 지금 계신 나라에서는 유료 상품을 살 수 없어요. 무료 결과는 그대로 볼 수 있어요. |
| 페이지 로딩 | Loading your reading… |
| 결과 없음 | We couldn't find this reading. |
| 홈 링크 | Back to home |
| 리포트 제목 | Life Flow In Depth |
| 목차 머리말 | Contents |
| 목차 항목(자리표시) | Section title 1 |
| 목차 항목(자리표시) | Section title 2 |
| 목차 항목(자리표시) | Section title 3 |
| 열기 전 안내 문구 | Once you open it, refunds for a change of mind are no longer available. Delivery of the report starts the moment you tap Open report. |
| 누구나 열기 고지 | Anyone with this result link can open it, and once anyone does, refunds for a change of mind are no longer available. |
| 열어보기 버튼 | Open report |
| 진행 중 표시 | Opening… |
| 오류 문구(open-error) | We couldn't open the report. Please tap Open report again. |
| 오류 문구(네트워크) | You're offline, so we couldn't open the report. Check your connection and tap Open report again. |
| 섹션 제목(자리표시) | Section title 1 |
| 섹션 본문(자리표시) | Section text 1 |
| 섹션 본문(자리표시) | Section text 2 |
| 섹션 본문(자리표시) | Section text 3 |
| 리포트 제목(ko) | 인생 흐름 상세 |
| 결제 미확인 안내 | We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you. |
| 결제 미확인 안내(ko) | 결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요. |
| 문의처(자리표시 포함) | Contact us: <contact from the Refund Policy> |
| 문의처(자리표시 포함, ko) | 문의: <환불 정책의 문의처> |

### UX-global-launch-03

영어(`en`) 정본이다. UX-global-launch-02 3절과 같은 자리(가격 줄, 결제 불가 안내, 리포트 자리 문구)는 그 표를 따른다.

| 자리 | 문구 |
|---|---|
| 머리줄(자리표시) | Compatibility |
| 무료 궁합(자리표시) | [Free compatibility result — English text, the same for every access country] |
| 무료 궁합(자리표시) | [Free compatibility result — English text] |
| 초대 소개(자리표시) | [Existing invitation introduction — English copy from i18n/en] |
| 상품 이름 | Compatibility In Depth |
| 상품 이름(ko) | 궁합 풀이 |
| 가격 줄(해외 판매 접속, 나라 모름 en) | US$1.99 · One-time payment |
| 가격 줄(해외 판매 접속 ko) | US$1.99 · 한 번만 결제 |
| 구매 버튼 | Get the full compatibility reading |
| 결제 불가 안내 | Paid readings aren't available for purchase in your country. Your free reading is still fully available. |
| 결제 불가 안내(ko) | 지금 계신 나라에서는 유료 상품을 살 수 없어요. 무료 결과는 그대로 볼 수 있어요. |
| 페이지 로딩 | Loading your compatibility… |
| 상대 생년월일 칸 이름 | Their date of birth |
| 상대 제출 버튼 | See our compatibility |
| 상대 입력 오류(error) | Enter a valid date of birth. |
| 리포트 제목 | Compatibility In Depth |
| 궁합 점수(자리표시) | [Compatibility score] |
| 카드 이름 | Strength |
| 카드 이름 | Friction |
| 카드 문장(자리표시) | [Card text] |
| 조언 머리말 | Advice |
| 조언 문장(자리표시) | [Advice text] |
| 결제 미확인 안내 | We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you. |
| 결제 미확인 안내(ko) | 결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요. |
| 문의처(자리표시 포함) | Contact us: <contact from the Refund Policy> |
| 문의처(자리표시 포함, ko) | 문의: <환불 정책의 문의처> |

### UX-global-launch-04

영어(`en`) 정본이고 `(ko)` 표시 행은 한국어 정본이다. 다섯 요소의 한국어 문구는 UX-open-to-unlock-04 3절이 정본이고 아래 `(ko)` 행은 그 값을 옮긴 것이다. 영어 문구는 그 한국어 문구의 뜻을 옮겼고 모델 검수(REQ-global-launch-004)를 거친다(UXDR-0013).

| 자리 | 문구 |
|---|---|
| 머리줄(자리표시) | Checkout |
| 머리줄(자리표시, ko) | 결제 |
| 상품 이름(luck-deep) | Life Flow In Depth |
| 상품 이름(match-deep) | Compatibility In Depth |
| 상품 이름(luck-deep, ko) | 인생 흐름 상세 |
| 가격 줄(해외 판매 접속, 나라 모름 en) | US$1.99 · One-time payment |
| 가격 줄(해외 판매 접속 ko) | US$1.99 · 한 번만 결제 |
| 가격 줄(한국 접속 en) | ₩<이 에픽 전 원화 금액> · One-time payment |
| 상품 제공 방법 머리말 | How the report is delivered |
| 상품 제공 방법 | Once payment is confirmed, your result page shows the report's contents and an Open report button. The report opens, and delivery starts, only when you tap Open report. |
| 청약철회 안내 머리말 | Cancellation and refunds |
| 청약철회 안내 | Before you tap Open report, you can get a full refund by contacting us by the end of day 7 (23:59:59 KST, Korea time), counting the day after payment is confirmed as day 1. After you tap Open report, no refund is available for a change of mind. |
| 누구나 열기 고지 | Once payment is confirmed, anyone with this result link can tap Open report in any browser, and once anyone opens it, no refund is available for a change of mind. |
| 결제 확인 칸 | I agree that delivery starts when Open report is tapped and that I can't cancel for a refund for a change of mind after that. |
| 결제 버튼 | Pay now |
| 이용약관 링크 | Terms of Service |
| 환불 정책 링크 | Refund Policy |
| 진행 중 표시(loading) | Opening the payment window… |
| 실패 안내(error) | Payment was not completed. Tap Pay now to try again. |
| 결제 불가 안내(eu) | Paid readings aren't available for purchase in your country. Your free reading is still fully available. |
| 결제 불가 안내(eu, ko) | 지금 계신 나라에서는 유료 상품을 살 수 없어요. 무료 결과는 그대로 볼 수 있어요. |
| 상품 제공 방법 머리말(ko) | 상품 제공 방법 |
| 상품 제공 방법(ko) | 결제가 확인되면 이 화면에 리포트 목차와 열어보기 버튼이 보입니다. 열어보기를 눌러야 리포트 본문이 열리며, 그때 리포트 제공이 시작됩니다. |
| 청약철회 안내 머리말(ko) | 청약철회 안내 |
| 청약철회 안내(ko) | 열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다. |
| 누구나 열기 고지(ko) | 결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있으며, 누가 열든 그때부터 단순 변심으로는 환불할 수 없습니다. |
| 결제 확인 칸(ko) | 열어보기를 누르면 리포트 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다. |
| 결제 버튼(ko) | 결제하기 |
| 이용약관 링크(ko) | 이용약관 |
| 환불 정책 링크(ko) | 환불 정책 |

### UX-global-launch-05

영어(`en`) 정본이다. 열어보기와 환불 절 문장은 open-to-unlock UX-open-to-unlock-03 의 한국어 문장의 뜻을 옮겼다. 법률 문장이라 모델 검수(REQ-global-launch-004)에 더해 운영자 확인을 거친다(UXDR-0013).

| 자리 | 문구 |
|---|---|
| 페이지 제목(환불 정책) | Refund Policy |
| 페이지 제목(이용약관) | Terms of Service |
| 페이지 제목(개인정보처리방침) | Privacy Policy |
| 다른 조항(자리표시, 환불 정책) | [Other refund policy clauses — English translation of the current Korean edition] |
| 다른 조항(자리표시, 이용약관) | [Other clauses, including paid content and opening a report — English translation of the current Korean edition] |
| 열어보기와 환불 절 제목 | Opening a report and refunds |
| 열어보기 시작 문장 | Delivery of a paid report starts when you tap Open report. After that, you cannot withdraw from the purchase for a change of mind. |
| 환불 기간 문장 | Before you open a report, you can get a full refund by contacting us by the end of day 7, counting the day after the date your payment was confirmed (Korea Standard Time, KST) as day 1. |
| 목차 미리 보기 문장 | Before you open a report, you can see its table of contents. |
| 결제 통화 그대로 환불 문장 | Refunds are made in the currency and amount you paid. If you paid in US dollars, you get back the same US dollar amount you paid. |
| 준거법 머리말 | Governing law |
| 준거법 문장 | These Terms are governed by the laws of the Republic of Korea. This does not take away any protection you have under the mandatory consumer protection laws of the country where you live. |

### UX-global-launch-06

영어(`en`) 정본이다.

| 자리 | 문구 |
|---|---|
| 머리줄(자리표시) | Type |
| 해설 본문(자리표시) | [Type, system and comparison explainer text — English copy from i18n/en and content files] |
| 없는 페이지 | We couldn't find this page. |
| 홈 링크 | Back to home |
