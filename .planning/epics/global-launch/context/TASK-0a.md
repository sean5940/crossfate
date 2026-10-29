# global-launch 설계 사본 — ADR-0012·0013 2·6절 원문과 Source 대응

S4a 생산 세션이 S4b 워커용으로 옮긴 사본이다. S4b 워커는 Product 를 읽지 못한다. 원문과 다르면 원문이 이긴다.

## 1. 출처

| Product 경로 | 입력 사본 sha256 |
|---|---|
| decisions/adr/0012-sale-route-by-access-country.md | 32b325c3ccbefc0dc1e06f6774e527f9d41be7997daffe1400dc23ac4416ce0b |
| decisions/adr/0013-eximbay-channel-payment.md | 0452d6e692beddfba5b9b17a4cf4dd9c772390e6e61c05ee88ea59b2eefc0234 |

ADR-0014 2·6절은 `context/TASK-6.md`, ADR-0015 2·6·7절은 `context/TASK-11.md` 에 있다. ADR 6절이 기대는 ADR-0001~0004 의 심볼(`PremiumProduct`·`PurchaseStore`·`FormState`·`unlockReport`·`confirmPayment`·`getReportView`·`ReportArea`·`OpenStepReport`·`CheckoutOpenStepBlock`·`checkoutScreenElement`·`OpenStepTermsSection`·`decideRefund`·`runRefund` 등)은 open-to-unlock 의 `context/TASK-0a.md` 와 Source 그대로다.

## 2. ADR-0012 2절·6절 원문

### 2절 Decision

**결정**: Worker 진입점이 `request.cf.country` 를 내부 헤더 `x-crossfate-access-country` 에 늘 덮어써 넘기고, 서버는 `classifyAccess` 로 접속 갈래 다섯(`blocked`·`eu_uk`·`kr`·`overseas`·`unknown`)을 정한 뒤 `resolveSaleOffer` 로 (갈래, 화면 언어, 상품)에서 판매 제안 하나를 내며, 안내 자리·결제 화면·결제 시작 서버 함수 `startCheckout` 이 모두 같은 제안만 읽는다.

부연:

- 나라 헤더: 진입점은 들어온 요청의 `x-crossfate-access-country` 를 먼저 지우고 `request.cf?.country` 가 있으면 그 값을 대문자로 넣는다. 손님이 보낸 같은 이름 헤더는 그래서 서버에 닿지 않는다. 시험용 덮어쓰기 헤더 `x-crossfate-test-country` 는 환경 값 `ALLOW_TEST_COUNTRY` 가 `'1'` 일 때만 읽고, 운영 배포에는 이 값을 두지 않는다(ADR-0015 배포 체크리스트). 연기 테스트(`scripts/smoke.mjs`)가 이 헤더로 나라를 바꾼다.
- 접속 갈래(`classifyAccess`, 순수 함수): 값을 대문자로 바꾼 뒤 이 순서로 본다. 1) 없음·빈 문자열·`XX`·`T1`·두 글자 영문이 아닌 값이면 `unknown`(용어집 unknown_country_access) 2) `BLOCKED_COUNTRY_CODES`(SA·QA·CN, 기존 `blocked.ts` 값)이면 `blocked` 3) `EU_UK_COUNTRY_CODES` 38개(EU 27개 AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE, GB, 딸린 지역 GI IM JE GG AX RE GP MQ GF YT)이면 `eu_uk` 4) `KR` 이면 `kr` 5) 나머지는 `overseas`(용어집 overseas_sale_access). 목록은 PRD 용어집 eu_uk_access·eu_uk_dependent_territory 그대로이고 그 밖의 지역(MF 등)은 넣지 않는다(PRD N절 Q-global-launch-15 반영).
- 판매 제안(`resolveSaleOffer`, 순수 함수):

| 접속 갈래 | 화면 언어 | 제안 |
|---|---|---|
| `overseas` | en·ko | 판매. 엑심베이 채널, USD, 199(센트) (REQ-global-launch-005·006·014) |
| `kr` | en·ko | 판매. 국내 채널, KRW, 이 에픽 전 상품 가격 (REQ-global-launch-019) |
| `unknown` | en | 판매. 엑심베이 채널, USD, 199 (REQ-global-launch-020·023) |
| `unknown` | ko | 판매. 국내 채널, KRW, 이 에픽 전 상품 가격 (REQ-global-launch-020·023) |
| `eu_uk` | en·ko | 판매 불가 (REQ-global-launch-010·011·013) |
| `blocked` | en·ko | 판매 불가. 진입점이 먼저 막아 여기에 닿지 않는다. 방어로만 둔다 |

  금액은 통화의 최소 단위 정수다(USD 는 센트, KRW 는 원). 199 센트가 PRD 의 1.99달러다(ADR-0013 2절). KRW 가격은 기존 상품 가격표(`apps/web/lib/purchase.ts` 쪽 기존 값)를 `domesticPriceKrw` 로 읽고 이 ADR 이 숫자를 새로 적지 않는다.
