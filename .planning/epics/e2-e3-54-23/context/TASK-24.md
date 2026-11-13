# context TASK-24 — luck-deep 진입(판매 자리 기준, 접속 판매가 금액), 그 설계 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-24 가 따르는 설계 원문 가운데 `context/TASK-21.md` 뒤에 바뀐 것의 사본이다. 원문과 다르면 원문이 이긴다.

읽는 순서:

| 무엇 | 어디 | 비고 |
|---|---|---|
| ADR-0027 2.3·2.4·2.7 의 목적지·노출 조건·자리·필수 칸 | `context/TASK-21.md` 2절 | 그대로 맞다. 아래 2절이 더하거나 바꾼 줄만 이 파일이 이긴다(2.3 첫 줄의 칸 목록, 2.4 의 `{price}` 줄, 2.7 의 칸 목록) |
| ADR-0027 6절 `assemble.ts`·`LuckDeepEntry`·`timing-messages`·결과 페이지 | 이 파일 3절 | `context/TASK-21.md` 3절은 앞 판이다(`luckDeepEntryLabel` 칸과 `luckDeepEntryPriceLabel` 이 없다) |
| ADR-0027 6절 `luck-deep-checkout-href.ts` | `context/TASK-19.md` 2절 | 그대로 |
| ADR-0027 6절 `luck-deep-entry-flow.ts` 관측 칸 열하나 | `context/TASK-22.md` 2절, 이 파일 3절 끝(관측 주석) | `context/TASK-19.md` 의 아홉 칸에 둘이 더해졌다 |
| ADR-0028 7절 ⑥·「접속 나라와 구매 상태」 | `context/TASK-21.md` 4절 | 그대로. ④ 의 칸 목록과 ⑦·금액 줄은 이 파일 4절 |
| 화면 명세 진입 줄 | `context/TASK-21.md` 5절 | 그대로(입력 매니페스트 해시가 같다) |
| TC-017·019 새 원문과 진입 쪽 공통 규칙 | `context/TASK-23.md` | `context/TASK-20.md` 4절의 두 TC 는 앞 판 |

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0027-timing-item-entry-and-events.md | 8c9a86e02f236571d0d9486fa04e54364810c118 | 2절(2.3·2.4·2.7 가운데 바뀐 줄, 4절 대안 I·J), 3절(6절 발췌) |
| decisions/adr/0028-deployment.md | c055008a5bfd799f957a75ca85f2c4ef3fb88594 | 4절(7절 ④ 칸 목록·⑦·금액 줄) |
| epics/e2-e3-54-23/ux/screens/UX-e2-e3-54-23-01.md | e9908b0de799f677cca5176d59c2ffe587b34861 | `context/TASK-21.md` 5절(바뀌지 않았다) |

## 2. ADR-0027 2.3·2.4·2.7 가운데 새 판에서 바뀌거나 더해진 줄 (원문)

2.3:

