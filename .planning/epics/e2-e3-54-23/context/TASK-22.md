# context TASK-22 — 진입 금액 심볼과 관측 칸 둘의 스텁

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-22 가 따르는 설계 원문의 사본이다. 원문과 다르면 원문이 이긴다. 관측 칸 아홉과 `luck-deep-checkout-href.ts` 의 꼴은 `context/TASK-19.md` 2절 그대로다(이 파일은 그 뒤에 더해진 것만 싣는다).

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0027-timing-item-entry-and-events.md | 8c9a86e02f236571d0d9486fa04e54364810c118 | 2절(6절 발췌), 3절(2.4 금액 줄) |

## 2. ADR-0027 6절 발췌 (원문, 새 판에서 더해진 줄)

```text
apps/web/components/result-layout/timing-messages.ts
  export interface TimingMessages { entryLabel: string }   // ko '10년 단위 인생 흐름 상세 보기 ({price})', en 'See your life flow in 10-year steps'
  export const TIMING_MESSAGES_KO: TimingMessages
  export const TIMING_MESSAGES_EN: TimingMessages
  export function getTimingMessages(locale: AppLocale): TimingMessages   // apps/web/i18n/<locale>/ 의 resultTiming.* 를 읽는다
  export function luckDeepEntryLabel(locale: AppLocale, priceLabel: string | null): string   // {price} 를 priceLabel 로 채운다. 틀에 {price} 가 없으면 그대로
  export function luckDeepEntryPriceLabel(offer: Extract<SaleOffer, { kind: 'sell' }>, locale: AppLocale): string
    // 같은 요청의 판매 제안(resolveSaleOffer(saleCtx, 'luck-deep'), ADR-0012)의 currency·amount 를 같은 요청의 판매 자리·결제 화면 가격 칸이 쓰는 기존 가격 표기 함수로 낸 금액 글.
    // 괄호·가격 줄 꼬리 없음. 언어 판 고정값·가격 상수를 읽지 않는다. 국내 밖 ko 접속이면 그 접속 판매가(질문의 2,900원). Q-e2-e3-54-23-09

apps/web/test-support/luck-deep-entry-flow.ts   // 시험 진입점(도움 모듈). 운영 코드가 import 하지 않는다
  export interface LuckDeepEntryObservation {
    entryCount: number                    // [data-ux-key="ux.e2_e3_54_23.01.luck_deep_entry"] 수
    entryHref: string | null              // 진입 a 의 href
    saleSpot: LuckDeepSaleSpot | null     // 그 렌더가 그린 luck-deep 판매 자리(결제 구획·성별 고르기·구매 버튼). 없으면 null
    saleSpotHref: string | null           // 그 렌더의 판매 자리 앵커 주소(같은 입력의 luckDeepCheckoutHref 값). saleSpot 이 null 이면 null
    buyButtonHref: string | null          // 같은 페이지 유료 안내 자리 구매 버튼 a 의 href. 국내 판매 결과처럼 구매 버튼이 없으면 null
    entryPriceLabel: string | null        // 진입 글 안의 금액 글({price} 자리). 진입이 없거나 틀에 {price} 가 없으면(en) null
    salePriceLabel: string | null         // 같은 접속 문맥(locale·country·salesOpen)의 결제 화면 가격 칸(ADR-0012 ux.global_launch.04.price 자리)이 보이는 금액 글. 판매 제안이 sell 이 아니면 null
    entryHasForm: boolean                 // 진입 안이나 진입 자체에 form·input[type=hidden]·button[type=submit] 이 있는가
    anchor: LuckDeepCheckoutAnchor | null // entryHref 가 가리키는 자리
    targetFound: boolean | null           // 같은 페이지 앵커면 그 앵커 id 가 같은 렌더 안에 있는가. 다른 페이지 주소면 null
    checkout: PaidEntryCheckoutObservation | null   // anchor 가 checkout_section 이면 ADR-0016 submitPaidCheckoutEntryForTest 결과, 아니면 null
  }
  export function followLuckDeepEntryForTest(input: { locale: AppLocale; resultId: string; country?: string | null; salesOpen?: boolean }): Promise<LuckDeepEntryObservation>
```

## 3. ADR-0027 2.4 금액 줄 (원문)

- 모양은 UXDR-0021 대로 주 행동 색 굵은 밑줄 글자, 누르는 자리 높이 44px, 끝 화살표 없음이다. 문구는 `timingMessages.entryLabel` 틀이고 ko 는 `10년 단위 인생 흐름 상세 보기 ({price})`, en 은 `See your life flow in 10-year steps`(UX-e2-e3-54-23-01 3절). `{price}` 는 그 사람에게 실제로 파는 값이다(Q-e2-e3-54-23-09 답 「링크를 판매가 2,900원에 맞춤」). 결과 페이지가 판매 자리에 넘기려고 이미 구한 같은 요청의 판매 제안 `offer = resolveSaleOffer(saleCtx, 'luck-deep')`(ADR-0012, `kind: 'sell'`)의 통화·금액을, 같은 요청의 판매 자리와 결제 화면 가격 칸이 그리는 기존 가격 표기 함수로 낸 금액 글이다. 이 셈은 `luckDeepEntryPriceLabel(offer, locale)` 하나가 하고 금액은 `offer.amount`·`offer.currency` 에서만 온다. 화면 언어 판 하나에 묶인 값(ko 판 1,000원)이나 가격 상수를 쓰지 않는다. 그래서 국내 밖에서 한국어로 보는 결과는 그 접속의 판매가(질문이 든 2,900원)로, 국내 접속은 국내 상품 가격으로 적힌다. 괄호와 「한 번만 결제」 같은 가격 줄 꼬리는 넣지 않고 금액 글만 낸다. 금액 글의 꼴(통화 기호·「원」·쉼표)은 같은 요청의 결제 화면 가격 칸이 보이는 금액 글과 같다. 기존 가격 표기 함수의 이름과 금액 글을 떼어 낼 꼴은 TASK-0a 가 N절에 적는다. en 틀은 `{price}` 가 없어 가격을 싣지 않는다(UX-e2-e3-54-23-01 3절). `luckDeepEntryShown` 이 거짓이면 판매 제안이 `sell` 이 아닐 수 있어 이 함수를 부르지 않는다.

S4a 가 본 Source(epic root `1b43c5d6`): `apps/web/components/result-layout/timing-messages.ts` 는 `luckDeepEntryLabel` 까지 빈 글 스텁이고 `luckDeepEntryPriceLabel` 이 없다. `apps/web/test-support/luck-deep-entry-flow.ts` 의 `LuckDeepEntryObservation` 에는 `entryPriceLabel`·`salePriceLabel` 이 없다. `SaleOffer` 는 `apps/web/server/global-launch/sale-offer.ts` 가 내보낸다(`formatPriceLine(offer: Extract<SaleOffer, { kind: "sell" }>, locale)` 159행과 같은 `sell` 갈래 타입).