- 영어판 스위치가 꺼져 있으면(ADR-0015 `GLOBAL_LAUNCH`) `resolveSaleOffer` 는 갈래와 상관없이 국내 채널·KRW·이 에픽 전 가격을 내고 EU·영국도 막지 않는다. 이 에픽 전 동작 그대로다. 스위치는 `SaleContext.globalLaunch` 로 넘어와 함수는 순수하게 남는다.
- 서버 페이지는 요청마다 `getSaleContext(locale)` 를 한 번 불러 `SaleContext` 를 만들고 안내 자리·결제 화면에 넘긴다. 이 함수만 `next/headers` 를 읽는다. 따로 된 모듈 `access-country-source.ts` 에 두어 테스트가 `vi.mock` 으로 대체할 수 있게 한다(ADR-0001 2절 대체 지점 규칙과 같다). 화면 시험 진입점은 나라를 인자로 받아 `saleContextFor` 로 같은 값을 만든다(6절).
- 무료 결과·무료 궁합·리포트 자리는 `SaleContext` 를 받지 않는다. 그래서 같은 생년월일의 무료 결과가 나라와 상관없이 같다(REQ-global-launch-012, AC-global-launch-015). EU·영국 접속도 이 에픽 전에 산 구매의 리포트 자리와 열어보기는 그대로다(UX-global-launch-02 eu).
- 안내 자리 `OfferArea`: 판매 제안이면 상품 이름 → 가격 줄 → 구매 버튼, 판매 불가면 상품 이름 → 결제 불가 안내(`SaleUnavailableNotice`)만 그린다. 판매 불가 갈래는 가격 줄·구매 버튼·결제 화면 링크를 마크업에 아예 내지 않는다(`hidden`·CSS 숨김 금지, UXDR-0012 2절).
- 결제 화면: 판매 제안이면 기존 결제 화면(가격 줄 + ADR-0004 `CheckoutOpenStepBlock` + 약관 링크)을, 판매 불가면 `CheckoutUnavailable`(상품 이름, 결제 불가 안내, 약관 링크)만 그린다. 이때 `ux.open_to_unlock.04.*` 여섯 Key 요소와 `ux.global_launch.04.price` 가 응답에 없다(UX-global-launch-04 eu).
- 가격 줄 글(`formatPriceLine`): USD 는 en `US$1.99 · One-time payment`, ko `US$1.99 · 한 번만 결제`. KRW 는 en 이면 `₩` 뒤에 세 자리 쉼표를 붙인 금액과 ` · One-time payment`(한글 "원" 없음), ko 이면 `null` 을 내고 호출부가 이 에픽 전 한국어 가격 표시를 그대로 그린다(UXDR-0012 2절, 3절 Negative 둘째 줄). 쉼표는 `Intl` 없이 고정 규칙으로 넣어 실행 환경 로캘에 기대지 않는다.
- 결제 시작 `startCheckout`(서버 함수): 1) 입력 검사 2) `resolveSaleOffer`. 판정은 결제 화면을 그릴 때의 나라가 아니라 이 결제 시작 요청의 나라로 한다 3) 판매 불가면 `{ status: 'rejected', code: 'sale_unavailable' }` 를 내고 끝낸다. 구매 기록을 만들지 않고 결제 요청 값을 만들지 않는다(REQ-global-launch-011·026, AC-global-launch-014·034) 4) 판매 제안의 채널 키가 비었으면(엑심베이 채널 키 없음, ADR-0013 2절) `{ status: 'rejected', code: 'channel_unavailable' }` 를 내고 끝낸다. 예외를 던지지 않고 구매 기록도 결제 요청 값도 만들지 않는다(Q-global-launch-19 답 "국내는 그대로", 엑심베이 결제는 결과 코드로 거절) 5) `PurchaseStore.createPending` 으로 제안의 채널·통화·금액을 담은 결제 확인 전 행을 만들고 6) 포트원 결제 요청 값 `PortOneCheckoutParams` 를 돌려준다. 기존 서버 액션 `unlockReport` 는 결제를 시작할 때 이 함수를 부르고 `rejected` 면 기존 `{ error }` 꼴에 거절 코드 칸 `rejectCode` 를 함께 담아 돌려준다(시그니처는 ADR-0001 6절 그대로, `FormState` 에 선택 칸 하나가 는다). 결제 대행사 결제창 요청은 브라우저가 이 값으로 연다. 그래서 서버 시험의 "결제 대행사 결제 요청 수" 는 `ready` 결과 수이고 브라우저 시험에서는 `PaymentWindowOpener.open` 호출 수다.
- 결제 진행·실패·거절(`CheckoutPayFlow`, 클라이언트): 상태 `idle` → 누름 → `starting`(버튼 `disabled`·`aria-busy`, 안에 `pay_progress`) → 결제 시작이 `ready` 면 `PaymentWindowOpener.open` → 결제창 결과가 실패·손님 취소면 `failed`(버튼 바로 아래 `pay_error`, 버튼 다시 누를 수 있음) → 다시 누르면 `starting`. `starting`·`window_open` 중의 누름은 상태를 바꾸지 않아 결제 시작 요청이 한 번만 나간다(AC-global-launch-029·030·035·036). 결제 시작이 거절 코드 `sale_unavailable` 이면 `unavailable` 로 간다. 이 상태는 결제 확인 칸과 결제 버튼을 그리지 않고 그 자리에 결제 불가 안내(`ux.global_launch.04.eu_unavailable_notice`, `role="status"`)를 그리며 `pay_error`·`pay_progress` 를 내지 않는다. 위의 상품 칸·고지 셋·약관 링크는 그대로 남는다. 버튼이 없으니 다시 결제를 시작할 수 없다(REQ-global-launch-026, AC-global-launch-034, UXDR-0014 2절). 그 밖의 거절 코드(`invalid_input`·`store_failed`·`channel_unavailable`)는 `failed` 로 보인다(UXDR-0014 N절의 읽기). 국내 채널과 엑심베이 채널, 해외 판매 접속과 나라 모름 en 이 같은 컴포넌트를 쓰고 결제 요청 값만 다르다(Q-global-launch-22 답). 문구는 `getCheckoutPaymentMessages(locale)` 이고 ko 값은 이 에픽 전 결제 화면의 진행·실패 문구 그대로다. 결제 불가 안내 문구는 `getSaleMessages(locale).unavailableNotice` 로 eu 상태와 같은 값이다.
- 결제 화면 블록 자리: `CheckoutPayFlow` 가 ADR-0004 `CheckoutOpenStepBlock` 을 그린다. 진행 표시를 결제 버튼 안에, 실패 안내를 결제 버튼 바로 뒤에, 거절 뒤 안내를 결제 확인 칸·결제 버튼 자리에 넣으려고 그 컴포넌트에 선택 prop 셋(`payButtonAddon`·`afterPayButton`·`paySlot`)을 더한다. 셋 다 없으면 이 에픽 전 마크업 그대로라 open-to-unlock 결제 화면 TC 가 바뀌지 않는다.
- UX Key: 이 에픽 레지스트리 Key 는 `uxKeyGL(screen, element)` 로 `ux.global_launch.<NN>.<element>` 를 만든다. open-to-unlock Key 요소는 ADR-0001·0004 의 `uxKey` 그대로 둔다(UXDR-0012 2절 Key).
- 페이지 캐시: 결과·궁합·결제 화면은 `getSaleContext` 가 요청 헤더를 읽어 Next.js 동적 렌더가 된다. 나라마다 다른 마크업이 CDN 에 한 벌로 굳지 않게 이 세 페이지에 정적 캐시(ISR·`force-static`)를 두지 않는다.

### 6절 공개 API 시그니처

경로 머리 `apps/web/` 는 확인된 앱 뿌리이고 `apps/web/lib/geo/blocked.ts`·`apps/web/lib/purchase.ts`·`apps/web/i18n/<locale>/*.json` 은 two-pager 가 적은 기존 파일이다. 그 밖의 디렉터리 이름은 ADR-0001 N절과 같은 가정이고 S4a TASK-0a 는 디렉터리만 실제 배치로 옮기고 심볼 이름·인자·반환 꼴은 유지한다. `AppLocale` 은 ADR-0014 6절, `PremiumProduct`·`PurchaseStore`·`FormState` 는 ADR-0001 6절, `OpenStepCheckoutMessages`·`CheckoutOpenStepBlock` 은 ADR-0004 6절, `PayChannel`·`Currency`·`PortOneCheckoutParams`·`PortOneConfig` 는 ADR-0013 6절의 것이다.