- `ResultBodyModel` 에 `timing: { band, text, itemKey, axis: 'E2' }`, `luckDeepEntryShown: boolean`, `luckDeepEntryHref: string | null`, `luckDeepEntryLabel: string | null` 을 더한다. `luckDeepEntryShown = luckDeepEntryShownFor(view, saleCtx, saleSpot)` 이고 그 값은 `view.kind === 'unchanged' && isPaidSaleOpenFor(saleCtx, 'luck-deep') && saleSpot !== null` 다(Q-e2-e3-54-23-06 답 「실제 판매 자리 기준」). `view` 는 페이지가 유료 안내 자리·결제 구획을 그릴 때 이미 부른 `getReportView` 결과, `saleCtx` 는 같은 페이지의 `getSaleContext(locale)` 결과, `saleSpot` 은 같은 페이지가 그 요청에서 실제로 그린 luck-deep 판매 자리(`luckDeepSaleSpotOf`, 2.4)를 그대로 넘긴다. 세 값을 다시 계산하지 않아 진입과 판매 자리의 판정이 갈리지 않는다. `luckDeepEntryHref` 는 `luckDeepEntryShown` 이면 2.4 의 `luckDeepCheckoutHref` 값, 아니면 `null` 이다. `luckDeepEntryLabel` 은 `luckDeepEntryShown` 이면 2.4 의 `luckDeepEntryLabel(locale, luckDeepEntryPriceLabel(offer, locale))` 값, 아니면 `null` 이다.
- 넷 밖에서도 그 페이지가 판매 자리를 하나도 그리지 않으면(`saleSpot === null`) 진입이 없다. 국내 접속의 다른 브라우저가 연 성별 없는 결과는 결제 구획·성별 고르기·구매 버튼이 모두 그려지지 않아 이 경우다(Q-e2-e3-54-23-08 질문 본문). 그 렌더의 진입은 0개이고 시기 특징 문단 바로 다음이 접힌 구획 목록이다(Q-e2-e3-54-23-08 답 「시험 기대를 링크 0개로 고침」). 판매 자리가 없어도 진입을 그리게 하지 않는다. 그 진입은 갈 앵커 자리가 없어 「그 결과의 luck-deep 결제 화면을 여는 진입」 이 될 수 없으므로 REQ-e2-e3-54-23-013 의 문장을 바꾸지 않는다. 판매 자리를 그리는 갈래(`showOffer`·`paywallRendered`)는 이 에픽이 바꾸지 않는다. 그 TC 의 기대를 0개로 고치는 일은 QA 트랙 몫이다.

2.4:

- 모양은 UXDR-0021 대로 주 행동 색 굵은 밑줄 글자, 누르는 자리 높이 44px, 끝 화살표 없음이다. 문구는 `timingMessages.entryLabel` 틀이고 ko 는 `10년 단위 인생 흐름 상세 보기 ({price})`, en 은 `See your life flow in 10-year steps`(UX-e2-e3-54-23-01 3절). `{price}` 는 그 사람에게 실제로 파는 값이다(Q-e2-e3-54-23-09 답 「링크를 판매가 2,900원에 맞춤」). 결과 페이지가 판매 자리에 넘기려고 이미 구한 같은 요청의 판매 제안 `offer = resolveSaleOffer(saleCtx, 'luck-deep')`(ADR-0012, `kind: 'sell'`)의 통화·금액을, 같은 요청의 판매 자리와 결제 화면 가격 칸이 그리는 기존 가격 표기 함수로 낸 금액 글이다. 이 셈은 `luckDeepEntryPriceLabel(offer, locale)` 하나가 하고 금액은 `offer.amount`·`offer.currency` 에서만 온다. 화면 언어 판 하나에 묶인 값(ko 판 1,000원)이나 가격 상수를 쓰지 않는다. 그래서 국내 밖에서 한국어로 보는 결과는 그 접속의 판매가(질문이 든 2,900원)로, 국내 접속은 국내 상품 가격으로 적힌다. 괄호와 「한 번만 결제」 같은 가격 줄 꼬리는 넣지 않고 금액 글만 낸다. 금액 글의 꼴(통화 기호·「원」·쉼표)은 같은 요청의 결제 화면 가격 칸이 보이는 금액 글과 같다. 기존 가격 표기 함수의 이름과 금액 글을 떼어 낼 꼴은 TASK-0a 가 N절에 적는다. en 틀은 `{price}` 가 없어 가격을 싣지 않는다(UX-e2-e3-54-23-01 3절). `luckDeepEntryShown` 이 거짓이면 판매 제안이 `sell` 이 아닐 수 있어 이 함수를 부르지 않는다.
- AC-e2-e3-54-23-016 TC 는 진입 글의 금액이 같은 접속 문맥(화면 언어·접속 나라·판매 스위치)의 결제 화면 가격 칸이 보이는 금액 글과 같은지 본다. 결제 화면 가격 칸은 판매 제안이 `sell` 이면 국내·국내 밖 모두 있어서 판매 자리 종류와 상관없이 같은 기준으로 견준다. 관측은 6절 `followLuckDeepEntryForTest` 의 `entryPriceLabel`·`salePriceLabel` 이다. 언어 판 하나의 고정 금액을 기대하지 않는다. 그 TC 의 관측 결과를 고치는 일은 QA 트랙 몫이다.

