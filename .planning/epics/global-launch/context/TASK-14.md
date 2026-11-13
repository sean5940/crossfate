# TASK-14 정본 사본

TASK-14 워커가 읽는 설계 원문 사본이다. 워커는 Product 저장소를 읽지 못한다. 원문과 다르면 원문이 이긴다. 사본마다 원본 경로와 S4a 입력 매니페스트의 `git_blob` 을 적었다.

## 1. ADR-0012 2절 해당 줄

원본: Product `decisions/adr/0012-sale-route-by-access-country.md`(git_blob `9870a48a9e0cf771e9fb162bf583f068e0f6f7b7`)

```
- 판매 스위치(`GLOBAL_SALES`, ADR-0014 6절 `isGlobalSalesOpen`)가 꺼져 있으면 `resolveSaleOffer` 는 ADR-0021 의 언어 판정과 같은 값을 낸다. 화면 언어 ko 는 갈래와 상관없이 국내 채널·KRW·이 에픽 전 가격이고 EU·영국도 막지 않는다. 화면 언어 en 은 `{ kind: 'unavailable', reason: 'locale_closed' }` 이고 이 갈래는 안내 자리에 아무것도 그리지 않는다(UXDR-0018, 결제 불가 안내도 없다). 지금 운영(영어판 켜짐, 엑심베이 결제 열기 전)의 동작 그대로다. 스위치는 `SaleContext.salesOpen` 으로 넘어와 함수는 순수하게 남는다. 위 표는 스위치가 켜져 있을 때의 표다.
- 판매 스위치는 영어판 스위치 `GLOBAL_LAUNCH`(ADR-0014, 운영에서 2026-11-01 부터 켜짐)와 따로다. 영어판을 켠 운영에서 판매 판정만 엑심베이 결제를 여는 때에 바꾸려는 것이다(ADR-0015 2절, Q-global-launch-23·24). `GLOBAL_SALES` 는 `GLOBAL_LAUNCH` 가 켜져 있을 때만 켤 수 있다(ADR-0014 `assertGlobalLaunchConfig`).
- ADR-0021 과의 경계: 결과·궁합·결제 화면처럼 `SaleContext` 를 만드는 동적 페이지는 `isPaidSaleOpen(locale)`·`shouldOmitPaidOffer` 대신 `isPaidSaleOpenFor(ctx, product)`(판매 제안이 `sell` 인가)를 부른다. 접속 나라를 읽지 않는 정적 페이지(홈·유형·해설 글 등 ADR-0021 `PAID_ENTRY_SITES` 의 다른 자리, ADR-0023·0027·0029 의 결제 진입 링크)는 `paidEntryOpenForLocale(locale, salesOpen)` 을 부른다. 스위치가 꺼져 있으면 `isPaidSaleOpen(locale)` 과 같고 켜져 있으면 en·ko 모두 참이다. 그 링크는 결제창을 열지 않고 결과·궁합·결제 화면으로 데려가며 거기서 접속 나라로 다시 판정한다(EU·영국이면 결제 불가 안내). `unlockReport` 는 스위치가 꺼져 있으면 지금처럼 맨 앞에서 ADR-0021 `paidCheckoutRejection` 을 부르고, 켜져 있으면 부르지 않고 `startCheckout` 의 판정만 따른다.
- 결제 화면: 판매 제안이면 기존 결제 화면(가격 줄 + ADR-0004 `CheckoutOpenStepBlock` + 약관 링크)을, 판매 불가(`eu_uk`·`blocked`)면 `CheckoutUnavailable`(상품 이름, 결제 불가 안내, 약관 링크)만 그린다. … 판매 불가 이유가 `locale_closed`(판매 스위치가 꺼진 en)면 결제 화면 자리를 지금 운영처럼 그리지 않는다(ADR-0021 결제 화면 자리 빼기). 결제 불가 안내도 두지 않는다.
- 결제 시작 `startCheckout`(서버 함수): 1) 입력 검사 2) `resolveSaleOffer`. 판정은 결제 화면을 그릴 때의 나라가 아니라 이 결제 시작 요청의 나라로 한다 3) 판매 불가면(이유가 `eu_uk`·`blocked`·`locale_closed` 어느 것이든) `{ status: 'rejected', code: 'sale_unavailable' }` 를 내고 끝낸다. 구매 기록을 만들지 않고 결제 요청 값을 만들지 않는다 …
```

스위치가 켜진 판의 2절 표(바꾸지 않는다): overseas en·ko → 엑심베이·USD·199, kr en·ko → 국내·KRW, unknown en → 엑심베이·USD·199, unknown ko → 국내·KRW, eu_uk·blocked → 판매 불가.

