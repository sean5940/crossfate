# context TASK-19 — 판매 자리·앵커 주소·진입 관측 스텁

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-19 가 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 앞 판 시그니처와 TASK-0a 대응표는 `context/TASK-0a.md` 다(그 안의 `luckDeepCheckoutTarget`·`luckDeepEntryShownFor(locale, purchased)`·`followLuckDeepEntryForTest({ entry })` 는 낡았다. 이 파일이 이긴다).

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0027-timing-item-entry-and-events.md | a69f15ac0c5122db5b1fde9efe9fd3178a88b5e4 | 2절(6절 발췌), 3절(2.3 판매 자리 줄) |
| epics/e2-e3-54-23/test-plan.md | d6d46f6aa020ca1752ec3d3b5d10866fe6b0700b | 4절(1절 「결과 만들기와 문맥」·「영어 문맥」) |

## 2. ADR-0027 6절 발췌 (원문)

```text
apps/web/components/result-layout/luck-deep-checkout-href.ts
  export type LuckDeepCheckoutAnchor = 'checkout_section' | 'gender_select' | 'birth_input'   // 결제 구획·성별 고르기·생년월일 입력
  export interface LuckDeepCheckoutHrefInput { locale: AppLocale; resultId: string; input: BirthInput; paywallRendered: boolean }
    // 지금 offerCheckoutHref 가 읽는 값. 칸은 TASK-0a 가 그 함수 입력에 맞춘다
  export function luckDeepCheckoutAnchorOf(input: LuckDeepCheckoutHrefInput): LuckDeepCheckoutAnchor   // 지금 offerCheckoutHref 의 분기 그대로
  export function luckDeepCheckoutHref(input: LuckDeepCheckoutHrefInput): string
    // 지금 offerCheckoutHref 가 그 결과의 luck-deep 에 내는 문자열과 같다(그 함수를 부른 값. 새 셈을 짓지 않는다). Q-e2-e3-54-23-04·06
    // 결과 페이지가 한 번 구해 그 값을 쓰던 판매 자리(OfferArea.checkoutHref 등)와 LuckDeepEntry.href 에 같이 넘긴다
  export type LuckDeepSaleSpot = 'checkout_section' | 'gender_select' | 'offer_buy_button'
    // 그 페이지가 실제로 그린 luck-deep 판매 자리: 국내 판매의 결제 구획(Paywall 판매 갈래)·국내 판매의 성별 고르기·국내 밖 판매의 OfferArea buy_button
  export interface LuckDeepSaleSpotInput { showOffer: boolean; paywallRendered: boolean; genderSelectRendered: boolean }
    // 지금 page.tsx 가 판매 자리를 고르는 값. 칸은 TASK-0a 가 page.tsx 의 showOffer·paywallRendered 셈에 맞춘다
  export function luckDeepSaleSpotOf(input: LuckDeepSaleSpotInput): LuckDeepSaleSpot | null
    // 아무것도 그리지 않으면 null. 페이지는 이 값으로 판매 자리를 그리고 같은 값을 luckDeepEntryShownFor 에 넘긴다. 갈래 자체는 바꾸지 않는다

apps/web/test-support/luck-deep-entry-flow.ts   // 시험 진입점(도움 모듈). 운영 코드가 import 하지 않는다
  export interface LuckDeepEntryObservation {
    entryCount: number                    // [data-ux-key="ux.e2_e3_54_23.01.luck_deep_entry"] 수
    entryHref: string | null              // 진입 a 의 href
    saleSpot: LuckDeepSaleSpot | null     // 그 렌더가 그린 luck-deep 판매 자리(결제 구획·성별 고르기·구매 버튼). 없으면 null
    saleSpotHref: string | null           // 그 렌더의 판매 자리 앵커 주소(같은 입력의 luckDeepCheckoutHref 값). saleSpot 이 null 이면 null
    buyButtonHref: string | null          // 같은 페이지 유료 안내 자리 구매 버튼 a 의 href. 국내 판매 결과처럼 구매 버튼이 없으면 null
    entryHasForm: boolean                 // 진입 안이나 진입 자체에 form·input[type=hidden]·button[type=submit] 이 있는가
    anchor: LuckDeepCheckoutAnchor | null // entryHref 가 가리키는 자리
    targetFound: boolean | null           // 같은 페이지 앵커면 그 앵커 id 가 같은 렌더 안에 있는가. 다른 페이지 주소면 null
    checkout: PaidEntryCheckoutObservation | null   // anchor 가 checkout_section 이면 ADR-0016 submitPaidCheckoutEntryForTest 결과, 아니면 null
  }
  export function followLuckDeepEntryForTest(input: { locale: AppLocale; resultId: string; country?: string | null; salesOpen?: boolean }): Promise<LuckDeepEntryObservation>
    // resultPageElement(ADR-0012 SaleScreenInput & { id })를 렌더해 진입 href 를 그 렌더의 판매 자리 앵커 주소와 견주고 앵커를 따라간다
```