```text
apps/web/lib/geo/sale-region.ts
  export type AccessKind = 'blocked' | 'eu_uk' | 'kr' | 'overseas' | 'unknown'
  export const EU_MEMBER_COUNTRY_CODES: readonly string[]   // 27개. AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE 이 순서
  export const EU_UK_DEPENDENT_TERRITORY_CODES: readonly string[]   // 10개. GI IM JE GG AX RE GP MQ GF YT 이 순서
  export const EU_UK_COUNTRY_CODES: readonly string[]   // EU_MEMBER_COUNTRY_CODES, 'GB', EU_UK_DEPENDENT_TERRITORY_CODES 를 이 순서로 이은 38개
  export const UNKNOWN_COUNTRY_CODES: readonly string[]   // ['XX', 'T1']
  export const BLOCKED_COUNTRY_CODES: readonly string[]   // 기존 blocked.ts 의 SA·QA·CN 을 다시 내보낸다. 값을 새로 적지 않는다
  export function normalizeCountry(raw: string | null | undefined): string | null   // 앞뒤 공백을 떼고 대문자. 빈 문자열·두 글자 영문이 아닌 값·XX·T1 은 null
  export function classifyAccess(country: string | null | undefined): AccessKind   // 2절 순서. normalizeCountry 가 null 이면 'unknown'

apps/web/lib/geo/access-country.ts
  export const ACCESS_COUNTRY_HEADER = 'x-crossfate-access-country'
  export const TEST_COUNTRY_HEADER = 'x-crossfate-test-country'
  export interface AccessCountryEnv { ALLOW_TEST_COUNTRY?: string }
  export function withAccessCountryHeader(request: Request, cfCountry: string | undefined, env: AccessCountryEnv): Request
    // 새 Request 를 돌려준다. 들어온 ACCESS_COUNTRY_HEADER 를 지우고, env.ALLOW_TEST_COUNTRY === '1' 이고 TEST_COUNTRY_HEADER 가 있으면 그 값을, 아니면 cfCountry 를 대문자로 넣는다. 넣을 값이 없으면 헤더가 없다. TEST_COUNTRY_HEADER 는 늘 지운다
  export function readAccessCountry(headers: Headers): string | null   // ACCESS_COUNTRY_HEADER 값. 없으면 null
// 기존 Worker 진입점(막는 나라 판정이 있는 곳, 경로는 TASK-0a 가 N절에 적는다)이 막는 나라 판정 뒤 Next.js 로 넘기기 전에 withAccessCountryHeader 를 부른다. 막는 나라 응답은 바꾸지 않는다

apps/web/server/global-launch/sale-offer.ts
  export interface SaleContext { access: AccessKind; country: string | null; locale: AppLocale; globalLaunch: boolean }
  export type SaleOffer =
    | { kind: 'sell'; product: PremiumProduct; channel: PayChannel; currency: Currency; amount: number }   // amount 는 통화 최소 단위 정수. 엑심베이는 'USD'·199, 국내는 'KRW'·domesticPriceKrw(product)
    | { kind: 'unavailable'; product: PremiumProduct; reason: 'eu_uk' | 'blocked' }
  export const USD_PRICE_MINOR = 199
  export function domesticPriceKrw(product: PremiumProduct): number   // 기존 상품 가격표의 원화 값. 이 에픽 전과 같다
  export function saleContextFor(input: { country: string | null | undefined; locale: AppLocale; globalLaunch: boolean }): SaleContext   // access 는 classifyAccess(country), country 는 normalizeCountry(country)
  export function resolveSaleOffer(ctx: SaleContext, product: PremiumProduct): SaleOffer   // 2절 표. globalLaunch 가 false 면 늘 국내·KRW·domesticPriceKrw
  export function formatPriceLine(offer: Extract<SaleOffer, { kind: 'sell' }>, locale: AppLocale): string | null
    // 'US$1.99 · One-time payment'(USD, en) | 'US$1.99 · 한 번만 결제'(USD, ko) | '₩1,000 · One-time payment' 꼴(KRW, en. 숫자는 domesticPriceKrw) | null(KRW, ko: 이 에픽 전 한국어 표시 그대로)
  export function formatKrwDigits(amount: number): string   // 세 자리 쉼표. Intl 을 쓰지 않는다. 1000 → '1,000'

apps/web/server/global-launch/access-country-source.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  export function getAccessCountry(): Promise<string | null>   // next/headers 의 headers() 에서 readAccessCountry
  export function getSaleContext(locale: AppLocale): Promise<SaleContext>   // saleContextFor({ country: await getAccessCountry(), locale, globalLaunch: isGlobalLaunchEnabled() })

apps/web/server/global-launch/start-checkout.ts
  export type StartCheckoutRejectCode = 'sale_unavailable' | 'channel_unavailable' | 'invalid_input' | 'store_failed'
  export type StartCheckoutResult =
    | { status: 'ready'; purchaseId: string; checkout: PortOneCheckoutParams }
    | { status: 'rejected'; code: StartCheckoutRejectCode }
  export interface StartCheckoutDeps { store: PurchaseStore; config: PortOneConfig; newPaymentId: () => string }   // PortOneConfig 는 ADR-0013 6절
  export function startCheckout(input: { product: PremiumProduct; subjectId: string; locale: AppLocale }, ctx: SaleContext, deps?: StartCheckoutDeps): Promise<StartCheckoutResult>
    // 판매 불가면 store 를 부르지 않고 rejected('sale_unavailable'). 판매인데 config.channelKeys[offer.channel] 이 null 이면 store 를 부르지 않고 throw 없이 rejected('channel_unavailable')(Q-global-launch-19)
    // 그 밖이면 store.createPending 한 번 뒤 buildCheckoutParams(ADR-0013) 결과를 ready 로. createPending 이 throw 하면 rejected('store_failed')
    // deps 를 빼면 getPurchaseStore()·getPortOneConfig()·crypto.randomUUID. getPortOneConfig 는 이 함수 안(요청 시점)에서만 부른다
// apps/web/app/actions.ts 의 unlockReport(ADR-0001 6절 시그니처 그대로)는 결제를 시작할 때 startCheckout(…, await getSaleContext(locale)) 를 부르고 rejected 면 { error, rejectCode: code } 를, ready 면 기존 { checkout } 자리에 checkout 을 담아 돌려준다
// ADR-0001 의 FormState 에 선택 칸 하나를 더한다: rejectCode?: StartCheckoutRejectCode. 이 칸이 없는 기존 { error } 는 그대로 컴파일된다

apps/web/components/global-launch/checkout-start-outcome.ts
  export type CheckoutStartOutcome = { kind: 'ready'; checkout: PortOneCheckoutParams } | { kind: 'rejected'; code: StartCheckoutRejectCode | 'unknown' }
  export function checkoutStartOutcomeOf(state: FormState): CheckoutStartOutcome
    // checkout 이 있으면 ready. error 가 있으면 rejected 이고 code 는 rejectCode, 없으면 'unknown'. 둘 다 없으면 rejected('unknown')
  export function checkoutStartOutcomeOfResult(result: StartCheckoutResult): CheckoutStartOutcome   // 시험이 startCheckout 결과를 바로 넘길 때 쓴다

apps/web/components/global-launch/ux-key.ts
  export type GlobalLaunchScreen = '01' | '02' | '03' | '04' | '05' | '06'
  export function uxKeyGL(screen: GlobalLaunchScreen, element: string): string   // 'ux.global_launch.<NN>.<element>'. element 는 keys.md 레지스트리의 값
  export function offerScreenOf(product: PremiumProduct): '02' | '03'   // luck-deep → '02', match-deep → '03'

apps/web/components/global-launch/sale-messages.ts
  export interface SaleMessages { productName: Record<PremiumProduct, string>; buyButton: string; unavailableNotice: string }
  export const SALE_MESSAGES_EN: SaleMessages   // UX-global-launch-02·03·04 3절 en 값과 글자 그대로 같다(Life Flow In Depth, Compatibility In Depth, Get the full reading, Paid readings aren't available …)
  export const SALE_MESSAGES_KO: SaleMessages   // unavailableNotice 는 UX-global-launch-02 3절 (ko) 값. productName·buyButton 은 이 에픽 전 한국어 사전 값
  export function getSaleMessages(locale: AppLocale): SaleMessages   // apps/web/i18n/<locale>/ 사전의 sale.* 키를 읽는다

apps/web/components/global-launch/OfferArea.tsx   // 훅이 없는 표시 컴포넌트. 결과·궁합 페이지가 쓴다
  export interface OfferAreaProps { offer: SaleOffer; locale: AppLocale; messages: SaleMessages; checkoutHref: string; legacyKoPrice?: React.ReactNode }   // legacyKoPrice 는 formatPriceLine 이 null 일 때 그릴 이 에픽 전 한국어 가격 표시. 이 에픽 전 ko 안내 자리에 가격이 없었으면 넘기지 않고 그때는 offer_price 를 내지 않는다(UXDR-0012 3절 Negative 둘째 줄)
  export function OfferArea(props: OfferAreaProps): JSX.Element
    // Key(offerScreenOf(offer.product)): offer_area(컨테이너) > offer_title, 그리고 sell 이면 offer_price → buy_button(a, href=checkoutHref), unavailable 이면 eu_unavailable_notice(p)
    // unavailable 이면 offer_price·buy_button·결제 화면 링크를 마크업에 내지 않는다

apps/web/components/global-launch/SaleUnavailableNotice.tsx
  export interface SaleUnavailableNoticeProps { screen: '02' | '03' | '04'; message: string }
  export function SaleUnavailableNotice(props: SaleUnavailableNoticeProps): JSX.Element
    // p. Key uxKeyGL(screen, 'eu_unavailable_notice'). screen '04' 이면 role="status"(UX-global-launch-04 4절, eu·eu-rejected 공통), '02'·'03' 은 role 없음(보이는 글)

apps/web/components/global-launch/CheckoutUnavailable.tsx
  export interface CheckoutUnavailableProps { product: PremiumProduct; messages: SaleMessages; termsHref: string; refundHref: string; termsLabel: string; refundLabel: string }
  export function CheckoutUnavailable(props: CheckoutUnavailableProps): JSX.Element
    // Key(04): product_name, eu_unavailable_notice, terms_link, refund_link. ux.open_to_unlock.04.* 요소와 04.price 가 없다

apps/web/components/global-launch/checkout-payment-messages.ts
  export interface CheckoutPaymentMessages { progress: string; error: string }
  export const CHECKOUT_PAYMENT_MESSAGES_EN: CheckoutPaymentMessages   // { progress: 'Opening the payment window…', error: 'Payment was not completed. Tap Pay now to try again.' } (UX-global-launch-04 3절)
  export function getCheckoutPaymentMessages(locale: AppLocale): CheckoutPaymentMessages   // ko 는 이 에픽 전 결제 화면 진행·실패 문구(사전 값 그대로)

apps/web/components/global-launch/checkout-pay-state.ts
  export type CheckoutPayState = { phase: 'idle' } | { phase: 'starting' } | { phase: 'window_open' } | { phase: 'failed' } | { phase: 'unavailable' } | { phase: 'paid' }
  export type CheckoutPayEvent = { type: 'press' } | { type: 'started' } | { type: 'start_rejected'; code: StartCheckoutRejectCode | 'unknown' } | { type: 'window_failed' } | { type: 'window_cancelled' } | { type: 'window_paid' }
  export function checkoutPayReducer(state: CheckoutPayState, event: CheckoutPayEvent): CheckoutPayState
    // idle·failed 에서 press → starting. starting·window_open·unavailable·paid 에서 press 는 그대로. started → window_open
    // start_rejected: code 가 'sale_unavailable' 이면 unavailable, 그 밖이면 failed. window_failed·window_cancelled → failed. window_paid → paid
    // unavailable 은 끝 상태다. 어떤 사건도 상태를 바꾸지 않는다

apps/web/components/global-launch/payment-window.ts
  export type PaymentWindowResult = { kind: 'paid'; paymentId: string } | { kind: 'failed'; code: string } | { kind: 'cancelled' }
  export interface PaymentWindowOpener { open(params: PortOneCheckoutParams): Promise<PaymentWindowResult> }
  export function getPaymentWindowOpener(): PaymentWindowOpener   // 포트원 브라우저 SDK requestPayment 에 붙인다. 손님 취소 코드는 cancelled 로 가른다(코드 값은 TASK-0a 가 포트원 문서로 확인)

apps/web/components/open-step/CheckoutOpenStepBlock.tsx   // ADR-0004 의 것에 선택 prop 셋을 더한다. 셋 다 없으면 ADR-0004 마크업 그대로
  export interface CheckoutOpenStepBlockProps {
    /* ADR-0004 의 messages·consentInputProps·payButtonProps 그대로 */
    payButtonAddon?: React.ReactNode    // pay_button 안, 버튼 글 뒤에 붙는다
    afterPayButton?: React.ReactNode    // pay_button 바로 뒤 형제로 붙는다
    paySlot?: React.ReactNode           // 있으면 consent_label(consent_checkbox 포함)과 pay_button 을 그리지 않고 그 자리에 이것을 그린다. payButtonAddon·afterPayButton 은 무시한다
  }

apps/web/components/global-launch/CheckoutPayFlow.tsx   // 'use client'. 국내·엑심베이, 해외 판매 접속·나라 모름 en·한국 접속 공용
  export interface CheckoutPayFlowProps {
    checkoutMessages: OpenStepCheckoutMessages           // ADR-0004. 로케일 en 이면 OPEN_STEP_CHECKOUT_MESSAGES_EN(ADR-0014)
    consentInputProps?: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>   // 기존 체크 칸 속성 그대로
    messages: CheckoutPaymentMessages
    unavailableMessage: string                           // getSaleMessages(locale).unavailableNotice
    start: () => Promise<CheckoutStartOutcome>           // 운영은 unlockReport 를 부르고 checkoutStartOutcomeOf 로 바꾸는 래퍼. 시험은 대역
    opener?: PaymentWindowOpener                         // 기본 getPaymentWindowOpener()
    onPaid: (result: { paymentId: string }) => void      // 운영은 기존 confirmPayment 와 결제 복귀 이동
  }
  export function CheckoutPayFlow(props: CheckoutPayFlowProps): JSX.Element
    // <CheckoutOpenStepBlock messages={checkoutMessages} consentInputProps={…} payButtonProps={…} payButtonAddon={…} afterPayButton={…} paySlot={…} /> 를 그린다
    // idle: ADR-0004 마크업 그대로
    // starting·window_open: 버튼 disabled, aria-busy="true", payButtonAddon 으로 pay_progress(span, role=status, Key 04.pay_progress)
    // failed: afterPayButton 으로 pay_error(p, role=alert, Key 04.pay_error). 다시 누르면 사라진다
    // unavailable: paySlot 으로 <SaleUnavailableNotice screen="04" message={unavailableMessage} />. consent_checkbox·consent_label·pay_button·pay_progress·pay_error 가 응답에 없다
    // start 와 opener.open 은 press 한 번에 한 번씩만 부른다. start 가 rejected 면 opener.open 을 부르지 않는다
// 기존 결제 화면 컴포넌트(ADR-0004 6절 끝 주석의 자리)는 판매 제안이면 CheckoutOpenStepBlock 을 직접 그리던 자리를 CheckoutPayFlow 로 바꾼다. 위쪽 상품 칸(product_name, price)과 아래 약관 링크(terms_link, refund_link)는 CheckoutPayFlow 밖에 그대로 둔다

apps/web/components/global-launch/__tests__/sale-screens.tsx   // 시험 진입점(테스트가 import 하는 도움 모듈. ADR-0004 premium-screens.tsx 와 같은 자리 규칙)
  export interface SaleScreenInput { locale: AppLocale; country: string | null; globalLaunch?: boolean; store?: PurchaseStore }
    // globalLaunch 기본 true. country null 은 나라 정보 없음. store 는 리포트 자리 판정(getReportView 의 deps)에 쓴다. 빼면 구매 기록 없는 빈 메모리 저장소
  export function resultPageElement(input: SaleScreenInput & { id: string }): Promise<JSX.Element>
  export function matchPageElement(input: SaleScreenInput & { id: string }): Promise<JSX.Element>
  export function invitePageElement(input: SaleScreenInput & { id: string }): Promise<JSX.Element>
    // 운영 페이지 route 가 렌더하는 것과 같은 컴포넌트를 saleContextFor(input) 로 만든 SaleContext 와 함께 렌더한 요소. getSaleContext 를 거치지 않는다. 루트 레이아웃(<html lang>)까지 감싼다
  // 결제 화면은 ADR-0004 checkoutScreenElement 를 쓴다. 이 ADR 이 CheckoutScreenInput 에 칸 둘을 더한다: country?: string | null(기본 'KR'), globalLaunch?: boolean(기본 true). 기존 호출은 그대로 컴파일되고 KR 은 이 에픽 전 화면이다
  export function startCheckoutForTest(input: { product: PremiumProduct; subjectId: string; locale: AppLocale; country: string | null; globalLaunch?: boolean }, store: PurchaseStore): Promise<StartCheckoutResult>   // startCheckout(input, saleContextFor(...), { store, config: TEST_PORTONE_CONFIG, newPaymentId: 순번 })
  export function payButtonCount(root: ParentNode): number   // [data-ux-key="ux.open_to_unlock.04.pay_button"] 와 [data-ux-key$=".buy_button"] 수의 합. 결제창을 여는 요소 수
  export interface CheckoutFlowScreenInput {
    product: PremiumProduct; subjectId: string; locale: AppLocale
    renderCountry: string | null          // 결제 화면을 그릴 때의 접속 나라
    startCountry?: string | null          // 결제 시작 요청의 접속 나라. 빼면 renderCountry. AC-global-launch-034 는 US·KR 로 그리고 DE·GB 로 시작한다
    store: PurchaseStore                  // 새 구매 기록 수를 셀 저장소(ADR-0013 MemoryPurchaseStore.all)
    opener: PaymentWindowOpener           // 결제창 대역. open 호출 수가 결제 대행사 결제 요청 수다
    startCalls?: { count: number }        // 넘기면 결제 시작 요청이 나갈 때마다 count 를 1 올린다(AC-global-launch-029·035)
    globalLaunch?: boolean                // 기본 true
  }
  export function checkoutFlowScreenElement(input: CheckoutFlowScreenInput): Promise<JSX.Element>
    // checkoutScreenElement(ADR-0004)가 그리는 운영 결제 화면과 같은 컴포넌트를 saleContextFor({ country: renderCountry, … }) 로 그리고,
    // CheckoutPayFlow 의 start 를 () => startCheckoutForTest({ …, country: startCountry ?? renderCountry }, store).then(checkoutStartOutcomeOfResult) 로, opener 를 input.opener 로 바꾼 요소
    // @testing-library/react render 에 넘겨 결제 버튼을 누르는 시험(진행·실패·거절 표시)에 쓴다. 결제 확인 칸 체크는 시험이 한다
```