2.7 가운데 바뀐 줄:

- 모델 타입에 더하는 칸은 필수로 둔다: `ResultReading.timing`·`ResultReading.typeKey`, `ResultBodyModel.timing`·`ResultBodyModel.luckDeepEntryShown`·`ResultBodyModel.luckDeepEntryHref`·`ResultBodyModel.luckDeepEntryLabel`, `assembleResultBody` 입력의 `luckDeepEntryShown`·`luckDeepEntryHref`·`luckDeepEntryLabel`. 결과에는 늘 시기 문장이 하나 있고 진입을 보일지는 늘 정해지므로 선택 칸으로 두면 빠뜨린 것을 타입이 잡지 못한다.
- `assembleResultBody` 를 직접 부르는 기존 시험은 `luckDeepEntryShown`·`luckDeepEntryHref`·`luckDeepEntryLabel` 을 그 시험이 본 문맥(산 결과·결제 확인 대기·판매 불가·판매 자리 없음이면 `false`·`null`·`null`, 사지 않은 판매 열린 결과면 `true`·그 시험 문맥의 판매 자리 앵커 주소·그 문맥 판매 제안의 진입 글)으로 명시해 넘긴다.

4절 대안 가운데 새 판에서 더해진 둘:

- I: 판매 자리가 없는 결과에도 진입을 그림. 거절 이유: 그 렌더에는 진입이 갈 결제 구획·성별 고르기·구매 버튼이 없어 앵커가 빈 곳을 가리키거나 판매 자리를 새로 그려야 한다. 판매 자리를 새로 그리면 결과 페이지의 판매 갈래와 PRD 5절(결제 화면 변경은 범위 밖)을 건드린다. 사람이 Q-e2-e3-54-23-08 에 「시험 기대를 링크 0개로 고침」 으로 답했다.
- J: 진입 글은 언어 판 가격(ko 1,000원)으로 두고 판매가를 1,000원으로 내림. 거절 이유: 판매가는 접속 나라가 정하는 판매 제안(ADR-0012)이라 이 에픽이 바꿀 범위가 아니다(PRD 5절 가격 변경 범위 밖). 사람이 Q-e2-e3-54-23-09 에 「링크를 판매가 2,900원에 맞춤」 으로 답했다.

## 3. ADR-0027 6절 발췌 (원문, 새 판)