## 3. ADR-0027 2.3 판매 자리 줄 (원문)

- 판매 자리 `LuckDeepSaleSpot` 은 셋이다: 국내 판매 결과의 결제 구획(`checkout_section`, `Paywall` 의 판매 갈래), 국내 판매 결과에서 결제 구획 대신 그리는 성별 고르기(`gender_select`), 국내 밖 판매 결과의 유료 안내 자리 구매 버튼(`offer_buy_button`, ADR-0012 `OfferArea` 의 `buy_button`). 어느 것을 그리는지는 지금 결과 페이지가 `showOffer` 와 `paywallRendered` 로 정하는 갈래 그대로이고 `luckDeepSaleSpotOf` 가 그 갈래를 한 곳에서 이름으로 낸다. 셋 가운데 아무것도 그리지 않으면 `null` 이다. 이 에픽이 그 갈래를 바꾸지 않는다.

## 4. 테스트 계획 1절이 시험 진입점에 기대는 꼴 (원문 발췌)

- 결과 만들기와 문맥: 이 문서의 `resultPageElement(locale, resultId)` 는 ADR-0012 시험 진입점 `resultPageElement({ locale, country, salesOpen, store, id: resultId })` 의 줄임이고 따로 적지 않으면 `country: 'KR'`, `salesOpen: true`, `store` 는 luck-deep 구매 기록이 없는 `createMemoryPurchaseStore([])` 다(ADR-0012 6절, 진입 노출이 `getReportView` 와 접속 나라를 읽는다. ADR-0027 2.3).
- 영어 문맥: 판매 여부는 모듈 대체하지 않고 시험 진입점 입력으로 정한다: 판매가 열린 판은 `salesOpen: true`, 「판매가 꺼진 언어 판」 은 `salesOpen: false` 의 `en`(ADR-0012 `locale_closed`, 유료 안내 자리가 없다)이다. 「판매를 막은 EU·영국 접속」 은 `salesOpen: true` 에 `country: 'DE'`·`'GB'` 다(ADR-0012 `eu_uk`). job 환경에 나라 값을 넣지 않는다(ADR-0028 7절 「접속 나라와 구매 상태」).

S4a 가 본 Source(epic root `54dc6d89`): `apps/web/components/global-launch/__tests__/sale-screens.tsx` 의 `SaleScreenInput` 은 `{ locale; country; globalLaunch?; overseasSales?; store? }` 이고 `salesOpen` 칸이 없으며 `store` 를 읽지 않는다. TASK-19 가 `salesOpen` 칸을 더한다. `store` 는 인수 시험 지원 모듈의 저장소 대체(`integration_test/acceptance/e2-e3-54-23/support/purchase-doubles.ts`)가 맡고 이 task 는 바꾸지 않는다.