### 3절 리스크 표(원문 옮김)

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 운영에 `ALLOW_TEST_COUNTRY=1` 이 남음 | 손님이 헤더로 EU·영국 막기를 피한다(G-global-launch-02 위반) | ADR-0015 배포 체크리스트 항목으로 운영 환경 값 목록을 확인한다. 진입점 단위 TC 가 값이 없을 때 시험 헤더를 버리는지 본다 |
| 진입점 밖의 경로(서버 액션 직접 호출 등)가 내부 헤더 없이 들어옴 | 나라가 `unknown` 으로 읽혀 EU·영국 손님이 en 이면 USD 로 결제할 수 있다 | 모든 요청이 같은 Worker 진입점을 지나는지 S4a TASK-0a 가 확인한다. Next.js 가 다른 진입점으로도 서빙되면 그 진입점에도 같은 덮어쓰기를 둔다 |
| 결과·궁합·결제 화면 중 하나가 정적 캐시로 남음 | 한 나라의 마크업이 다른 나라 손님에게 나가 EU 손님에게 결제 버튼이 보인다 | 렌더 TC 와 별개로 S4b 리뷰가 세 페이지의 `dynamic`·`revalidate` 설정을 본다. 연기 테스트가 배포본에서 나라 헤더를 바꿔 같은 주소를 연속으로 요청한다 |
| VPN 등으로 EU 손님이 다른 나라로 보임 | EU 손님이 USD 로 산다 | 이 에픽이 받아들인 위험이다. 나라 판정은 `request.cf.country` 하나로 한다(PRD 용어집 access_country). 엑심베이 콘솔의 카드 발급 나라 집계로 운영자가 본다(Q-global-launch-16) |
| 기존 KRW 가격을 다른 곳에서 읽어 값이 갈림 | 안내 자리와 결제 화면의 원화가 다르다 | `domesticPriceKrw` 하나만 쓰고 AC-global-launch-023 TC 가 이 에픽 전 배포본의 값과 견준다 |
| `unlockReport` 가 거절 코드를 `rejectCode` 에 싣지 않고 `{ error }` 만 냄 | 거절 뒤 화면이 결제 불가 안내가 아니라 실패 안내를 보인다(REQ-global-launch-026 위반) | `checkoutStartOutcomeOf` 단위 TC 와 AC-global-launch-034 화면 TC 가 `sale_unavailable` 에서 `04.eu_unavailable_notice` 가 있고 `04.pay_error` 가 없는지 본다 |

