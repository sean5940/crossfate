# context TASK-21 — luck-deep 진입(판매 자리 기준), 그 설계 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-21 이 따르는 설계·화면 명세 원문의 사본이다. 원문과 다르면 원문이 이긴다. 이 task 의 TC-017·019 새 원문과 진입 쪽 공통 규칙은 `context/TASK-20.md` 2·4절, 새 심볼 꼴은 `context/TASK-19.md` 2절, 화면 명세·UXDR·DESIGN.md 인용은 `brief.md` 5.1·5.3·5.4절이다. `context/TASK-6.md` 는 앞 판이라 따르지 않는다(모양·글자 크기 줄 4절만 그대로 맞다).

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0027-timing-item-entry-and-events.md | a69f15ac0c5122db5b1fde9efe9fd3178a88b5e4 | 2절(2.3·2.4·2.7 발췌), 3절(6절 발췌) |
| decisions/adr/0028-deployment.md | 2e1c160a523b406bdd0944198039eecc98a60f1e | 4절(7절 ⑥·「접속 나라와 구매 상태」) |
| epics/e2-e3-54-23/ux/screens/UX-e2-e3-54-23-01.md | e9908b0de799f677cca5176d59c2ffe587b34861 | 5절(진입 줄) |

## 2. ADR-0027 2.3·2.4·2.7 발췌 (원문)

2.3:

- `ResultBodyModel` 에 `timing: { band, text, itemKey, axis: 'E2' }`, `luckDeepEntryShown: boolean`, `luckDeepEntryHref: string | null` 을 더한다. `luckDeepEntryShown = luckDeepEntryShownFor(view, saleCtx, saleSpot)` 이고 그 값은 `view.kind === 'unchanged' && isPaidSaleOpenFor(saleCtx, 'luck-deep') && saleSpot !== null` 다(Q-e2-e3-54-23-06 답 「실제 판매 자리 기준」). `view` 는 페이지가 유료 안내 자리·결제 구획을 그릴 때 이미 부른 `getReportView` 결과, `saleCtx` 는 같은 페이지의 `getSaleContext(locale)` 결과, `saleSpot` 은 같은 페이지가 그 요청에서 실제로 그린 luck-deep 판매 자리(`luckDeepSaleSpotOf`, 2.4)를 그대로 넘긴다. 세 값을 다시 계산하지 않아 진입과 판매 자리의 판정이 갈리지 않는다. `luckDeepEntryHref` 는 `luckDeepEntryShown` 이면 2.4 의 `luckDeepCheckoutHref` 값, 아니면 `null` 이다.
- 판매 자리 `LuckDeepSaleSpot` 은 셋이다: 국내 판매 결과의 결제 구획(`checkout_section`, `Paywall` 의 판매 갈래), 국내 판매 결과에서 결제 구획 대신 그리는 성별 고르기(`gender_select`), 국내 밖 판매 결과의 유료 안내 자리 구매 버튼(`offer_buy_button`, ADR-0012 `OfferArea` 의 `buy_button`). 어느 것을 그리는지는 지금 결과 페이지가 `showOffer` 와 `paywallRendered` 로 정하는 갈래 그대로이고 `luckDeepSaleSpotOf` 가 그 갈래를 한 곳에서 이름으로 낸다. 셋 가운데 아무것도 그리지 않으면 `null` 이다. 이 에픽이 그 갈래를 바꾸지 않는다.
- 이 식이 거짓인 결과는 넷이다(Q-e2-e3-54-23-05 답 「둘 다 숨기기」, UX-e2-e3-54-23-01 default): 판매가 꺼진 언어 판(`isPaidSaleOpenFor` 거짓), 판매를 막은 EU·영국 접속(`resolveSaleOffer` 가 `eu_uk` 판매 불가 갈래라 거짓), luck-deep 결제 확인을 기다리는 결과(`view.kind === 'unconfirmed'`), 결제가 확인된 결과(`pre_open`·`opened`). ADR-0012 의 차단 접속(`blocked`)도 판매 불가 갈래라 거짓이다. 이 넷에서는 판매 자리도 그리지 않으므로 `saleSpot !== null` 조건은 넷 밖에서 진입만 남는 일을 막는 안전 조건이다. 곧 진입은 그 페이지가 luck-deep 판매 자리를 그린 결과에만 있다. 국내 판매 결과는 구매 버튼이 없어도 결제 구획이나 성별 고르기가 판매 자리라 진입이 보이고, 국내 밖 판매 결과는 구매 버튼이 판매 자리라 진입이 보인다. 결제 확인 전(`unchanged` 안)·환불된 결과도 판매 자리가 그려지므로 진입이 보인다.
- 창작자 문맥: `reactions` 는 창작자면 늘 있다. 성격 특징 항목(0개 또는 3~4개) 다음에 시기 항목, 그 다음 `luckDeepEntryShown` 이면 진입이 `reaction_list` 의 마지막 자식이다.
- 다른 브라우저 문맥: `reaction_list` 가 없다. `type_block` 바로 다음 형제로 `timing_block`(`section`)이 오고 안에 `timing_text`(`p`)와 진입이 차례로 있다.