## 2. ADR-0012 6절 해당 시그니처

```text
apps/web/server/global-launch/sale-offer.ts
  export function resolveSaleOffer(ctx: SaleContext, product: PremiumProduct): SaleOffer
    // salesOpen 이 true 면 2절 표. false 면 ADR-0021 과 같다: ko 는 갈래와 상관없이 국내·KRW·domesticPriceKrw, en 은 unavailable('locale_closed')
  export function isPaidSaleOpenFor(ctx: SaleContext, product: PremiumProduct): boolean   // resolveSaleOffer(ctx, product).kind === 'sell'. SaleContext 가 있는 페이지가 ADR-0021 isPaidSaleOpen 대신 부른다
  export function paidEntryOpenForLocale(locale: AppLocale, salesOpen: boolean): boolean   // salesOpen 이면 true, 아니면 ADR-0021 isPaidSaleOpen(locale). 접속 나라를 읽지 않는 정적 페이지의 결제 진입 링크가 부른다

apps/web/server/global-launch/access-country-source.ts
  export function getSaleContext(locale: AppLocale): Promise<SaleContext>   // saleContextFor({ country: await getAccessCountry(), locale, salesOpen: isGlobalSalesOpen() })(ADR-0014 6절)

apps/web/components/global-launch/OfferArea.tsx
  export function OfferArea(props: OfferAreaProps): JSX.Element | null
    // unavailable('locale_closed') 이면 null 을 돌려 offer_area 자체를 내지 않는다(ADR-0021 shouldOmitPaidOffer 와 같은 모양, UXDR-0018)

// apps/web/app/actions.ts 의 unlockReport 는 ctx = await getSaleContext(locale) 를 만든 뒤, ctx.salesOpen 이 false 면 지금처럼 맨 앞에서 ADR-0021 paidCheckoutRejection 을 부르고 거절 값이면 그대로 돌려준다(AC-seo-geo-aeo-042 그대로)
//   그 뒤 결제를 시작할 때 startCheckout(…, ctx) 를 부르고 rejected 면 { error, rejectCode: code } 를, ready 면 기존 { checkout } 자리에 checkout 을 담아 돌려준다. ctx.salesOpen 이 true 면 paidCheckoutRejection 을 부르지 않는다
```

3절 리스크(isPaidSaleOpen 을 부르는 자리 가운데 하나가 판매 스위치를 보지 않고 남음): 판매 스위치 끔·켬 두 판으로 en 결과 페이지의 결제 요소 수를 세는 TC(TC-global-launch-052).

## 3. ADR-0015 N절 상류 확인 요청(요지)

원본: Product `decisions/adr/0015-global-launch-deployment.md`(git_blob `522e583dd740a6301a7dd494d8b967a2117a3ea1`). 엑심베이 결제를 열기 전(2~5 동안)의 판매 모양을 지금 운영 그대로 두나? (a) 지금 운영 그대로 두고 6 에서 함께 연다(이 ADR 그대로) / (b) EU·영국 결제 막기만 2 의 코드 배포에서 먼저 켠다. 제안 (a). 답이 나기 전에는 (a) 다.

## 4. 테스트 계획 TC-global-launch-052

원본: Product `epics/global-launch/test-plan.md`(git_blob `9f5bd88ad4745a11f03224078e72ec9722f38c1f`). 전문은 `context/TASK-0e.md` 4절.

## 5. 이 세션이 Source(로컬 `epic/global-launch`, `92f0efe7`)에서 읽은 것

- `server/paid-sale/paid-sale-gate.ts`: `isPaidSaleOpen(locale, globalLaunch = false)` 는 ko 늘 참, en 은 `globalLaunch` 일 때 참. `shouldOmitPaidOffer`·`paidCheckoutRejection` 도 같은 둘째 인자를 받는다(이 에픽이 더한 것). ADR-0021 판정은 ko 만 판매다.
- 호출부: `app/[locale]/result/[id]/page.tsx:162`·`match/[id]/page.tsx:127` 의 `shouldOmitPaidOffer(locale, purchase !== null, saleContext.globalLaunch)`, `result/[id]/page.tsx:189` 의 `saleContext.globalLaunch && saleContext.access === "unknown"`, `app/actions.ts:122` 의 `paidCheckoutRejection(formData.get("locale"), isGlobalLaunchEnabled())`. 정적 페이지 자리는 main 쪽에 있다(TASK-0f 구현 문서 N절 목록을 쓴다).
- `server/paid-sale/paid-entry.ts`: `PAID_ENTRY_SITES`·`countPaidEntryPoints`.