```text
apps/web/server/result-view/assemble.ts   // ADR-0016. 바뀌는 것만
  export interface ResultBodyModel { /* 기존 칸 */ timing: { band: TimingBand; text: string; itemKey: string; axis: 'E2' }; luckDeepEntryShown: boolean; luckDeepEntryHref: string | null; luckDeepEntryLabel: string | null }
    // reactions: 창작자면 늘 객체(items 는 0개 또는 3~4개), 아니면 null
    // luckDeepEntryHref 는 luckDeepEntryShown 이면 luckDeepCheckoutHref 값, 아니면 null
    // luckDeepEntryLabel 은 luckDeepEntryShown 이면 luckDeepEntryLabel(locale, luckDeepEntryPriceLabel(offer, locale)) 값, 아니면 null. Q-e2-e3-54-23-09
  export function assembleResultBody(input: { /* 기존 칸 */ luckDeepEntryShown: boolean; luckDeepEntryHref: string | null; luckDeepEntryLabel: string | null }): ResultBodyModel
  export function luckDeepEntryShownFor(view: ReportView, saleCtx: SaleContext, saleSpot: LuckDeepSaleSpot | null): boolean
    // view.kind === 'unchanged' && isPaidSaleOpenFor(saleCtx, 'luck-deep') && saleSpot !== null. view 는 ADR-0001·0013 getReportView('luck-deep', id, …) 결과, saleCtx 는 ADR-0012 getSaleContext(locale)
    // saleSpot 은 같은 페이지가 그린 판매 자리(luckDeepSaleSpotOf). Q-e2-e3-54-23-06
    // 거짓: 판매 꺼진 언어 판, eu_uk·blocked 접속, unconfirmed(결제 확인 대기), pre_open·opened(산 결과), 판매 자리를 그리지 않은 결과(국내 접속 다른 브라우저의 성별 없는 결과 등). Q-e2-e3-54-23-05·08

apps/web/components/result-layout/LuckDeepEntry.tsx   // 서버 컴포넌트
  export interface LuckDeepEntryProps { href: string; label: string }   // href 는 luckDeepCheckoutHref 값(ResultBodyModel.luckDeepEntryHref), label 은 ResultBodyModel.luckDeepEntryLabel
  export function LuckDeepEntry(props: LuckDeepEntryProps): JSX.Element
    // Key(01): luck_deep_entry. a 하나(href 그대로). 폼·숨은 칸·서버 액션·onClick 이벤트를 두지 않는다. 글자 링크 모양, 높이 44px, 끝 화살표 없음

apps/web/components/result-layout/timing-messages.ts
  export interface TimingMessages { entryLabel: string }   // ko '10년 단위 인생 흐름 상세 보기 ({price})', en 'See your life flow in 10-year steps'
  export const TIMING_MESSAGES_KO: TimingMessages
  export const TIMING_MESSAGES_EN: TimingMessages
  export function getTimingMessages(locale: AppLocale): TimingMessages   // apps/web/i18n/<locale>/ 의 resultTiming.* 를 읽는다
  export function luckDeepEntryLabel(locale: AppLocale, priceLabel: string | null): string   // {price} 를 priceLabel 로 채운다. 틀에 {price} 가 없으면 그대로
  export function luckDeepEntryPriceLabel(offer: Extract<SaleOffer, { kind: 'sell' }>, locale: AppLocale): string
    // 같은 요청의 판매 제안(resolveSaleOffer(saleCtx, 'luck-deep'), ADR-0012)의 currency·amount 를 같은 요청의 판매 자리·결제 화면 가격 칸이 쓰는 기존 가격 표기 함수로 낸 금액 글.
    // 괄호·가격 줄 꼬리 없음. 언어 판 고정값·가격 상수를 읽지 않는다. 국내 밖 ko 접속이면 그 접속 판매가(질문의 2,900원). Q-e2-e3-54-23-09

apps/web/app/[locale]/result/[id]/page.tsx   // ADR-0016. 바뀌는 것만(시그니처 밖 자리)
  // view = getReportView('luck-deep', id, …), saleCtx = getSaleContext(locale) 를 유료 안내 자리와 함께 한 번씩만 구한다
  // saleSpot = luckDeepSaleSpotOf({ showOffer, paywallRendered, genderSelectRendered }) 로 판매 자리를 고른다(지금 갈래 그대로)
  // checkoutHref = luckDeepCheckoutHref({ locale, resultId: id, input, paywallRendered }) 를 그 값을 쓰던 판매 자리와 진입에 같이 넘긴다
  // luckDeepEntryShown = luckDeepEntryShownFor(view, saleCtx, saleSpot), luckDeepEntryHref = luckDeepEntryShown ? checkoutHref : null
  // offer = resolveSaleOffer(saleCtx, 'luck-deep') 를 판매 자리(OfferArea.offer 등)와 함께 한 번만 구하고 luckDeepEntryLabel = luckDeepEntryShown ? luckDeepEntryLabel(locale, luckDeepEntryPriceLabel(offer, locale)) : null
  // <ResultViewTracker typeKey={reading.typeKey} /> 를 result_body 안에 둔다   (TASK-7 몫)

apps/web/test-support/luck-deep-entry-flow.ts   // followLuckDeepEntryForTest 의 관측 주석
    // resultPageElement(ADR-0012 SaleScreenInput & { id })를 렌더해 진입 href 를 그 렌더의 판매 자리 앵커 주소와 견주고 앵커를 따라간다
    // AC-e2-e3-54-23-016: saleSpot 이 null 이 아닌 사지 않은 결과에서 entryCount 1, entryHref === saleSpotHref, entryHasForm false,
    //   targetFound 가 null 이 아니면 true, anchor 가 checkout_section 이면 checkout.productId 'luck-deep'·targetId === resultId
    //   buyButtonHref 가 null 이 아니면(국내 밖 판매) entryHref === buyButtonHref. 국내 판매 결과의 buyButtonHref null 은 실패가 아니다(Q-e2-e3-54-23-06)
    //   entryPriceLabel 이 null 이 아니면 entryPriceLabel === salePriceLabel. 언어 판 하나의 고정 금액을 기대하지 않는다(Q-e2-e3-54-23-09)
    // AC-e2-e3-54-23-017·Q-e2-e3-54-23-05: 산 결과·unconfirmed·eu_uk 접속·판매 꺼진 언어 판이면 entryCount 0
    // Q-e2-e3-54-23-08: saleSpot 이 null 인 렌더(국내 접속 다른 브라우저의 성별 없는 결과 등)는 entryCount 0, entryHref null
    // AC-e2-e3-54-23-022: 진입과 판매 자리가 같은 결제 구획으로 가므로 그 구획이 그려질 때 checkout_view 1건(installGtagProbe 로 본다)
```