2.4:

- `LuckDeepEntry` 는 `a` 하나다. `href` 는 그 페이지가 그린 판매 자리들이 쓰는 앵커 주소, 곧 지금 `offerCheckoutHref` 가 그 결과의 luck-deep 에 내는 문자열과 같다(Q-e2-e3-54-23-04 답 「기존 구매 버튼과 같은 자리」, Q-e2-e3-54-23-06 답 「실제 판매 자리 기준」). 국내 밖 판매 결과에서는 이 값이 유료 안내 자리 구매 버튼(`ux.result_expectation_gap.01.paid_checkout_entry` 자리의 `buy_button`, ADR-0012 `OfferArea` 의 `checkoutHref`)의 `href` 와 같다. 국내 판매 결과에서는 구매 버튼이 없고 이 값이 결제 구획이나 성별 고르기를 가리킨다. 이 문자열을 만드는 코드는 `luckDeepCheckoutHref(input)` 하나다. 지금 `offerCheckoutHref` 가 이미 그 문자열을 내는 함수이므로 새 셈을 짓지 않고 그 함수를 luck-deep 으로 부른 값을 이 이름으로 낸다(함수를 옮기거나 이름만 다시 내보내는 꼴은 TASK-0a 가 정한다). 결과 페이지는 이 값을 한 번 구해 그 값을 쓰던 판매 자리(`OfferArea` 의 `checkoutHref` 등)와 `LuckDeepEntry` 의 `href` 에 같이 넘긴다.
- 앵커 목적지는 결과 상태가 정하는 셋 가운데 하나다: 결제 구획, 성별 고르기, 생년월일 입력. 어느 상태에서 어디로 가는지는 지금 `offerCheckoutHref` 의 분기 그대로이고 `luckDeepCheckoutAnchorOf(input)` 이 그 분기를 이름으로 낸다. 이 에픽이 분기·앵커 이름·목적지 마크업을 바꾸지 않는다.
- 진입 자리에 결제 폼(숨은 칸·동의 칸·결제 버튼·서버 액션)을 두지 않는다. 같은 폼을 하나 더 그리면 동의 칸이 없어 눌러도 결제창이 열리지 않는다(Q-e2-e3-54-23-04 질문 본문). 동의 확인과 결제창 열기는 앵커가 가리키는 기존 결제 구획(ADR-0023 `CheckoutOpenStepBlock`)에서만 한다. 결제 구획·결제 화면 꼴은 바꾸지 않는다.
- 모양은 UXDR-0021 대로 주 행동 색 굵은 밑줄 글자, 누르는 자리 높이 44px, 끝 화살표 없음이다. 문구는 `timingMessages.entryLabel` 틀이고 ko 는 `10년 단위 인생 흐름 상세 보기 ({price})`, en 은 `See your life flow in 10-year steps`(UX-e2-e3-54-23-01 3절). `{price}` 는 결제 화면이 쓰는 기존 luck-deep 가격 표기 함수의 값이다. 가격 상수를 새로 두지 않는다.
- `luckDeepEntryShown` 이 거짓이면 요소를 렌더 트리에 넣지 않는다. 빈 자리·`hidden`·CSS 숨김·눌렀을 때 막힘 안내로 보내는 꼴을 두지 않는다(UX-e2-e3-54-23-01 purchased, Q-e2-e3-54-23-05 답). 그때 시기 특징 문장 바로 다음은 접힌 구획 목록(다른 브라우저) 이거나 반응 묶음 끝(창작자)이다.
- `checkout_view` 는 결제 화면(결제 구획)이 그려질 때 ADR-0024 가 이미 보낸다. 이 에픽은 진입을 누를 때 따로 이벤트를 보내지 않는다. 결과 페이지 안 결제 구획의 `checkout_view` 가 앵커로 그 구획을 열 때가 아니라 결과 페이지가 열릴 때 나는 꼴이면 MET-e2-e3-54-23-01 이 서지 않는다. TASK-0a 가 확인하고 그 꼴이면 N절 상류 확인 요청을 연다.