## 3. ADR-0013 2절·6절 원문

### 2절 Decision

**결정**: `purchases` 에 칸 넷 `currency`(기본 `'KRW'`)·`pay_channel`(기본 `'domestic'`)·`settle_failure`(기본 null)·`settle_checked_at`(기본 null)을 더하고 `amount` 를 통화 최소 단위 정수로 읽으며, 엑심베이 구매는 결제 시작 때 `('eximbay', 'USD', 199)` 로 만들고, 결제 확인 경로는 엑심베이 구매에서 `checkEximbayPaid` 가 `match` 일 때만 `settled = 1` 로 바꾸고 어긋나면 `settled = 0` 그대로 `settle_failure` 만 남기며, 리포트 자리 판정 `getReportView` 는 그 칸이 있는 엑심베이 구매에 새 갈래 `unconfirmed` 를 내고, 엑심베이 채널 키가 비면 결제 시작이 결과 코드로 거절되며, 환불 취소 요청은 구매 기록의 `currency`·`amount` 를 그대로 싣는다.

부연:

- 금액 단위: 포트원 V2 결제 요청의 `totalAmount` 는 통화의 최소 단위 정수로 적는다고 보고 USD 1.99 를 `199` 로 적는다. KRW 는 최소 단위가 원이라 기존 값과 같다. 구매 기록 `amount` 도 같은 단위다. 그래서 기존 원화 행은 값이 바뀌지 않는다. 이 단위가 포트원 문서와 다르면 바꾸는 곳은 `toPortOneAmount`·`fromPortOneAmount` 둘뿐이다(N절, S4a TASK-0a 확인).
- 이관: 다음 번호 이관 파일 하나로 `alter table purchases add column` 넷을 낸다. `currency text not null default 'KRW'`, `pay_channel text not null default 'domestic'`, `settle_failure text`(null 허용, 값은 `'amount_mismatch'`·`'currency_mismatch'`), `settle_checked_at text`(null 허용, ISO 8601 + 오프셋)다. 기존 행은 국내·원화·결제 미확인 기록 없음이 된다. 칸 목록은 상수 `GLOBAL_LAUNCH_PURCHASE_COLUMNS` 로 둔다. 파일 구현은 칸이 없는 옛 행을 읽을 때 같은 기본값을 쓴다.
- 채널 키(`getPortOneConfig`, Q-global-launch-19 답 반영): 국내 채널 키는 이 에픽 전 환경 값이고 비면 이 에픽 전처럼 throw 한다. 엑심베이 채널 키 `PORTONE_EXIMBAY_CHANNEL_KEY` 가 없거나 빈 문자열이면 throw 하지 않고 `channelKeys.eximbay` 를 `null` 로 둔다. 그래서 엑심베이 키가 없는 운영에서도 국내 결제 시작은 이 에픽 전과 같다(REQ-global-launch-019). 엑심베이 판매 제안의 결제 시작은 `startCheckout` 이 `channel_unavailable` 로 거절하고 구매 기록·결제 요청을 만들지 않는다(ADR-0012 2절). 손님에게는 결제 화면의 실패 안내가 보인다(UXDR-0014 N절). `getPortOneConfig` 는 요청 시점에만 부르고 빌드·정적 생성에서 부르지 않는다.
- 결제 요청 값(`buildCheckoutParams`): 판매 제안의 채널로 채널 키를 고른다. 국내는 기존 환경 값(이 에픽 전 채널 키), 엑심베이는 새 환경 값 `PORTONE_EXIMBAY_CHANNEL_KEY` 다. 키가 `null` 인 채널로는 부르지 않는다(부르면 throw. `startCheckout` 이 먼저 거른다). 엑심베이 요청은 `currency: 'USD'`, `totalAmount: 199`, `locale` 은 화면 언어(en → 영어 결제창, ko → 한국어 결제창)다. 국내 채널 요청은 이 에픽 전 값과 같다(REQ-global-launch-019, AC-global-launch-023). 엑심베이 결제창이 손님 이름·이메일 같은 `customer` 칸을 요구하면 그 칸을 TASK-0a 가 포트원 엑심베이 문서로 정해 이 절에 적는다. 이 에픽은 그 값을 손님에게 새로 묻지 않는다(PRD 에 입력 요구가 없다). 요구가 필수이고 손님 입력 없이 채울 수 없으면 S4a 에서 PO 질문으로 돌린다.
- 결제 확인(`settleEximbayPayment`): 기존 `confirmPayment` 가 구매 기록을 읽은 뒤 `payChannel` 이 `'eximbay'` 이면 이 함수로 간다. 1) `purchaseId` 로 구매 기록을 읽어 없으면 `not_found`, `payChannel` 이 `'eximbay'` 가 아니면 `not_eximbay` 2) 입력 `paymentId` 가 그 기록의 `paymentKey`(결제 시작 때 `createPending` 이 `newPaymentId` 로 남긴 값, ADR-0012 2절)와 다르면 `payment_mismatch` 로 끝내고 포트원을 부르지 않는다. 결제 하나로 다른 구매를 결제 확인하지 못하게 하는 검사다(REQ-global-launch-007 의 "그 구매") 3) `PaymentLookup.get(paymentId)` 로 포트원 결제를 읽고 없거나 상태가 결제 완료가 아니면 `not_paid` 4) `checkEximbayPaid(paid)` 가 `match`(통화 `'USD'` 이고 금액 `199`)일 때만 `PurchaseStore.markSettled(purchaseId, paymentId, paidAt, 'eximbay')` 로 `update purchases set settled = 1, paid_at = ?1 where id = ?2 and <결제 키 칸> = ?3 and settled = 0 and pay_channel = 'eximbay' returning paid_at` 을 한 번 친다. 갱신 조건에도 결제 키를 넣어 2) 를 건너뛰는 다른 호출도 남의 구매를 바꾸지 못한다. `<결제 키 칸>` 은 ADR-0001 `PurchaseRecord.paymentKey` 가 읽는 기존 칸이고 이름은 TASK-0a 가 Source 로 확인해 N절에 적는다. 이 갱신은 `settle_failure` 를 null 로 되돌린다. 갱신된 행이 없으면 저장소가 같은 `id` 의 행을 다시 읽어 `not_found`·`payment_mismatch`·`already_settled`·`wrong_channel` 가운데 하나를 낸다 5) `amount_mismatch`·`currency_mismatch` 면 결제 확인하지 않고 `PurchaseStore.markSettleFailed(purchaseId, paymentId, failure, checkedAt)` 로 `update purchases set settle_failure = ?1, settle_checked_at = ?2 where id = ?3 and <결제 키 칸> = ?4 and settled = 0 and pay_channel = 'eximbay'` 한 문장만 친다. `settled`·`paid_at` 은 건드리지 않으므로 구매는 결제 확인 상태가 아니다(REQ-global-launch-007). 그 뒤 그 판정을 돌려준다. 비교 값은 구매 기록의 값이 아니라 상수(`USD_PRICE_MINOR`·`'USD'`)다. REQ-global-launch-007 이 1.99·USD 를 직접 적었다. 3) 의 `not_paid`(결제 완료가 아님)는 "결과를 받기 전" 과 같게 보고 `settle_failure` 를 쓰지 않는다. 결제 대행사가 금액·통화가 다른 결제를 완료로 알린 경우만 결제 미확인 기록이다(PRD 용어집 unconfirmed_eximbay_purchase).
- 리포트 자리(ADR-0001 `getReportView` 확장, REQ-global-launch-025): 구매 기록이 `payChannel = 'eximbay'`, 결제 확인 전(`paymentConfirmedAt` null), 환불 안 됨, `settleFailure` 가 있으면 새 갈래 `{ kind: 'unconfirmed', product, subjectId, title }` 를 낸다. `title` 은 `loadReportOutline` 의 리포트 제목이고 목차·본문·궁합 유료 항목은 읽지 않는다. 그 밖의 결제 확인 전 구매(결과를 받기 전, 국내 채널)는 지금처럼 `unchanged` 다(AC-global-launch-033 의 대조 건). `ReportArea` 는 `unconfirmed` 에 `UnconfirmedPaymentNotice` 를 그린다. 리포트 자리 컨테이너(`ux.open_to_unlock.<01|02>.report_area`)와 제목(`report_title`) 안에 결제 미확인 안내(`ux.global_launch.<02|03>.unconfirmed_notice`, `role="status"`)와 문의처(`unconfirmed_contact`)만 있고 목차·열기 전 안내·누구나 열기 고지·열어보기 버튼·본문이 없다(AC-global-launch-010·033, UXDR-0014 2절). 접속 나라를 보지 않는다. 결제 확인 전이라 열어보기 서버 판정(`markOpened` 의 `not_confirmed`)도 그대로 막는다.
- 결제 미확인 안내 문구와 문의처: 안내 문장은 UX-global-launch-02 3절 값(`getUnconfirmedMessages(locale)`)이다. 문의처 줄은 머리말(en `Contact us:`, ko `문의:`) 뒤에 `getRefundContact()` 값을 잇는다. 그 값은 한 곳(`apps/web/i18n/legal/refund-contact.ts`)에만 두고, 이 에픽 전 한국어 환불 정책(`KR.ko.json`)의 문의 방법 문장이 가리키는 값과 글자 그대로 같아야 하며 공통 영어 판 환불 정책(`GLOBAL.en.json`, ADR-0014) 본문에도 같은 값이 든다. 두 판 본문에 그 값이 들었는지는 단위 TC 가 본다. 값을 문의 페이지 링크로 바꾸지 않는다(UXDR-0014 4절 B).
- 국내 채널 결제 확인은 이 에픽 전 경로 그대로다. 기존 금액 대조 규칙을 바꾸지 않는다(범위 모드 Hold, REQ-global-launch-019).
- 결제 웹훅 같은 다른 결제 확인 경로가 Source 에 있으면 그 경로도 엑심베이 구매에서는 `settleEximbayPayment` 를 거친다. 결제 확인 상태를 쓰는 곳이 둘 이상이면 하나라도 대조를 건너뛰면 REQ-global-launch-007 이 깨진다(3절 리스크).
- 구매 기록 칸: `PurchaseRecord` 에 `currency`·`payChannel`·`settleFailure`·`settleCheckedAt` 이 늘고 `amount` 의 뜻이 "통화 최소 단위" 로 넓어진다. 원화 행은 값과 뜻이 같다.
- 세기(`countConfirmedByChannel`): `select id, currency, amount from purchases where settled = 1 and pay_channel = ?1 order by paid_at` 한 문장을 읽어 건수와 행을 낸다. 금액은 `formatMajorAmount` 로 최소 단위를 주 단위 문자열로 바꿔(USD 199 → `'1.99'`, KRW 1000 → `'1000'`) 함께 낸다(AC-global-launch-012). 운영자는 같은 함수를 부르는 스크립트 `count-purchases-by-channel` 로 NFR-global-launch-02 의 건수를 읽는다. 테스트 결제를 빼는 것과 포트원 콘솔 대조는 사람이 한다(NFR-global-launch-02 `verification: manual`). 환불된 구매도 결제 확인된 구매라 센다. 출력에 `refunded` 건수를 따로 함께 낸다.
- 환불(ADR-0002 확장): 판정(`decideRefund`)은 바꾸지 않는다. 열람 → KST 날짜 기간 순서와 문의 접수 시각 입력이 엑심베이 구매에도 그대로다(REQ-global-launch-018, AC-global-launch-022). 바뀌는 것은 셋이다.
  1. `RefundDecision` 의 `refund` 갈래에 `currency` 가 는다. 값은 구매 기록의 `currency` 다.
  2. `PaymentCanceller.cancel` 입력에 `currency` 가 는다. 포트원 어댑터는 결제 취소 요청에 `amount`(최소 단위)를 싣고, 보내기 전에 `PaymentLookup` 으로 읽은 결제 통화가 입력 `currency` 와 다르면 보내지 않고 `{ ok: false }` 로 끝낸다. 원화로 바꾸는 계산은 어디에도 없다(AC-global-launch-021).
  3. 출력 줄 `환불: 전액 <금액> 취소 요청함` 의 금액을 `formatRefundAmount(amount, currency)` 로 쓴다. KRW 는 이 에픽 전과 같은 `<amount>원`, USD 는 `US$1.99` 다. 끝 JSON 줄에 `currency` 칸이 는다.