## 4. ADR-0028 7절 가운데 새 판에서 바뀌거나 더해진 줄 (원문)

- ④(칸 목록이 늘었다): 반환·모델 타입에 필수 칸을 더하는 PR(TASK-0a 스텁, ADR-0026 2.9 의 `AxesResult.e2`·`e3`, ADR-0027 2.7 의 `ResultReading.timing`·`typeKey`·`ResultBodyModel.timing`·`luckDeepEntryShown`·`luckDeepEntryHref`·`luckDeepEntryLabel`, `assembleResultBody` 입력의 `luckDeepEntryShown`·`luckDeepEntryHref`·`luckDeepEntryLabel`, `ANALYTICS_EVENT_PARAMS` 넓힘)은 같은 PR 안에서 ④ 그 타입을 통째로 견주던 기존 비인수 시험(`toEqual`·`toStrictEqual`·스냅숏)을 기존 칸만 견주는 꼴로 고치고 시험 픽스처 생성 함수가 새 칸을 채우며 `assembleResultBody` 를 직접 부르는 기존 시험이 세 칸을 그 시험의 문맥대로 넘기게 한다(진입이 없는 문맥이면 `false`·`null`·`null`. ADR-0027 2.7). ④ 를 뒤 PR 로 미루면 TASK-0a PR 부터 CIC-0001 2(또는 3 타입 검사)가 red 다.
- ⑦: 진입 글의 금액을 `luckDeepEntryPriceLabel` 로 내려고 결제 화면 가격 칸이 쓰는 기존 가격 표기 함수에서 금액 글을 떼어 내는 PR(ADR-0027 2.4·6절, Q-e2-e3-54-23-09 답 「링크를 판매가 2,900원에 맞춤」)은 ⑦ 판매 자리와 결제 화면의 가격 글을 보던 기존 시험(ADR-0012 의 `formatPriceLine`·`formatKrwDigits`·`domesticPriceKrw` 단언과 결제 화면 가격 칸 렌더)의 기대값을 고치지 않고 green 이어야 한다. 이 에픽은 판매가와 가격 표기를 바꾸지 않고(PRD 5절) 진입 글이 같은 판매 제안의 금액을 같은 표기로 읽게 할 뿐이라서다. 그 시험이 red 면 기대값이 아니라 떼어 낸 꼴을 고친다. 금액 숫자는 판매 제안에서만 오므로 그 PR 이 가격 상수나 언어 판 고정 금액을 `packages/`·`apps/web/` 소스에 더하지 않는다.
- 「접속 나라, 판매 자리와 구매 상태」 에 더해진 줄: 판매 자리를 하나도 그리지 않는 렌더(`saleSpot === null`, Q-e2-e3-54-23-08 답 「시험 기대를 링크 0개로 고침」)는 국내 접속의 다른 브라우저가 연 성별 없는 결과다(ADR-0027 2.3). 그 렌더에서 진입 0개를 보는 TC 는 시험 안에서 국내 나라를 명시해 넘기고 성별 없는 결과 픽스처를 기존 시험 진입점이 다른 브라우저 문맥을 만드는 방식 그대로 렌더한다. 그 문맥을 만드는 값을 두 job 환경에 넣지 않는다. 진입 글의 금액(Q-e2-e3-54-23-09 답 「링크를 판매가 2,900원에 맞춤」)은 같은 요청의 판매 제안(`resolveSaleOffer`, ADR-0012)에서 오므로 접속 나라와 판매 스위치가 정한다. 금액을 보는 TC(AC-e2-e3-54-23-016)는 `followLuckDeepEntryForTest` 의 `country`·`salesOpen` 을 명시해 국내 접속 ko 와 국내 밖 접속 ko 를 따로 렌더하고 `entryPriceLabel` 을 같은 렌더 문맥의 `salePriceLabel` 과 견준다(ADR-0027 6절). 언어 판 하나의 고정 금액을 기대하지 않는다. 판매 스위치 `GLOBAL_SALES`(ADR-0012 2절)와 시험용 나라 머리 스위치 `ALLOW_TEST_COUNTRY`(ADR-0012 6절)는 두 job 환경에 넣지 않고 가격 숫자를 workflow 나 job 환경 값에 적지 않는다.