2.7 가운데 이 task 에 닿는 줄:

- 모델 타입에 더하는 칸은 필수로 둔다: … `ResultBodyModel.luckDeepEntryShown`·`ResultBodyModel.luckDeepEntryHref`, `assembleResultBody` 입력의 `luckDeepEntryShown`·`luckDeepEntryHref`.
- 컴포넌트 props 의 새 칸은 선택으로 둔다: `ReactionListProps.timingItem?`·`afterTiming?`.
- `assembleResultBody` 를 직접 부르는 기존 시험은 `luckDeepEntryShown`·`luckDeepEntryHref` 를 그 시험이 본 문맥(산 결과·결제 확인 대기·판매 불가면 `false`·`null`, 사지 않은 판매 열린 결과면 `true`·그 시험 문맥의 판매 자리 앵커 주소)으로 명시해 넘긴다.
- `OfferArea`(ADR-0012)·결제 구획(`Paywall`)·성별 고르기의 props·마크업과 결과 페이지의 `showOffer`·`paywallRendered` 갈래는 바꾸지 않는다. 판매 자리에 넘기던 앵커 주소를 `luckDeepCheckoutHref` 로 구하게 바꿀 뿐이라 그 값이 바꾸기 전 `offerCheckoutHref` 값과 같은 문자열이어야 한다. 구매 버튼 `href` 와 결제 구획 진입 주소를 견주던 기존 시험(유료 안내 자리 골든, ADR-0016 2절)이 그대로 서는 것이 그 확인이다. 국내 결과에 구매 버튼을 더 그리지 않는다(Q-e2-e3-54-23-06, 4절 대안 H).

## 3. ADR-0027 6절 발췌 (원문)

```text
apps/web/server/result-view/assemble.ts   // ADR-0016. 바뀌는 것만
  export interface ResultBodyModel { /* 기존 칸 */ timing: { band: TimingBand; text: string; itemKey: string; axis: 'E2' }; luckDeepEntryShown: boolean; luckDeepEntryHref: string | null }
  export function assembleResultBody(input: { /* 기존 칸 */ luckDeepEntryShown: boolean; luckDeepEntryHref: string | null }): ResultBodyModel
  export function luckDeepEntryShownFor(view: ReportView, saleCtx: SaleContext, saleSpot: LuckDeepSaleSpot | null): boolean

apps/web/components/result-layout/TimingBlock.tsx   // 서버 컴포넌트. 다른 브라우저 문맥
  export interface TimingBlockProps { text: string; entry: JSX.Element | null }

apps/web/components/result-layout/LuckDeepEntry.tsx   // 서버 컴포넌트
  export interface LuckDeepEntryProps { href: string; label: string }   // href 는 luckDeepCheckoutHref 값(ResultBodyModel.luckDeepEntryHref)
  export function LuckDeepEntry(props: LuckDeepEntryProps): JSX.Element
    // Key(01): luck_deep_entry. a 하나(href 그대로). 폼·숨은 칸·서버 액션·onClick 이벤트를 두지 않는다. 글자 링크 모양, 높이 44px, 끝 화살표 없음

apps/web/components/result-layout/timing-messages.ts
  export interface TimingMessages { entryLabel: string }   // ko '10년 단위 인생 흐름 상세 보기 ({price})', en 'See your life flow in 10-year steps'
  export function getTimingMessages(locale: AppLocale): TimingMessages
  export function luckDeepEntryLabel(locale: AppLocale, priceLabel: string | null): string

apps/web/components/reactions/ReactionList.tsx   // ADR-0017. 바뀌는 것만
  export interface ReactionListProps { /* 기존 칸 */ items: readonly ReactionListItem[]; timingItem?: ReactionListItem; afterTiming?: React.ReactNode }

apps/web/app/[locale]/result/[id]/page.tsx   // ADR-0016. 바뀌는 것만(시그니처 밖 자리)
  // view = getReportView('luck-deep', id, …), saleCtx = getSaleContext(locale) 를 유료 안내 자리와 함께 한 번씩만 구한다
  // saleSpot = luckDeepSaleSpotOf({ showOffer, paywallRendered, genderSelectRendered }) 로 판매 자리를 고른다(지금 갈래 그대로)
  // checkoutHref = luckDeepCheckoutHref({ locale, resultId: id, input, paywallRendered }) 를 그 값을 쓰던 판매 자리와 진입에 같이 넘긴다
  // luckDeepEntryShown = luckDeepEntryShownFor(view, saleCtx, saleSpot), luckDeepEntryHref = luckDeepEntryShown ? checkoutHref : null
```

