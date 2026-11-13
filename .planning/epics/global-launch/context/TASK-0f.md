# TASK-0f 정본 사본

TASK-0f 워커가 읽는 설계 원문 사본이다. 워커는 Product 저장소를 읽지 못한다. 원문과 다르면 원문이 이긴다. 사본마다 원본 경로와 S4a 입력 매니페스트의 `git_blob` 을 적었다. 이 task 는 아래 심볼의 꼴만 두고 몸체는 타입 기본값이다(지금 동작을 바꾸지 않는다).

## 1. ADR-0014 6절 `apps/web/i18n/config.ts`

원본: Product `decisions/adr/0014-english-locale-and-common-legal-edition.md` 6절(git_blob `563cea94c4b8835ceafcb213f9ef76a2267cddfb`)

```text
apps/web/i18n/config.ts   // 기존 파일에 더한다. 켜진 언어 목록은 ADR-0021 의 enabledLocales(env)·isEnabledLocale 만 쓰고 이 ADR 은 같은 이름을 다시 정의하지 않는다
  export type AppLocale = 'ko' | 'en'
  export type SwitchEnv = Readonly<Record<string, string | undefined>>   // 기본 process.env
  export function isLocaleEnabled(locale: string, env?: SwitchEnv): locale is AppLocale   // locale 이 'ko'·'en' 이고 ADR-0021 isEnabledLocale(locale, env)
  export function isGlobalLaunchEnabled(env?: SwitchEnv): boolean   // env.GLOBAL_LAUNCH === 'on' && enabledLocales(env) 에 'en' 이 있음. 던지지 않는다
  export function isGlobalSalesOpen(env?: SwitchEnv): boolean   // env.GLOBAL_SALES === 'on' && isGlobalLaunchEnabled(env). 던지지 않는다. ADR-0012 getSaleContext·paidEntryOpenForLocale 호출부가 읽는다
  export class GlobalLaunchConfigError extends Error {}
  export function assertGlobalLaunchConfig(env?: SwitchEnv): void
    // GLOBAL_LAUNCH === 'on' 인데 enabledLocales(env) 에 'en' 이 없거나, GLOBAL_SALES === 'on' 인데 GLOBAL_LAUNCH !== 'on' 이면 GlobalLaunchConfigError. 그 밖은 아무것도 하지 않는다
    // [locale] 의 generateStaticParams(ADR-0021 parseEnabledLocales 가 빌드에서 불리는 자리)가 함께 부른다
```

같은 6절 시험 진입점: `LocalePageInput { page; locale; country; params?; salesOpen? }` — salesOpen 기본 true(ADR-0012 SaleContext). `EntryRequestInput { url; acceptLanguage?; cfCountry?; globalLaunch? }` — globalLaunch 는 영어판 스위치(entryRedirectLocation 에 넘기는 값)다. 기본 true.

## 2. ADR-0012 6절 `sale-offer.ts`·시험 진입점

원본: Product `decisions/adr/0012-sale-route-by-access-country.md` 6절(git_blob `9870a48a9e0cf771e9fb162bf583f068e0f6f7b7`)

```text
apps/web/server/global-launch/sale-offer.ts
  export interface SaleContext { access: AccessKind; country: string | null; locale: AppLocale; salesOpen: boolean }   // salesOpen 은 판매 스위치(GLOBAL_SALES). 지난 판의 globalLaunch 칸을 이 이름으로 바꾼다
  export type SaleOffer =
    | { kind: 'sell'; product: PremiumProduct; channel: PayChannel; currency: Currency; amount: number }
    | { kind: 'unavailable'; product: PremiumProduct; reason: 'eu_uk' | 'blocked' | 'locale_closed' }   // locale_closed 는 판매 스위치가 꺼진 en(ADR-0021 과 같은 판정)
  export function saleContextFor(input: { country: string | null | undefined; locale: AppLocale; salesOpen: boolean }): SaleContext
  export function isPaidSaleOpenFor(ctx: SaleContext, product: PremiumProduct): boolean   // resolveSaleOffer(ctx, product).kind === 'sell'
  export function paidEntryOpenForLocale(locale: AppLocale, salesOpen: boolean): boolean   // salesOpen 이면 true, 아니면 ADR-0021 isPaidSaleOpen(locale)

apps/web/server/global-launch/access-country-source.ts
  export function getSaleContext(locale: AppLocale): Promise<SaleContext>   // saleContextFor({ country: await getAccessCountry(), locale, salesOpen: isGlobalSalesOpen() })

apps/web/components/global-launch/__tests__/sale-screens.tsx
  export interface SaleScreenInput { locale: AppLocale; country: string | null; salesOpen?: boolean; store?: PurchaseStore }
    // salesOpen 기본 true(판매 스위치를 켠 판). false 는 지금 운영(ADR-0021 판정) 판
  // 결제 화면은 ADR-0004 checkoutScreenElement 를 쓴다. 이 ADR 이 CheckoutScreenInput 에 칸 둘을 더한다: country?: string | null(기본 'KR'), salesOpen?: boolean(기본 true)
  export function startCheckoutForTest(input: { product; subjectId; locale; country: string | null; salesOpen?: boolean }, store: PurchaseStore): Promise<StartCheckoutResult>   // salesOpen 기본 true
  export interface CheckoutFlowScreenInput { …; salesOpen?: boolean   // 기본 true }
```