- 두 저장소 구현: 새 메서드(`createPending`·`markSettled`·`markSettleFailed`)와 새 칸 판정은 ADR-0001 2절 규칙대로 D1 구현과 파일 구현에 함께 둔다. 파일 구현은 판정·쓰기를 `await` 없이 한 번에 한다.

### 6절 공개 API 시그니처

경로 규칙은 ADR-0012 6절 머리와 같다. 아래의 `interface PurchaseStore` 와 `PurchaseRecord`·`PaymentCanceller`·`RefundDecision` 은 ADR-0001·0002 6절의 것에 칸·메서드를 더한 것이고 기존 칸·메서드는 그대로다.

```text
apps/web/server/payment/channel.ts
  export type PayChannel = 'domestic' | 'eximbay'
  export type Currency = 'KRW' | 'USD'
  export function toPortOneAmount(currency: Currency, minor: number): number   // 포트원 totalAmount 값. 2절 가정대로 minor 그대로
  export function fromPortOneAmount(currency: Currency, total: number): number   // 포트원이 알린 금액을 최소 단위로. 2절 가정대로 total 그대로
  export function formatMajorAmount(currency: Currency, minor: number): string   // USD 199 → '1.99', 5 → '0.05'. KRW 1000 → '1000'. 문자열 산술로 낸다

apps/web/server/payment/portone-config.ts
  export interface PortOneConfig { storeId: string; channelKeys: { domestic: string; eximbay: string | null } }
  export function getPortOneConfig(env?: Record<string, string | undefined>): PortOneConfig
    // env 를 빼면 실행 환경 값. domestic 은 이 에픽 전 채널 키 환경 값이고 비면 이 에픽 전처럼 throw. eximbay 는 PORTONE_EXIMBAY_CHANNEL_KEY 이고 없거나 빈 문자열이면 throw 없이 null(Q-global-launch-19)
  export const TEST_PORTONE_CONFIG: PortOneConfig   // { storeId: 'store-test', channelKeys: { domestic: 'channel-domestic-test', eximbay: 'channel-eximbay-test' } }
  export const TEST_PORTONE_CONFIG_NO_EXIMBAY: PortOneConfig   // TEST_PORTONE_CONFIG 에서 eximbay 만 null

apps/web/server/payment/checkout-params.ts
  export interface PortOneCheckoutParams { storeId: string; channelKey: string; paymentId: string; orderName: string; totalAmount: number; currency: Currency; locale?: 'EN_US' | 'KO_KR'; redirectUrl: string }   // locale 은 엑심베이 요청에 늘 있고 국내 요청은 이 에픽 전에 보내던 경우에만 있다
    // 이 에픽 전 국내 요청이 이 밖의 칸을 더 보내면 TASK-0a 가 그 칸을 그대로 옮긴다. 엑심베이 customer 칸이 필요하면 2절대로 여기에 더한다
  export function buildCheckoutParams(input: { offer: Extract<SaleOffer, { kind: 'sell' }>; paymentId: string; subjectId: string; locale: AppLocale }, config: PortOneConfig): PortOneCheckoutParams
    // channelKey = config.channelKeys[offer.channel]. 그 값이 null 이면 throw(startCheckout 이 먼저 걸러 운영에서는 닿지 않는다), totalAmount = toPortOneAmount(offer.currency, offer.amount), currency = offer.currency
    // locale: 엑심베이는 화면 언어(en → 'EN_US', ko → 'KO_KR'). 국내는 이 에픽 전 값 그대로
    // redirectUrl 은 기존 결제 복귀 경로 /api/payment/return/[locale]/[productId]/[targetId]

apps/web/server/purchases/purchase-store.ts   // ADR-0001·0002 의 것에 더한다
  export type SettleFailure = 'amount_mismatch' | 'currency_mismatch'
  export interface PurchaseRecord { /* ADR-0001 의 칸 그대로 */ currency: Currency; payChannel: PayChannel; settleFailure: SettleFailure | null; settleCheckedAt: Date | null }
    // amount 는 통화 최소 단위 정수다. 옛 행은 'KRW'·'domestic'·null·null. settleFailure 는 결제 확인 전(paymentConfirmedAt null) 엑심베이 행에만 값이 있다
  export interface NewPendingPurchase { product: PremiumProduct; subjectId: string; paymentKey: string; payChannel: PayChannel; currency: Currency; amount: number }
  export type MarkSettledResult = { result: 'settled'; paidAt: Date } | { result: 'not_settled'; reason: 'not_found' | 'payment_mismatch' | 'already_settled' | 'wrong_channel' }
  export type MarkSettleFailedResult = { result: 'recorded' } | { result: 'not_recorded'; reason: 'not_found' | 'payment_mismatch' | 'already_settled' | 'wrong_channel' }
  interface PurchaseStore {
    createPending(input: NewPendingPurchase, now: Date): Promise<PurchaseRecord>   // settled = 0, settle_failure null 행 하나. 실패하면 throw
    markSettled(purchaseId: string, paymentKey: string, paidAt: Date, channel: 'eximbay'): Promise<MarkSettledResult>   // 2절 조건부 갱신 한 문장(settle_failure 를 null 로). 행의 결제 키가 paymentKey 와 다르면 쓰지 않고 payment_mismatch
    markSettleFailed(purchaseId: string, paymentKey: string, failure: SettleFailure, checkedAt: Date): Promise<MarkSettleFailedResult>   // 2절 5) 의 조건부 갱신 한 문장. settled·paid_at 은 쓰지 않는다. 실패하면 throw
  }
  export const GLOBAL_LAUNCH_PURCHASE_COLUMNS: readonly ['currency', 'pay_channel', 'settle_failure', 'settle_checked_at']
// MemoryPurchaseStore(ADR-0001)에 더한다: all(): PurchaseRecord[]   // 만든 순서. 새 구매 기록 수를 세는 시험용

apps/web/server/purchases/__tests__/eximbay-fixtures.ts   // 시험 도움 모듈(테스트 파일 꼴이 아니다)
  export function eximbayPendingRecord(input: { id: string; product: PremiumProduct; subjectId: string; paymentKey?: string }): PurchaseRecord
    // 결제 확인 전 엑심베이 행: payChannel 'eximbay', currency 'USD', amount 199, settleFailure null, 시각 칸 null. paymentKey 기본 'pay-' + id
  export function createFakePaymentLookup(payments: readonly PaidPayment[]): PaymentLookup & { calls: string[] }   // paymentId 로 찾고 없으면 null. get 의 인자를 calls 에 쌓는다

apps/web/migrations/<다음 번호>_purchase_currency_channel.sql
  alter table purchases add column currency text not null default 'KRW';
  alter table purchases add column pay_channel text not null default 'domestic';
  alter table purchases add column settle_failure text;
  alter table purchases add column settle_checked_at text;
  // 번호는 TASK-0a 가 그때 마지막 이관 다음 번호로 정해 N절에 적는다

apps/web/server/payment/payment-lookup.ts
  export interface PaidPayment { paymentId: string; status: 'PAID' | 'FAILED' | 'CANCELLED' | 'READY' | 'OTHER'; total: number; currency: string }   // total 은 포트원이 알린 금액(toPortOneAmount 와 같은 단위), currency 는 포트원이 알린 문자열 그대로
  export interface PaymentLookup { get(paymentId: string): Promise<PaidPayment | null> }
  export function getPaymentLookup(): PaymentLookup   // 기존 포트원 서버 클라이언트에 붙인다

apps/web/server/payment/settle-eximbay.ts
  export type EximbayPaidCheck = 'match' | 'amount_mismatch' | 'currency_mismatch'
  export function checkEximbayPaid(paid: Pick<PaidPayment, 'total' | 'currency'>): EximbayPaidCheck
    // currency !== 'USD' 이면 currency_mismatch(금액이 맞아도), 아니고 fromPortOneAmount('USD', total) !== USD_PRICE_MINOR 이면 amount_mismatch, 아니면 match. (1.99 USD) → match, (0.99 USD) → amount_mismatch, (1.99 KRW) → currency_mismatch
  export type SettleEximbayResult =
    | { status: 'settled'; paidAt: Date }
    | { status: 'rejected'; code: 'not_found' | 'not_eximbay' | 'payment_mismatch' | 'not_paid' | 'amount_mismatch' | 'currency_mismatch' | 'already_settled' }
  export interface SettleEximbayDeps { store: PurchaseStore; lookup: PaymentLookup; clock: Clock }
  export function settleEximbayPayment(input: { purchaseId: string; paymentId: string }, deps?: SettleEximbayDeps): Promise<SettleEximbayResult>
    // amount_mismatch·currency_mismatch 는 store.markSettleFailed(purchaseId, paymentId, code, clock.now()) 한 번 뒤 그 code 로 rejected. 그 밖의 rejected 는 store 에 쓰지 않는다
    // deps 를 빼면 getPurchaseStore()·getPaymentLookup()·systemClock
    // 판정 순서는 2절 1)~5). paymentId !== record.paymentKey 이면 lookup 을 부르지 않고 payment_mismatch. 결제 완료된 USD 199 결제의 paymentId 를 다른 엑심베이 구매의 purchaseId 와 보내면 payment_mismatch 이고 그 구매는 settled = 0 그대로다
    // markSettled 의 not_settled reason 은 같은 이름의 code 로 옮기고 wrong_channel 은 not_eximbay 로 옮긴다
// apps/web/app/actions.ts 의 confirmPayment(ADR-0001 6절 시그니처 그대로)는 구매 기록의 payChannel 이 'eximbay' 이면 settleEximbayPayment 를 부르고, 'domestic' 이면 이 에픽 전 경로 그대로다

apps/web/server/open-step/report-view.ts   // ADR-0001 의 것에 갈래 하나를 더한다
  export type ReportView =
    | /* pre_open·opened·unchanged 는 ADR-0001 그대로 */
    | { kind: 'unconfirmed'; product: PremiumProduct; subjectId: string; title: string }
  // getReportView: 구매 기록이 payChannel 'eximbay' 이고 paymentConfirmedAt null, refundedAt null, settleFailure 가 null 이 아니면 unconfirmed. title 은 loadReportOutline(…, locale).title(ADR-0014 의 locale 인자)
  //   loadReportSections·loadMatchPaidItems 는 부르지 않는다. 그 밖은 ADR-0001 판정 그대로(결과를 받기 전 엑심베이 구매는 unchanged)

apps/web/components/global-launch/unconfirmed-messages.ts
  export interface UnconfirmedMessages { notice: string; contactLabel: string }
  export const UNCONFIRMED_MESSAGES_EN: UnconfirmedMessages   // { notice: "We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you.", contactLabel: 'Contact us:' }
  export const UNCONFIRMED_MESSAGES_KO: UnconfirmedMessages   // { notice: '결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요.', contactLabel: '문의:' }
  export function getUnconfirmedMessages(locale: AppLocale): UnconfirmedMessages   // apps/web/i18n/<locale>/ 사전의 같은 값. 값은 UX-global-launch-02 3절과 글자 그대로 같다

apps/web/i18n/legal/refund-contact.ts
  export function getRefundContact(): string
    // 이 에픽 전 한국어 환불 정책(KR.ko.json)의 문의 방법 문장이 가리키는 값(이메일 등)과 글자 그대로 같은 값 하나. 로케일과 상관없이 같다
    // KR.ko.json·GLOBAL.en.json 환불 정책 본문 문자열에 이 값이 부분 문자열로 들어 있어야 한다(단위 TC)

apps/web/components/global-launch/UnconfirmedPaymentNotice.tsx   // 훅이 없는 표시 컴포넌트
  export interface UnconfirmedPaymentNoticeProps { screen: '02' | '03'; messages: UnconfirmedMessages; contact: string }
  export function UnconfirmedPaymentNotice(props: UnconfirmedPaymentNoticeProps): JSX.Element
    // Fragment 두 요소: unconfirmed_notice(div, role=status, Key uxKeyGL(screen, 'unconfirmed_notice'), 글은 messages.notice)
    //   → unconfirmed_contact(p, Key uxKeyGL(screen, 'unconfirmed_contact'), 글은 messages.contactLabel + ' ' + contact)

apps/web/components/open-step/ReportArea.tsx   // ADR-0001 의 것을 바꾼다
  export interface ReportAreaProps { view: Exclude<ReportView, { kind: 'unchanged' }>; messages: OpenStepMessages; paidItemsLabels?: MatchPaidItemsLabels; unconfirmedMessages?: UnconfirmedMessages; contact?: string }
    // unconfirmed → report_area(Key screenOf(product)) > report_title + UnconfirmedPaymentNotice(screen: luck-deep '02', match-deep '03'). unconfirmedMessages 기본 UNCONFIRMED_MESSAGES_KO, contact 기본 getRefundContact()
    // 결과·궁합 페이지는 getUnconfirmedMessages(locale) 를 넘긴다. pre_open·opened 는 ADR-0001 그대로
// 두 opengraph 이미지(ADR-0001 6절)는 unconfirmed 를 unchanged 와 같게 그린다
// 시험은 ADR-0012 6절 resultPageElement·matchPageElement 에 store(createMemoryPurchaseStore + eximbayPendingRecord)를 넘기고, 그 store 로 settleEximbayPayment(…, { store, lookup: createFakePaymentLookup(…), clock }) 를 먼저 돌린다

apps/web/server/purchases/count-by-channel.ts
  export interface ChannelCount { channel: PayChannel; count: number; refunded: number; purchases: { id: string; currency: Currency; amount: number; amountMajor: string }[] }
  export function countConfirmedByChannel(db: D1Database, channel: PayChannel): Promise<ChannelCount>   // 2절 SQL 한 문장. amountMajor 는 formatMajorAmount
<운영 스크립트 진입점 count-purchases-by-channel>   // 위치는 ADR-0002 환불 스크립트 진입점과 같은 디렉터리. TASK-0a 가 N절에 적는다
  CLI 인자: --channel <domestic | eximbay>   // 출력: '채널: …', '결제 확인 건수: N', '그 가운데 환불: M', 행마다 '<id> <currency> <amountMajor>', 끝 JSON 한 줄

apps/web/server/refund/payment-canceller.ts   // ADR-0002 의 것을 바꾼다
  export interface PaymentCanceller { cancel(input: { paymentKey: string; amount: number; currency: Currency; reason: string }): Promise<{ ok: true } | { ok: false; message: string }> }   // amount 는 최소 단위. 포트원 어댑터는 결제 통화가 currency 와 다르면 보내지 않고 ok: false

apps/web/server/refund/decide-refund.ts   // ADR-0002 의 것을 바꾼다. 판정 규칙은 그대로
  export type RefundDecision =
    | { kind: 'refund'; amount: number; currency: Currency; inquiryAt: Date }
    | /* reject 두 갈래는 ADR-0002 그대로 */

apps/web/server/refund/run-refund.ts   // ADR-0002 의 것을 바꾼다
  // RefundRunResult 의 refunded 갈래에 currency: Currency 가 는다
  export function formatRefundAmount(amount: number, currency: Currency): string   // KRW → '<amount>원'(이 에픽 전 꼴), USD → 'US$' + formatMajorAmount('USD', amount)
  // formatRefundOutcome 의 환불 줄은 '환불: 전액 ' + formatRefundAmount(...) + ' 취소 요청함'. 끝 JSON 에 currency 칸
```