`luck-deep-checkout-href.ts`·`luck-deep-entry-flow.ts` 의 꼴은 `context/TASK-19.md` 2절이다.

## 4. ADR-0028 7절 발췌 (원문)

- ⑥: 결과 페이지가 판매 자리(국내 판매의 결제 구획·성별 고르기, 국내 밖 판매의 유료 안내 자리 `OfferArea` 구매 버튼)에 넘기던 앵커 주소를 `luckDeepCheckoutHref` 로 구하고 판매 자리 갈래를 `luckDeepSaleSpotOf` 로 고르게 바꾸는 PR(ADR-0027 2.3·2.4·2.7, Q-e2-e3-54-23-04·06 답)은 구매 버튼 `href` 와 결제 구획 진입 주소를 견주던 기존 시험(유료 안내 자리 골든, ADR-0016 2절)과 판매 자리 갈래(어느 결과에 결제 구획·성별 고르기·구매 버튼을 그리는가)를 보던 기존 시험의 기대값을 고치지 않고 green 이어야 한다. 그 시험들이 바꾸기 전과 같은 문자열·같은 갈래임을 확인하는 자리라서다. 그 시험이 red 면 기대값이 아니라 `luckDeepCheckoutHref`·`luckDeepCheckoutAnchorOf`·`luckDeepSaleSpotOf` 를 고친다.
- 접속 나라, 판매 자리와 구매 상태: 진입 노출은 `luckDeepEntryShownFor(view, saleCtx, saleSpot)` 이고 판매를 막은 EU·영국 접속·차단 접속과 결제 확인 대기(`unconfirmed`)·산 결과·판매 자리를 그리지 않은 결과에서 진입이 0개다(ADR-0027 2.3). 진입 목적지는 그 렌더가 그린 판매 자리의 앵커 주소이고 판매 자리는 국내 판매면 결제 구획이나 성별 고르기, 국내 밖 판매면 유료 안내 자리 구매 버튼이다(ADR-0027 2.4). 접속 나라는 운영에서 요청 머리(ADR-0012 `getSaleContext`)로 오지만 CI 요청에는 그 머리가 없다. 그 TC 는 시험 안에서 나라를 넘긴다(`followLuckDeepEntryForTest` 의 `country`, `resultPageElement` 의 `SaleScreenInput`). 두 job 환경에 나라 값·요청 머리 흉내를 넣지 않는다. 구매 상태(`unchanged`·`unconfirmed`·`pre_open`·`opened`)는 `getReportView` 가 읽는 저장소 픽스처(`sqliteD1()`)에 구매 행을 넣어 만들고 결제 대행(포트원·엑심베이)을 부르지 않는다.

## 5. 화면 명세 UX-e2-e3-54-23-01 진입 줄 (원문)