같은 ADR N절(테스트 계획 확인 요청): 시험 진입점 입력의 `globalLaunch?` 칸이 `salesOpen?` 으로 바뀌었다(`SaleScreenInput`·`CheckoutScreenInput`·`startCheckoutForTest`·`CheckoutFlowScreenInput`). 기본값은 그대로 true 라 판매를 연 판을 보는 TC 의 뜻은 같다.

같은 ADR 3절 리스크(isPaidSaleOpen 을 부르는 자리): S4a TASK-0a 가 Source 에서 `isPaidSaleOpen`·`shouldOmitPaidOffer`·`paidCheckoutRejection` 을 부르는 곳을 모두 찾아 N절에 적고 2절 경계대로 바꾼다. 이 wave 에서는 TASK-0f 가 목록을 구현 문서에 적고 TASK-14 가 바꾼다.

## 3. ADR-0013 6절 `count-by-channel.ts`

원본: Product `decisions/adr/0013-eximbay-channel-payment.md` 6절(git_blob `a9aace2798c1df353b93ced72b3231fe625111a0`)

```text
apps/web/server/purchases/count-by-channel.ts
  export interface ChannelCount { channel: PayChannel; count: number; refunded: number; purchases: { id: string; currency: Currency; amount: number; amountMajor: string; paidAt: string }[] }   // paidAt 은 저장된 ISO 8601 + 오프셋 그대로
  export interface KstDayWindow { firstDay: string; days: number }   // firstDay 는 KST 날짜 'YYYY-MM-DD'(1일째), days 는 날 수
  export function countConfirmedByChannel(db: D1Database, channel: PayChannel, window?: KstDayWindow): Promise<ChannelCount>
```

## 4. ADR-0015 6절 `launch-checklist.ts`

원본: Product `decisions/adr/0015-global-launch-deployment.md` 6절(git_blob `522e583dd740a6301a7dd494d8b967a2117a3ea1`)

```text
apps/web/scripts/lib/launch-checklist.ts
  export type GlobalLaunchChecklistItem = '영어판 켜기 배포' | '이관 적용' | '판매 스위치 끈 코드 배포' | '검증 배포 확인' | '엑심베이 가맹 승인과 운영 채널 키' | '모델 검수' | '운영자 훑어봄' | '공통 영어 약관 운영자 확인' | '엑심베이 결제 열기' | '90일 해외 결제 건수'
  export const GLOBAL_LAUNCH_CHECKLIST_ITEMS: readonly GlobalLaunchChecklistItem[]   // 위 순서
  export const EXIMBAY_OPEN_PREREQUISITES: readonly GlobalLaunchChecklistItem[]   // 일곱
  export function checkLaunchReadiness(items: readonly ChecklistItem[], eximbayOpenedAt: Date): LaunchReadiness
  export function eximbayOpenedAtOf(items: readonly ChecklistItem[]): Date | null
  export function ninetyDayWindowOf(eximbayOpenedAt: Date): KstDayWindow
```

이 task 에서는 `EXIMBAY_OPEN_PREREQUISITES`·`eximbayOpenedAtOf`·`ninetyDayWindowOf` 를 타입 기본값으로 두고 항목 이름 목록은 바꾸지 않는다(실제 `deploy-checklist.md` 를 읽는 단위 시험 때문. 바꾸기는 TASK-15).

## 5. 이 세션이 Source(로컬 `epic/global-launch`, `92f0efe7`)에서 읽은 것

- `sale-offer.ts`: `SaleContext.globalLaunch`, `saleContextFor({ …, globalLaunch })`, `resolveSaleOffer` 는 `!ctx.globalLaunch` 면 국내 KRW.
- `access-country-source.ts:19`: `saleContextFor({ country, locale, globalLaunch: isGlobalLaunchEnabled() })`.
- `globalLaunch` 칸을 읽는 운영 코드: `app/[locale]/result/[id]/page.tsx:162·189`, `app/[locale]/match/[id]/page.tsx:127`.
- 시험 진입점: `components/global-launch/__tests__/sale-screens.tsx`(33·58·59·83·86·110·123·134행), `locale-screens.tsx`(67·72·79~87·173·182행), `components/open-step/__tests__/premium-screens.tsx`(38·75행).
- `paid-sale-gate.ts`: `isPaidSaleOpen(locale, globalLaunch = false)` 등 셋이 이 에픽이 더한 둘째 인자를 가진다. 운영 호출부는 결과·궁합 페이지와 `app/actions.ts:122` 셋뿐이었다. ADR-0023·0027·0029 의 정적 페이지 자리는 이 로컬 가지에 없다(main 쪽 에픽).
- `config.ts`: `enabledLocales(env)` 가 `GLOBAL_LAUNCH=on` 이면 en 을 더한다. `isGlobalLaunchEnabled()`·`isLocaleEnabled(locale)` 는 인자가 없다.
- `entry-locale.ts`: `entryRedirectLocation` 이 ko 에도 `/ko…` 를 낸다. ADR-0022(main `f8a2b4f`) 전 꼴이다. 그래서 이 로컬 가지는 main 보다 뒤이고 V1 이 base 를 본다.