## 4. Source 대응(S4a 가 본 값과 TASK-0a 가 확인할 행)

S4a 생산 세션이 로컬 `epic/global-launch`(`f5662a4`)에서 읽은 값이다. TASK-0a 는 원격 epic root 에서 행마다 다시 확인하고 PR 본문 대응표에 적는다. "TASK-0a 확인" 칸은 S4a 가 확인하지 못한 행이다.

| 행 | ADR 가정 | S4a 가 본 Source | TASK-0a 할 일 |
|---|---|---|---|
| Worker 진입점과 막는 나라 판정 | 기존 Worker 진입점(경로 미상) | `apps/web/worker.ts`. `isBlockedCountry(request.cf?.country)` 면 `blockedResponse()`, 아니면 OpenNext `handler.fetch`. 응답에 `noindexOffProduction`. `scheduled` 가 보관 기간 정리 | 다른 진입점(서버 액션 직접 호출 등)이 이 Worker 를 거치지 않는지 확인(ADR-0012 3절 리스크 둘째 행) |
| Next 서버가 나라를 보는가 | 확인되지 않음 | `apps/web/lib/geo/visitor.ts` 가 `cf-ipcountry` 헤더로 출생지 기본 나라를 고른다 | 판매 갈래는 이 헤더를 쓰지 않는다(ADR-0012 4절 A). 그대로 둔다 |
| 로케일 없는 경로의 지금 처리 | 진입 미들웨어가 ko 로 이동 | 미들웨어 없음. `apps/web/i18n/config.ts` `defaultLocaleRewrites` 를 `next.config.ts` 가 rewrite 로 써서 접두어 없는 주소를 안쪽에서 `/ko` 로 돌린다. 한국어 내부 링크 `localePath('ko', …)` 는 접두어 없음. `LOCALE_SETTINGS.en.enabled: false`, `NEXT_PUBLIC_PREVIEW_LOCALES` 미리보기 켜기 | INDEX N절 상류 확인 요청 2. TASK-6 이 정한다 |
| 화면 언어 사전 자리 | `apps/web/i18n/<locale>/*.json`, open-to-unlock 사전은 `apps/web/messages/<locale>.json` 가정 | `apps/web/i18n/<locale>/{compares,faq,systems,ui}.json`(ko·en 등 9개 로케일). open-to-unlock 사전은 `apps/web/i18n/open-step.json`·`open-step-checkout.json`(로케일 디렉터리 밖) | 두 사전의 꼴(로케일 키 유무)과 en 값 자리 |
| 국내 채널 키 환경 값 | 이 에픽 전 이름 | `PORTONE_CHANNEL_KEY`(`apps/web/lib/payment/config.ts`, `.env.example`). 같은 파일에 `PORTONE_API_SECRET`·`PORTONE_WEBHOOK_SECRET`·`PORTONE_STORE_ID`·`PORTONE_CHANNEL_TYPE` | 기존 설정 읽기의 필수 값 판정과 `getPortOneConfig` 의 관계 |
| 결제 확인 경로 | `confirmPayment` 밖(웹훅 등)이 있는지 미상 | 웹훅 경로 있음: `apps/web/app/api/payment/webhook/route.ts`, `apps/web/lib/payment/{webhook,webhookOutcome,settle,confirm,verify}.ts` | `settled = 1` 을 쓰는 곳 전부를 검색해 적는다 |
| 결제 키 칸 이름 | `<결제 키 칸>` 미상 | 이관 `0002_purchase_payment.sql`·`0003_purchase_payment_unique.sql` 에 있을 것으로 보인다(`settle.ts` 의 `paymentId`) | 칸 이름 확정 |
| 마지막 이관 번호 | 미상 | `0005_open_step_columns.sql`. 다음은 `0006`(main 을 합친 뒤에는 `0006_fortune_calendar.sql` 이 있어 다음은 `0007`) | 그때 마지막 번호 |
| `amount` 를 원으로 읽는 곳 | 미상 | S4a 미확인 | 검색해 목록(TASK-2 가 고친다) |
| 상품 가격표(`domesticPriceKrw`) | `apps/web/lib/purchase.ts` 쪽 | S4a 미확인 | 위치와 값 |
| 결제 화면 컴포넌트 | ADR-0004 6절 끝 주석 자리 | `apps/web/components/premium/CheckoutForm.tsx`(`channelKey: c.channelKey` 를 보낸다) | 진행·실패 표시가 그리는 자리 |
| 환불 스크립트 진입점 | ADR-0002 진입점 디렉터리 | S4a 미확인(open-to-unlock INDEX 는 `scripts/ops/refund*.mjs`) | `count-purchases-by-channel` 자리 |
| `KR.ko.json` 환불 정책 문의처 값 | 미상 | S4a 미확인 | 값과 한글 유무. 한글이면 blocked(PO 질문, ADR-0013 3절 리스크) |
| 한국어 판 약관이 원화·국내 채널을 전제하는 문장 | 미상 | S4a 미확인 | 있으면 PO 질문(ADR-0013 N절, 제안 표지 `[S2]`) |
| 개인정보처리방침 slug | 미상 | S4a 미확인(`apps/web/lib/legal.ts` 에 있을 것) | `PRIVACY_SLUG` 값 |
| ko 약관 판 고르기 | 미상 | `apps/web/lib/legal.ts` `editionFor`(open-to-unlock 확인: `ko` 는 live 판 `KR`) | `pickLegalEdition` 으로 옮길 규칙 |
| 무료 결과·리포트 문장 원천의 영어 | 미상 | S4a 미확인(`@crossfate/narrate` 의 `Locale` 이 9개 로케일) | 영어 원천 유무와 함수 경로 |
| 도시 데이터 언어 | 미상 | `apps/web/lib/geo/countries.json`·`search.ts` | 영어 이름 유무. 한글뿐이면 PO 질문 |
| 사전 읽기의 ko 대체 | 미상 | `apps/web/i18n/messages.ts`·`server.ts` | 대체 유무 |
| `scripts/smoke.mjs` | 저장소 뿌리 가정 | S4a 미확인 | 위치·인자 꼴 |
| 포트원 V2 USD 금액 단위, 엑심베이 `customer` 필수 칸, 손님 취소 코드 | 최소 단위 가정 | S4a 는 문서를 열 수 없다 | 문서로 확인. `customer` 가 손님 입력 없이 채울 수 없는 필수면 blocked(PO 질문) |
| 로컬 게이트 `ultra.config.json` | ADR-0015 7절 "CI 와 같다" | 작업 디렉토리 밖 심볼릭 링크라 S4a 가 읽지 못함. CI `.github/workflows/ci.yml` 은 CIC-0001·0002 두 job | `gates` 다섯 명령이 CI 와 같은지 |