- default: 시기 특징 항목 바로 다음 형제가 luck-deep 진입 링크다. 항목과 12px 떨어지고 반응 버튼과 8px 넘게 떨어진다. 글자 링크 꼴(DESIGN.md `entry-link`: 장밋빛 `gold` 글자 14px 700, 밑줄 4px 띄움, 채움·테두리 없음, 누르는 자리 높이 44px)이고 끝에 화살표를 두지 않는다. 진입은 ink 바탕 위에 놓여 gold / ink 4.91:1 로 본문 합격이다. 라일락·살구 면 위에는 두지 않는다(gold 4.24·4.37 미달). 유료 안내 자리가 이미 주 행동이라 진입은 보조 단계로 둔다(DESIGN.md 화면 규칙 2).
- default: 진입 글자는 반응 선택지 글자(14px 600)와 같은 14px 이고 시기 특징 문장(16px)보다 작다.
- default: 진입을 누르면 그 결과의 기존 luck-deep 결제 화면이 열린다. 진입은 유료 안내 자리의 기존 구매 버튼(`ux.result_expectation_gap.01.paid_checkout_entry`)과 같은 앵커 주소로 가는 링크다. 그 버튼이 그 결과의 상태에 따라 결제 구획·성별 고르기·생년월일 입력 가운데 한 곳으로 보내면 진입도 같은 곳으로 보낸다(Q-e2-e3-54-23-04 답 「기존 구매 버튼과 같은 자리」). 진입 자리에 결제 폼(숨은 칸·동의 체크·결제 버튼)을 하나 더 그리지 않는다.
- default: 진입을 두지 않는 결과(Q-e2-e3-54-23-05 답 「둘 다 숨기기」): 판매가 꺼진 언어 판(UXDR-0018), 판매를 막은 EU·영국 접속(global-launch, 유료 안내 자리에 결제 불가 안내가 보이는 요청), luck-deep 결제 확인을 기다리는 결과, luck-deep 결제가 확인된 결과(purchased). 넷 모두 시기 특징 문장(항목 또는 문단) 바로 다음이 접힌 구획 목록이고 빈자리·대신할 안내를 두지 않는다.
- shared: 덩어리 안에 시기 특징 문단(`timing_text`) 하나, 그 바로 다음 형제로 luck-deep 진입이 온다. 문단과 진입 사이 8px.
- 3절 문구: luck-deep 진입(ko 판 가격 예시) `10년 단위 인생 흐름 상세 보기 (1,000원)`, luck-deep 진입(en, 가격 없는 글) `See your life flow in 10-year steps`. 진입 끝 괄호 안 가격은 그 언어 판 luck-deep 기존 가격 표기(결제 화면과 같은 값·로케일 형식)다. 진입 문구에 가운데점·끝 화살표를 쓰지 않는다.

S4a 메모: 화면 명세의 「유료 안내 자리의 기존 구매 버튼과 같은 앵커 주소」 는 국내 밖 판매 결과에서는 그대로 맞고 국내 판매 결과에서는 ADR-0027 이 그 페이지가 그린 판매 자리(결제 구획·성별 고르기)의 앵커로 읽는다(ADR-0027 N절 2026-11-10 줄).

S4a 가 본 Source(epic root `54dc6d89`): `apps/web/app/[locale]/result/[id]/page.tsx:202-244` 가 `reportView`·`saleContext`·`offer`·`paywallShown`·`genderPickShown`·`showOffer` 를 셈하고 367-373 행에서 `OfferArea` 에 `offerCheckoutHref({ locale, product: 'luck-deep', subjectId: id, paywallRendered: paywallShown, genderPickRendered: genderPickShown })` 를 넘긴다. `OfferArea` 는 판매 제안이 `sell` 일 때만 구매 버튼을 그린다(ADR-0012). `assemble.ts:85-95` 의 `luckDeepEntryShownFor` 와 `LuckDeepEntry.tsx` 는 TASK-0a 스텁이다. 결과를 만든 브라우저가 아닌 문맥에서 성별 없는 결과는 `genderPickView` 가 `none` 이라 국내 판매면 판매 자리가 없다(INDEX N절 상류 확인 요청 7).