## 5. S4a 가 본 Source (epic root `1b43c5d6`)

- TASK-19·20 은 머지됐고 TASK-21 의 변경은 epic root 에 없다. `apps/web/components/result-layout/luck-deep-checkout-href.ts`·`apps/web/test-support/luck-deep-entry-flow.ts`·`timing-messages.ts` 는 스텁이다.
- 가격 표기는 `apps/web/server/global-launch/sale-offer.ts` 에 있다: `formatPriceLine(offer: Extract<SaleOffer, { kind: "sell" }>, locale): string | null`(159행. `OfferArea.tsx:37`·`Paywall.tsx:94`·`SaleCheckoutForm.tsx:154` 가 가격 줄로 쓴다), `formatPrice(currency, amount, locale): string`(209행. 영수증 `apps/web/lib/receipt.ts:37` 도 쓴다), `withOfferProduct`(192행. 국내 가격표와 다른 원화 가격으로 팔 때 `price`·`priceLabel` 을 바꾼다). 어느 것이 결제 화면 가격 칸의 금액 글을 내는지와 가격 줄에서 금액 글만 떼어 낼 꼴은 워커가 확인해 구현 문서에 적는다(ADR-0027 N절이 TASK-0a 에 맡긴 확인. 추정: `formatPrice(offer.currency, offer.amount, locale)` 가 금액 글이다).
- 성별 고르기 구획 `apps/web/components/GenderPick.tsx:73` 과 `CheckoutForm.tsx:333` 은 `product.priceLabel` 을 그린다. 이 task 는 그 표시를 바꾸지 않는다.
- 판매 자리 갈래와 `offerCheckoutHref` 의 자리는 `context/TASK-21.md` 끝 줄과 `context/TASK-19.md` 끝 줄에 적은 그대로다.
