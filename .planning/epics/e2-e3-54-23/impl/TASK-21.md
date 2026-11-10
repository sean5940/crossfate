<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-10
last-reviewed: 2026-11-10
status: active
epic-key: e2-e3-54-23
task-id: TASK-21
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-21.md
  - .planning/epics/e2-e3-54-23/context/TASK-21.md
  - .planning/epics/e2-e3-54-23/context/TASK-20.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-21 luck-deep 판매 자리를 실제로 그린 사지 않은 결과에만 시기 특징 다음에 같은 앵커 주소의 글자 링크 진입을 둔다

## 판정 요약

- 만드는 것: 앵커 주소·판매 자리 셈 함수 셋(`luckDeepCheckoutHref`·`luckDeepCheckoutAnchorOf`·`luckDeepSaleSpotOf`)과 진입 노출 판정 `luckDeepEntryShownFor(view, saleCtx, saleSpot)`, 필수 칸 `luckDeepEntryShown`·`luckDeepEntryHref`, 글자 링크 `LuckDeepEntry`(gold 14px 700 밑줄, 높이 44px, `a` 하나)와 그 자리(창작자는 `reaction_list` 마지막 자식, 다른 브라우저는 `timing_block` 안 `timing_text` 다음), 시험 진입점 `followLuckDeepEntryForTest` 몸체. 옛 `luck-deep-checkout-target.ts` 는 지운다. 영향 파일 17개(신규 4·수정 12·삭제 1), batch 4개, 화면 batch 는 3번.
- 지금 판정할 것(task·ADR 글과 다르게 가는 곳, 모두 가장 관습적인 선택을 가정으로 정했다):
  1. 판매 자리 우선순위. task 2절은 결제 구획 → 성별 고르기 → 구매 버튼 순으로 적었지만 구매 버튼을 먼저 본다. 해외 접속 P1 결과는 결제 구획과 유료 안내 자리 구매 버튼이 한 페이지에 함께 그려지고(`page.tsx` 233행 `paywallShown` 과 243행 `showOffer` 가 둘 다 참), 인수 시험 머리 단언(`sale-spot.ts` 의 `assertForeignSaleHead`)과 TC-017 이 그때 `saleSpot === 'offer_buy_button'` 을 요구한다. 두 갈래의 주소는 `#paywall` 로 같아 목적지는 달라지지 않는다. 그래서 `luckDeepSaleSpotOf` 입력의 `showOffer` 칸에는 페이지의 `showOffer` 가 아니라 "유료 안내 자리가 구매 버튼을 실제로 그리는가(`paidSlotShown && showOffer && offer.kind === 'sell'`)"를 넘긴다. 칸 이름은 ADR 6절 그대로 둔다. `paidSlotShown` 을 접는 까닭은 `showOffer` 만으로는 판매가 닫힌 `en` 처럼 유료 안내 자리가 통째로 빠진 결과도 참이 될 수 있어서다(`page.tsx` 345행 `paidSlot` 이 null).
  2. `isPaidSaleOpenFor(saleCtx, 'luck-deep')`(task·ADR 이름)는 Source 에 없다(`apps/web` 전체 검색 0건). 같은 뜻의 `isPaidSaleOpen(locale, globalLaunch)`(`paid-sale-gate.ts` 9행)를 `isPaidSaleOpen(saleCtx.locale, saleCtx.globalLaunch)` 로 부른다. 새 함수를 서버에 더하지 않는다.
  3. 문구 사전 위치. task 2절은 `apps/web/i18n/<locale>/` 의 `resultTiming.*` 라 적었지만 한두 언어(ko·en)에만 필요한 새 문구는 `i18n/<언어>/`·`ui.json` 에 넣지 않는다(`docs/conventions.md` 190행, `ui.json` 에 키를 더하면 9개 로캘 파일을 함께 고쳐야 한다). `apps/web/i18n/result-timing.json`(언어를 키로 삼은 단일 JSON, `result-layout.json` 과 같은 꼴)에 둔다. dropped TASK-6 가지도 같은 파일을 만들었다.
  4. 진입 문구 가격 표기. `luckDeepEntryLabel(locale, products(locale)['luck-deep'].priceLabel)` 로 그 언어 판 기본 가격표를 쓴다(괄호 덧말 `(부가세 포함)` 은 떼어 `(1,000원)`). TC-017 이 모든 접속 나라에서 ko 문구를 `... (1,000원)` 으로 고정했기 때문이다. 결과로 해외 접속 ko 결과(예: 접속 `US`, 판매가 2,900원)에서는 진입 글은 1,000원인데 그 앵커가 가리키는 결제 구획은 2,900원이다. 미결 사안 1행.
  5. 진입 요소는 `next/link` 가 아니라 `a` 하나다(ADR 6절 「onClick 이벤트를 두지 않는다」, `OfferArea` 의 구매 버튼도 `a`). 포커스 고리는 `globals.css` 기본 층(gold-soft 2px)에 맡기고 `focus-visible:*` 클래스를 더하지 않는다. DESIGN.md 「터치·포커스·폭」 줄이 화면에서 지우거나 바꾸지 말라고 하는데 dropped TASK-6 가지는 gold 고리를 따로 얹었다.
  6. `ReactionList` 의 항목 상자(`div.mt-4.space-y-3`)를 걷어 시기 항목과 진입을 `reaction_list` 의 직계 자식으로 늘어놓는다(간격은 부모 `flex flex-col gap-3`). 지금은 `list.lastElementChild` 가 그 상자라 인수 시험 TC-017·019 의 "마지막 자식" 단언(`task6-luck-deep-entry.test.ts` 140·357행)이 진입이 없는 결과에서도 닿지 못한다. 제목과 첫 항목 사이는 예전 16px 를 `mb-1` 로 맞춘다.
  7. 시험 진입점의 결제 구획 따라가기. 인수 시험 파일이 `@/app/actions` 를 `unlockReport: async () => undefined` 로 대체하므로(`task6-luck-deep-entry.test.ts` 50~57행) `submitPaidCheckoutEntryForTest` 가 그대로는 `result.checkout` 에서 TypeError 로 던진다(`runUnlockReportForTest` 가 대체된 함수의 반환값 `undefined` 를 받는다). 그래서 `followLuckDeepEntryForTest` 가 `vi.importActual('@/app/actions')` 의 실제 `unlockReport` 를 골라 두 도우미(`locale-flows.ts`·`paid-entry-flow.ts`)의 새 선택 인자 `unlockReport?` 로 넘기게 한다. 선택 인자라 기존 호출은 그대로다.
  8. 영향 범위 표기: 코드 확인 결과 결과 페이지 안 결제 구획의 `checkout_view` 는 앵커로 구획을 열 때가 아니라 페이지가 열릴 때 난다(1절 A9 와 5절). task 3절·ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거이고 코드는 바꾸지 않는다.
- 남은 위험:
  - task 3절 정지 조건 둘이 이 구현에서 실제로 걸릴 것으로 코드상 예상된다(1절 A8, 5절).
    - TC-017 의 둘째 시험(성별 없는 rB 를 국내 판매 접속의 다른 브라우저가 연 렌더)은 판매 자리가 없어 진입이 0 이고 그 시험은 1 을 요구한다 → `BLOCK_REASON=needs_human`(상류 확인 요청 7). 진입을 억지로 그리지 않는다.
    - 앞 에픽 렌더 골든 `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`(`golden-private.test.ts` 의 `toMatchFileSnapshot`)은 한국어 개인 결과(다른 브라우저, 결제 구획 있음)를 통째로 견주는데 진입이 timing_block 안에 생기면 글자가 달라진다 → `BLOCK_REASON=needs_test_fix`. 같은 계열 골든 가운데 `fortune-calendar` 의 `result-r-x.closed.html`·`<로캘>.result.html`·`paid-slot.*.ko.html` 은 판매 자리가 없거나 `paid_slot` 안쪽만 견줘 영향이 없다고 읽었다(1절 A8).
  - V1·V2·V4 는 인수 시험이라 게이트 래퍼가 돌지 않는다. 위 둘이 걸리면 V1 은 시험 하나가 red 인 채로 끝난다.
  - 결제 구획 따라가기(판정 요약 7)의 우회가 시험 파일의 다른 모듈 대체와 맞물려 실제 `unlockReport` 를 못 불러오면 `needs_test_fix` 다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(형식 밖) 로 끝났다. task 의 V 줄이 `V1 [integration]:` 꼴이라 스크립트의 `V{n}:` 정규식이 못 읽어서다. 판정하지 않은 것이라 통과로 세지 않고 V1~V4 가 4절에 빠짐없이 있고 게이트 값이 다섯 값뿐임을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 해외 접속 ko 결과의 진입 문구가 `(1,000원)` 인데 그 결과의 결제 구획·구매 버튼 가격은 2,900원이다(돈 받는 상품 안내의 가격 표시) | 사람(표시·광고 판단)과 QA(TC-017 ko 문구 원문) | 진입 가격을 접속 나라별 판매가로 바꾸려면 TC-017 의 ko 기대 문구(`ENTRY_LABEL_EXPECTED`)를 나라별로 고치고 이 구현의 `luckDeepEntryLabel` 입력을 `withOfferProduct(...).priceLabel` 로 바꾼다. 지금 구현은 시험 원문대로 둔다 |
| TC-017 rB 국내 판매 다른 브라우저 렌더에 판매 자리가 없어 진입 0 (ADR-0027 2.3 대로) 인데 QA 가 고쳐 쓴 둘째 시험은 진입 1 을 요구한다 | 상류 확인 요청 7(INDEX N절) | 그 렌더를 진입 0 으로 정하든 판매 자리를 그리게 하든 상류가 정한 뒤 시험 또는 ADR 을 바꾼다. 워커는 `needs_human` 으로 멈춘다 |
| 앞 에픽 렌더 골든 `seo-geo-aeo/__golden__/private-result.ko.html` 이 진입 줄 하나만큼 달라져 red | QA(시험 소유) | 골든을 진입이 든 렌더로 다시 뽑는다(TASK-17·18 과 같은 시험 수정 경로). 워커는 `needs_test_fix` 로 끝낸다 |
| 결과 페이지 안 결제 구획의 `checkout_view` 가 페이지 열림 때 난다(`SaleCheckoutForm.tsx` 165행 `TrackOnMount`, `Paywall` 이 항상 렌더) | 사람(ADR-0027 N절 조건부 상류 확인 요청 셋째) | MET-e2-e3-54-23-01 이 서는지 상류가 답한다. 코드는 바꾸지 않는다 |

## 1. 가정·전제

- A1: 진입은 새 화면이나 모달이 아니라 결과 페이지 안 한 요소다. 컨테이너 대안은 (가) 별도 라우트 (나) 모달·바텀시트 (다) 진입 자리에 결제 폼 복제 (라) 같은 페이지의 기존 판매 자리로 가는 앵커 링크 넷이고 (라)를 고른다. (가)(나)(다)는 진입 자리에 결제 폼이나 새 결제 화면을 하나 더 만들어 동의 칸이 없어 눌러도 결제창이 열리지 않는다(Q-e2-e3-54-23-04 답, ADR-0027 2.4). 시안 헤더 모양(X 닫기)은 근거로 쓰지 않았다.
- A2: 앵커 주소는 새 셈이 아니라 `offerCheckoutHref` 를 luck-deep 으로 부른 값이다(`offer-href.ts` 25~30행: 결제 구획이면 `#paywall`, 성별 고르기면 `#gender-pick`, 둘 다 없으면 `localePath(locale, '/birth')`). `luckDeepCheckoutHref` 는 그 함수를 부를 뿐이라 `OfferArea` 에 넘기던 값과 글자 그대로 같다. `LuckDeepCheckoutHrefInput.input` 칸은 지금 값에 쓰이지 않지만 ADR 6절 꼴이라 남긴다. 입력 `locale` 은 `AppLocale`("ko"|"en")에서 `SupportedLocale`(= narrate `Locale`)로 넓힌다. 결과 페이지의 `locale` 이 그 타입이고 `ja` 같은 로캘도 지금 `offerCheckoutHref` 에 그대로 넘기고 있어서 주소가 달라지지 않게 하려는 것이다.
- A3: `luckDeepSaleSpotOf` 는 구매 버튼 → 결제 구획 → 성별 고르기 → null 순서로 본다(판정 요약 1). 갈래 자체(`showOffer`·`paywallShown`·`genderPickShown`·`omitPaidOffer`)는 한 줄도 바꾸지 않는다.
- A4: 진입 노출은 task 2절 식 그대로다. `view.kind === 'unchanged' && isPaidSaleOpen(saleCtx.locale, saleCtx.globalLaunch) && saleSpot !== null`. EU·영국·차단 접속이 거짓인 것은 `saleSpot` 이 null 이어서다(`offerUnavailable` 이라 `paywallShown`·`genderPickShown` 이 거짓이고 `offer.kind` 가 `unavailable` 이라 구매 버튼도 없다). 판매 확인 대기(`unconfirmed`)·산 결과(`pre_open`·`opened`)는 `view.kind` 로 거짓이다. 환불된 결과는 `getReportView` 가 `unchanged` 로 읽는다.
- A5: 진입 요소는 `ResultBody` 가 받는 새 선택 prop `luckDeepEntry?: JSX.Element | null` 로 들어간다. 페이지가 `model.luckDeepEntryShown && model.luckDeepEntryHref !== null` 일 때만 `<LuckDeepEntry href label />` 요소를 만들어 넘기고, `ResultBody` 도 `model.luckDeepEntryShown` 이 거짓이면 받은 요소를 버린다(`hidden`·CSS 숨김·빈 자리 없음). 요소가 페이지 트리의 prop 에 들어 있어야 시험 진입점이 렌더 없이 트리를 훑어 찾는다(`paid-entry-flow.ts` 의 `findPaywallProps` 가 `paidSlot` prop 을 훑는 것과 같은 방식).
- A6: `TimingBlock` 은 `entry: JSX.Element | null` 칸이 이미 있고 `space-y-2`(8px)라 코드를 바꾸지 않는다. `ReactionList` 는 `afterTiming?: ReactNode` 칸이 있지만 아직 읽지 않으므로 이 task 가 읽는다.
- A7: 새 프로세스·환경값·가격 상수를 더하지 않는다. 가격은 `products(locale)['luck-deep'].priceLabel` 에서 온다.
- A8: 정지 조건 판단(코드 확인). (가) TC-017 rB(P2, 성별 없음) 국내 판매 다른 브라우저: `genderPickView` 가 `hasLuckReport` 거짓·`hasGender` 거짓·`owner` 거짓이라 `none`, 접속 `KR`·판매 열림(`globalLaunch` 켬)이라 `resolveSaleOffer` 가 국내 가격 `sell`(`domesticOffer` 참, `isOffListPrice` 거짓), 나라가 알려져 `unknownAccessOffer` 거짓이라 `showOffer = reportUnopened && !(true && (false || false || true))` = 거짓. 결제 구획·성별 고르기·구매 버튼이 모두 없어 `saleSpot` null, 진입 0 이다. 같은 rB 를 결과를 만든 브라우저로 열면 `owner` 참이라 `pick` → `gender_select` 로 진입이 있다. (나) 앞 에픽 렌더 골든: `seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010)가 한국어 개인 결과를 `toMatchFileSnapshot` 으로 통째로 견준다. 그 골든 HTML 에 `id="paywall"`·`timing_block` 이 있고 `luck_deep_entry`·진입 문구는 없다. 나라 없음·스위치 끔이라 국내 `sell` 이고 결제 구획이 그려져 `saleSpot` 은 `checkout_section` 이므로 진입이 생겨 골든이 달라진다. `fortune-calendar` 의 `result-r-x.closed.html`(결제 구획·구매 버튼 없음)과 `en.result.html` 계열(판매 닫힘)은 `saleSpot` 이 null 이고 `paid-slot.*.ko.html` 은 `01.paid_slot` 안쪽만 견줘 영향이 없다.
- A9: 결과 페이지 안 결제 구획의 `checkout_view`(task 3절 확인 요청). `SaleCheckoutForm.tsx` 165행이 `trackedProduct`(luck-deep·match-deep)일 때 `<TrackOnMount event="checkout_view" .../>` 를 그리고 `TrackOnMount` 는 `useEffect` 한 번 마운트 때 보낸다(`TrackOnMount.tsx` 19행). `Paywall.tsx` 154행이 `CheckoutForm` 을 접힘 없이 항상 그린다. 곧 `paywallShown` 인 결과 페이지는 열리는 순간 `checkout_view` 가 난다. 앵커로 구획을 여는 일과 무관하다. PR 본문에 옮기고 코드는 바꾸지 않는다.
- A10: 인수 시험 경로는 QA 소유라 고치지 않는다. `result-expectation-gap/page-order.test.ts` 가 `assembleResultBody` 를 `luckDeepEntryShown` 만 넘겨 부르지만 런타임에는 `luckDeepEntryHref` 가 `undefined` 로 실릴 뿐이라 통과한다(타입 검사 범위 밖).

## 2. 영향 파일

각 경로는 이 worktree 에서 Read 또는 Glob 으로 실재를 확인했다. 신규 파일의 디렉터리도 실재한다. 화면 파일(.tsx)은 변경 종류 칸에 `(화면)` 을 붙였다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/result-layout/luck-deep-checkout-href.ts` | 수정 | TASK-19 스텁 몸체 채움. `luckDeepCheckoutHref`(= `offerCheckoutHref` 를 luck-deep 으로 부른 값)·`luckDeepCheckoutAnchorOf`·`luckDeepSaleSpotOf`. 입력 `locale` 을 `SupportedLocale` 로 넓히고 `luckDeepSaleSpotOf` 입력 `showOffer` 설명을 "구매 버튼을 실제로 그리는가"로 고친다 | read |
| `apps/web/components/result-layout/__tests__/luck-deep-checkout-href.test.ts` | 신규 | 세 함수의 판정 시험(unit). 주소가 `offerCheckoutHref` 와 같음·앵커 이름·판매 자리 우선순위 | read |
| `apps/web/components/result-layout/timing-messages.ts` | 수정 | 스텁(빈 문구)을 사전에서 읽게 하고 `luckDeepEntryLabel` 이 `{price}` 를 채운다(괄호 덧말 제거, 가격 없으면 빈 괄호째 뺌) | read |
| `apps/web/i18n/result-timing.json` | 신규 | `ko`·`en` `entryLabel`. `result-layout.json`(`components/result-layout/messages.ts` 가 읽는 단일 JSON)과 같은 꼴 | read |
| `apps/web/components/result-layout/__tests__/timing-messages.test.ts` | 신규 | `luckDeepEntryLabel` 의 null 빈값·괄호 덧말·화살표 없음·사전 밖 로캘(unit) | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | 필수 칸 `luckDeepEntryShown`·`luckDeepEntryHref`(모델과 입력), 「선택 칸으로 둔다」 주석 삭제, `luckDeepEntryShownFor(view, saleCtx, saleSpot)` 새 꼴, 안 쓰는 `AppLocale` import 삭제 | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 필수 칸을 시험 문맥대로 명시, `luckDeepEntryShownFor` 판정표와 모델 칸 싣기 시험 추가(unit). 통째 모델 비교 단언은 없어 고칠 곳 없음(확인함) | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | `modelWith` 의 `ResultBodyModel` 리터럴에 필수 칸 둘(`false`·`null`)을 더한다. 타입 검사만 닿는 수정 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 (화면) | `saleSpot`·`checkoutHref` 를 한 번 구해 `OfferArea` 와 진입에 같이 넘기고 `luckDeepEntryShown`·`luckDeepEntryHref` 를 `assembleResultBody` 에 넘긴다. `offerCheckoutHref` import 삭제. 진입 요소를 만들어 `ResultBody` 에 넘긴다 | read |
| `apps/web/components/result-layout/LuckDeepEntry.tsx` | 수정 (화면) | 스텁(null)을 `LuckDeepEntryProps { href; label }` 의 `a` 하나로 바꾼다. entry-link 토큰, Key `ux.e2_e3_54_23.01.luck_deep_entry` | read |
| `apps/web/components/result-layout/__tests__/LuckDeepEntry.test.tsx` | 신규 | 요소 모양(a·href·문구·폼 없음·클래스)과 `ResultBody` 안 자리(창작자 마지막 자식·다른 브라우저 timing_text 다음·거짓이면 0개)(widget) | read |
| `apps/web/components/reactions/ReactionList.tsx` | 수정 (화면) | 항목 상자를 걷어 시기 항목과 `afterTiming` 이 `reaction_list` 직계 자식이 되게 한다(판정 요약 6) | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 (화면) | 선택 prop `luckDeepEntry` 를 받아 `model.luckDeepEntryShown` 일 때만 `ReactionList` 의 `afterTiming` 과 `TimingBlock` 의 `entry` 로 넘긴다 | read |
| `apps/web/test-support/luck-deep-entry-flow.ts` | 수정 | `followLuckDeepEntryForTest` 몸체와 입력·반환 정리(옛 칸 `entry?`·`opened?`·`product?`·`subjectId?`·`CheckoutScreenObservation` 삭제) | read |
| `apps/web/test-support/locale-flows.ts` | 수정 | `runUnlockReportForTest` 입력에 선택 `unlockReport?` 를 더해 있으면 그것을 부른다(기본은 `@/app/actions` 의 값) | read |
| `apps/web/test-support/paid-entry-flow.ts` | 수정 | `submitPaidCheckoutEntryForTest` 입력에 선택 `unlockReport?` 를 더해 `runUnlockReportForTest` 로 넘긴다. 기존 호출(`page-paid-slot.test.ts`·`paid-entry-flow.test.ts`)은 그대로 | read |
| `apps/web/components/result-layout/luck-deep-checkout-target.ts` | 삭제 | 옛 목적지 스텁. 쓰는 곳은 `LuckDeepEntry.tsx`(batch 3 에서 import 가 사라짐)뿐이고 인수 시험은 TASK-20 이 고쳐 쓴 뒤다 | read |

**손대지 말 것**:
- `apps/web/components/global-launch/offer-href.ts`·`OfferArea.tsx`·`__tests__/offer-area.test.tsx`·`sale-screens.tsx`(판매 자리 갈래·`offerCheckoutHref` 값·기대값. 궁합 페이지 `match/[id]/page.tsx` 도 `offerCheckoutHref` 를 쓴다). `Paywall.tsx`·`GenderPick.tsx`·`SaleCheckoutForm.tsx`·`TimingBlock.tsx`(코드 변경 없음, 읽기만).
- `page.tsx` 의 `showOffer`·`paywallShown`·`genderPickShown`·`omitPaidOffer`·`paidSlot` 갈래와 `Paywall`·`GenderPick` 렌더 조건.
- 인수 시험 경로 전부와 골든 파일(`test/acceptance/**`·`integration_test/acceptance/**`)·`docs/` 문서.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앵커 주소·판매 자리 셈 함수와 진입 문구를 채운다 (화면 변화 없음) | `luck-deep-checkout-href.ts`, `__tests__/luck-deep-checkout-href.test.ts`, `timing-messages.ts`, `i18n/result-timing.json`, `__tests__/timing-messages.test.ts` | 판정(판정 순서·null 빈값)이라 새 시험 둘을 같은 batch 에 둔다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23 --only apps/web/components/result-layout/__tests__/luck-deep-checkout-href.test.ts` 와 `--only .../timing-messages.test.ts` |
| 2 | 필수 칸과 진입 노출 판정을 잇고 판매 자리가 같은 앵커 주소를 쓰게 한다 (화면 변화 없음) | `assemble.ts`, `__tests__/assemble.test.ts`, `__tests__/ResultBody.test.tsx`, `page.tsx` | 판정 순서 변경이라 `assemble.test.ts` 에 새 시험을 둔다. `--only apps/web/server/result-view/__tests__/assemble.test.ts` 와 `--only apps/web/components/result-layout/__tests__/ResultBody.test.tsx`, 이어서 기존 `--only apps/web/components/global-launch/__tests__/offer-area.test.tsx`·`offer-area-pages.test.tsx`·`en-paywall-pages.test.tsx` 가 기대값 그대로 green. 끝에서 전체 게이트(`typecheck` 가 필수 칸 변경을 잡는다) |
| 3 | 화면: 글자 링크 진입을 시기 특징 바로 다음에 그린다 | `LuckDeepEntry.tsx`, `ReactionList.tsx`, `ResultBody.tsx`, `page.tsx`, `__tests__/LuckDeepEntry.test.tsx` | 화면 동작 판정(조건부 렌더·자리)이라 `LuckDeepEntry.test.tsx` 를 같은 batch 에 둔다. `--only apps/web/components/result-layout/__tests__/LuckDeepEntry.test.tsx`·`ResultBody.test.tsx`, 전체 게이트, 끝에서 개발 서버로 `ui-quality.md` 5절 확인 |
| 4 | 시험 진입점을 채우고 옛 목적지 스텁을 지운다 | `luck-deep-entry-flow.ts`, `locale-flows.ts`, `paid-entry-flow.ts`, `luck-deep-checkout-target.ts`(삭제) | 인수 시험 V1·V2·V4 는 래퍼가 돌지 않아 따로 돈다: `corepack pnpm test integration_test/acceptance/e2-e3-54-23`(V1·V2), `corepack pnpm test test/acceptance integration_test/acceptance`(V4). 기존 `apps/web/test-support/__tests__/paid-entry-flow.test.ts` 가 선택 인자 추가 뒤에도 green. 전체 게이트 |

batch 1·2 는 화면에 보이는 것이 없다. 위젯 신설(`LuckDeepEntry`)과 그 자리 배치는 batch 3 한 곳에 묶었다(`skills/commit/SKILL.md` 「UI 커밋 단위」). batch 3 의 파일 수는 5개, 각 batch 변경 줄은 200줄 안으로 본다.

batch 3 의 구현 메모(워커가 옮길 값):
- `LuckDeepEntry`: `<a href={href} data-ux-key={timingUxKey("01", "luck_deep_entry")} className="inline-flex min-h-11 items-center self-start text-sm font-bold break-keep text-[var(--color-gold)] underline underline-offset-4">{label}</a>`. 서버 컴포넌트, `"use client"`·`onClick`·`form`·`input`·`button` 없음. 글자 크기 클래스는 `text-sm`(14px, DESIGN.md small)이고 `text-base`(16px)가 아니다. 이 줄을 PR 본문에 옮긴다. 채움·테두리 클래스(`bg-`·`border`)와 화살표·가운데점 글자를 두지 않는다.
- `ReactionList`: `<section className="mt-10 flex flex-col gap-3" ...>`, 제목 `h2` 에 `mb-1`, 항목·시기 항목·`{props.afterTiming}` 을 상자 없이 직계 자식으로 둔다. 시기 항목과 진입 사이 12px(gap-3), 반응 버튼과 8px 넘게 떨어진다.
- `ResultBody`: `const entry = model.luckDeepEntryShown ? luckDeepEntry : null`. `TimingBlock entry={entry}`, `ReactionList afterTiming={entry}`.
- `page.tsx`: `luckDeepEntry={model.luckDeepEntryShown && model.luckDeepEntryHref !== null ? <LuckDeepEntry href={model.luckDeepEntryHref} label={luckDeepEntryLabel(locale, products(locale)["luck-deep"].priceLabel)} /> : null}`.

batch 4 의 `followLuckDeepEntryForTest` 설계:
1. `await import("@/components/global-launch/__tests__/sale-screens")` 의 `resultPageElement({ locale, country: input.country ?? null, salesOpen: input.salesOpen, id: resultId })`(ADR-0012 시험 진입점)로 렌더 트리를 얻는다. 입력 `locale` 이 `ko`·`en` 이 아니면 던진다(그 진입점의 `SaleScreenInput.locale` 이 `AppLocale`).
2. 트리를 훑어(함수 컴포넌트를 부르지 않고 자식과 요소를 담은 prop 만 따라간다) `LuckDeepEntry`·`OfferArea`·`Paywall`·`GenderPick` 요소를 모은다. 페이지가 고른 `luckDeepSaleSpotOf` 값을 읽지 않고 그려진 요소로 다시 낸다: 판매 제안이 `sell` 인 `OfferArea` → `offer_buy_button`, 아니면 `sale.kind !== 'unavailable'` 인 `Paywall` → `checkout_section`, 아니면 `GenderPick` → `gender_select`, 없으면 null.
3. 관측 칸 아홉: `entryCount`(`LuckDeepEntry` 요소 수), `entryHref`(그 `href` prop), `saleSpot`, `saleSpotHref`(`saleSpot` 이 null 이 아니면 `luckDeepCheckoutHref({ locale, resultId, input: stored.input, paywallRendered: Paywall 이 있음, genderPickRendered: GenderPick 이 있음 })`, `stored` 는 `getReading(resultId)`), `buyButtonHref`(`sell` `OfferArea` 의 `checkoutHref` prop, 없으면 null), `entryHasForm`(`LuckDeepEntry(props)` 를 직접 불러 얻은 요소 트리에 `form`·`input`·`button` 타입이 있는가), `anchor`(`entryHref` 가 `#paywall`·`#gender-pick`·`localePath(locale, '/birth')` 이면 각각 `checkout_section`·`gender_select`·`birth_input`, 그 밖은 null), `targetFound`(`#` 주소면 `#paywall` ↔ `Paywall`, `#gender-pick` ↔ `GenderPick` 이 트리에 있는가, 아니면 null), `checkout`(`anchor` 가 `checkout_section` 이면 `submitPaidCheckoutEntryForTest({ locale, resultId, unlockReport })`, 아니면 null).
4. `unlockReport` 는 `(await vi.importActual<typeof import("@/app/actions")>("@/app/actions")).unlockReport` 다(판정 요약 7). 인수 시험이 `@/app/actions` 를 대체하지 않아도(`page-paid-slot.test.ts`) 같은 값이다.

## 4. 검증 매핑

게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/e2-e3-54-23` 는 CIC-0001 계열(인수 시험 경로 제외)만 돈다. 인수 시험 V1·V2·V4 는 아래 명령으로 따로 돌려 결과를 6절에 옮긴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | integration | `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 의 `task6-luck-deep-entry.test.ts` TC-017 첫 시험. 국내(`KR`)·국내 밖(`FOREIGN_SALE_COUNTRY` = `US`) 갈래×`ko`·`en`×rA·rB×두 문맥에서 관측 칸 아홉(`entryCount` 1, `entryHref === saleSpotHref`, `entryHasForm` false, `anchor`, `targetFound`, `checkout`), 국내는 `saleSpot` 이 `checkout_section`·`gender_select`·`buyButtonHref` null·`BUY_BUTTON` 0, 국내 밖은 `offer_buy_button` 이고 진입 `href` 와 `BUY_BUTTON` `href` 가 같음, `krCheckoutSectionCount > 0`. 둘째 TC-017 시험(rB 국내 판매 다른 브라우저)은 판정 요약 정지 조건대로 `needs_human` 이 예상된다 | V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-017(국내 판매 `KR`·국내 밖 판매 `FOREIGN_SALE_COUNTRY` 갈래와 두 문맥·`ko`·`en` 마다 진입 정확히 1이 시기 특징 다음 요소, 창작자 문맥은 `reaction_list` 마지막 자식, 문구 ko·en, 화살표·가운데점 없음, `a` 의 `href` 가 `saleSpotHref` 와 같고 국내 밖은 `BUY_BUTTON` `href` 와도 같음, 국내는 `BUY_BUTTON` 0개, 결제 폼 없음, 결제 구획을 따라가면 그 결과의 luck-deep)의 테스트가 모두 통과한다. |
| V1 | 3 | widget | `LuckDeepEntry.test.tsx`: `LuckDeepEntry` 가 `a` 하나·`href`·문구 그대로·`form`/`input`/`button` 0·클래스에 `text-sm font-bold underline underline-offset-4 min-h-11 text-[var(--color-gold)]`·`text-base`/`bg-`/`border` 없음. `ResultBody` 를 창작자 모델(진입 요소 넘김)과 다른 브라우저 모델로 렌더해 진입이 `reaction_list` 마지막 자식, `timing_block` 안 `timing_text` 다음임을 단언 | V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-017(국내 판매 `KR`·국내 밖 판매 `FOREIGN_SALE_COUNTRY` 갈래와 두 문맥·`ko`·`en` 마다 진입 정확히 1이 시기 특징 다음 요소, 창작자 문맥은 `reaction_list` 마지막 자식, 문구 ko·en, 화살표·가운데점 없음, `a` 의 `href` 가 `saleSpotHref` 와 같고 국내 밖은 `BUY_BUTTON` `href` 와도 같음, 국내는 `BUY_BUTTON` 0개, 결제 폼 없음, 결제 구획을 따라가면 그 결과의 luck-deep)의 테스트가 모두 통과한다. |
| V2 | 2 | unit | `assemble.test.ts`: `luckDeepEntryShownFor` 판정표 — `unchanged`+판매 열림+`saleSpot` 있음 → true, `saleSpot` null → false, `unconfirmed`·`pre_open`·`opened` → false, `en`+`globalLaunch` 끔 → false, 환불된 결과(`unchanged`) → true. 모델이 필수 칸 둘을 그대로 싣는다 | V2 [integration]: 같은 실행에서 TC-e2-e3-54-23-019((가)·(나)·(다) 두 갈래, `DE`·`GB` 접속, 판매 꺼진 `en` 에 진입 0개·진입 문구 0번, 구매 없음·match-deep 만 산 결과·환불된 결과의 두 갈래에 진입 1개, `saleSpot` 이 null 이면 진입 0)의 테스트가 모두 통과한다. |
| V2 | 1 | unit | `luck-deep-checkout-href.test.ts`: `luckDeepSaleSpotOf` 가 구매 버튼 → 결제 구획 → 성별 고르기 → null, 구매 버튼과 결제 구획이 함께 그려지는 해외 P1 은 `offer_buy_button` | V2 [integration]: 같은 실행에서 TC-e2-e3-54-23-019((가)·(나)·(다) 두 갈래, `DE`·`GB` 접속, 판매 꺼진 `en` 에 진입 0개·진입 문구 0번, 구매 없음·match-deep 만 산 결과·환불된 결과의 두 갈래에 진입 1개, `saleSpot` 이 null 이면 진입 0)의 테스트가 모두 통과한다. |
| V2 | 4 | integration | 같은 파일의 TC-019: 구매 상태 여섯×판매 갈래 둘, (라) `DE`·(마) `GB`·(바) 판매 꺼진 `en` 의 두 문맥에서 진입 수·진입 문구 0번·`02.timing_item` 이 마지막 자식, `entryCount` 가 `saleSpot` null 이면 0 | V2 [integration]: 같은 실행에서 TC-e2-e3-54-23-019((가)·(나)·(다) 두 갈래, `DE`·`GB` 접속, 판매 꺼진 `en` 에 진입 0개·진입 문구 0번, 구매 없음·match-deep 만 산 결과·환불된 결과의 두 갈래에 진입 1개, `saleSpot` 이 null 이면 진입 0)의 테스트가 모두 통과한다. |
| V3 | 4 | static | 게이트 래퍼(`gate_verify.sh --base origin/epic/e2-e3-54-23`)가 CIC-0001 다섯 명령을 순서대로 돈다. 따로: `rg -n "luckDeepEntryShown\?:\|luckDeepEntryHref\?:" apps/web/server/result-view/assemble.ts` 0줄, `rg -n "luckDeepCheckoutTarget" apps/web` 0줄, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 `git diff --name-only origin/epic/e2-e3-54-23...HEAD -- apps/web` 파일에 걸린 `arrow_suffix`·`raw_color` 0, `LuckDeepEntry.tsx` 글자 크기 클래스 `text-sm` 를 PR 본문에 옮김 | V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. `rg -n "luckDeepEntryShown\?:\|luckDeepEntryHref\?:" apps/web/server/result-view/assemble.ts` 와 `rg -n "luckDeepCheckoutTarget" apps/web` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 출력에서 이 PR 이 더하거나 고친 파일(`git diff --name-only origin/epic/e2-e3-54-23...HEAD -- apps/web` 목록)에 걸린 위반(특히 `arrow_suffix`·`raw_color`)이 0이다. `LuckDeepEntry.tsx` 의 글자 크기 클래스가 DESIGN.md small(14px) 단계이고 16px 단계가 아니다(PR 본문에 그 줄을 옮긴다). |
| V4 | 4 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 를 base(epic root)와 이 가지에서 돌려 base 에서 통과하던 시험이 하나도 새로 실패하지 않음을 견준다. 결과를 만든 브라우저·다른 브라우저 렌더 골든(`paid-slot-golden`·`page-order`·`fortune-calendar` 골든·`seo-geo-aeo/golden-private`)과 open-to-unlock·global-launch 결제 화면 시험. `golden-private.test.ts`(private-result.ko.html)는 진입 줄 때문에 red 가 예상되어 `needs_test_fix` | V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(open-to-unlock·global-launch 결제 화면 시험, TC-e2-e3-54-23-001~016·020·021·024·027·030~035 포함). `apps/web/components/global-launch/__tests__/offer-area.test.tsx` 의 기대값 줄이 바뀌지 않았다(`git diff origin/epic/e2-e3-54-23...HEAD -- apps/web/components/global-launch/__tests__/offer-area.test.tsx` 가 빈 출력이다). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다. |
| V4 | 2 | widget | `offer-area.test.tsx`·`offer-area-pages.test.tsx`·`en-paywall-pages.test.tsx` 를 기대값을 건드리지 않고 돌린다(`OfferArea` 의 `checkoutHref` 가 `offerCheckoutHref` 와 같은 문자열, 국내 판매는 결제 구획만·구매 버튼 0, 해외 구매 버튼 `href` 가 `#paywall`). `git diff origin/epic/e2-e3-54-23...HEAD -- apps/web/components/global-launch/__tests__/offer-area.test.tsx` 빈 출력 | V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(open-to-unlock·global-launch 결제 화면 시험, TC-e2-e3-54-23-001~016·020·021·024·027·030~035 포함). `apps/web/components/global-launch/__tests__/offer-area.test.tsx` 의 기대값 줄이 바뀌지 않았다(`git diff origin/epic/e2-e3-54-23...HEAD -- apps/web/components/global-launch/__tests__/offer-area.test.tsx` 가 빈 출력이다). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다. |

V4 의 `golden` 은 게이트 칸 다섯 값이 아니라 V 문구의 표기다. 앞 에픽 렌더 골든은 `test/acceptance/**` 의 파일 스냅샷이라 `integration` 행이 받는다. 화면 동작 V(진입 자리·노출 거짓이면 요소 없음)는 `widget`(batch 3)과 `unit`(batch 1·2)이 받고 사람 눈 칸에만 두지 않았다.

## 5. 리스크·트레이드오프

- 리스크: 공용 심볼 fan-in. graphify skip 사유: 이 worktree 에서 graphify MCP 가 막혀 쓰지 않았다(지시). 대신 단일 파일 Grep 으로 호출처를 셌다.
  - `assembleResultBody`: 호출 파일 3곳(`page.tsx`, `assemble.test.ts`, QA 소유 `integration_test/acceptance/result-expectation-gap/page-order.test.ts`). 필수 칸 두 개를 더하므로 앞 둘은 이 task 에서 고치고 셋째는 건드리지 못한다. 셋째는 `luckDeepEntryShown` 만 넘기고 `luckDeepEntryHref` 가 없어도 런타임 통과(A10). 대조: `luckDeepEntryShownFor` 는 지금 호출처가 0건이라(스텁) 새 시그니처로 바꿔도 깨질 곳이 없다.
  - `ResultBodyModel`: `ResultBody.tsx`·`ResultBody.test.tsx`·`assemble.test.ts` 3곳. 필수 칸 추가에 `ResultBody.test.tsx` 의 `modelWith` 를 batch 2 에서 함께 고친다(typecheck 가 apps/web 시험도 본다).
  - `offerCheckoutHref`: 6파일(`offer-href.ts`, `offer-area.test.tsx`, 결과·궁합 페이지, 스텁 둘의 주석). 이 task 는 그 함수를 바꾸지 않고 결과 페이지 한 곳만 `luckDeepCheckoutHref` 로 돌린다. 값은 같은 함수가 낸다.
  - 호출처 5개 이하라 batch 분할·호환 전략은 필요 없다.
- 대응: 앵커 주소 동치를 `luck-deep-checkout-href.test.ts` 가 세 페이지 상태×로캘(`ko`·`en`·`ja`)에서 `offerCheckoutHref` 와 글자 그대로 견준다.
- 리스크: `ReactionList` 평탄화로 `reaction_list` 안 DOM 이 바뀐다. 대응: 안쪽 구조를 단언하는 기존 시험이 없음을 `page-content`·`page-chunks`·`page-creator-only`(수만 셈)·`page-order`(result_body 직계 자식만)에서 확인했다. 항목 사이 12px·제목 아래 16px 는 클래스로 같은 값을 유지한다.
- 리스크: 해외 접속 ko 진입 가격 불일치(판정 요약 4, 미결 사안 1). 대응: 코드는 시험 원문대로 두고 미결 사안으로 올렸다. `luckDeepEntryLabel` 호출 한 줄이 바뀔 자리다.
- 리스크: 진입이 결제 구획을 위쪽 같은 페이지 앵커로 가리켜 국내 판매 결과의 진입이 한 화면 위로 옮겨 간다(ADR-0027 3절 Negative). 해외 접속의 성별 없는 다른 브라우저 결과는 구매 버튼이 `localePath(locale, '/birth')`(다른 페이지)로 가므로 진입도 다른 페이지로 간다(`targetFound` null). 두 경우 모두 유료 안내 자리 구매 버튼과 같은 주소다.
- 리스크: 정지 조건 둘(판정 요약 남은 위험)이 걸리면 PR 이 draft 로 남는다. 대응: 구현·단위 시험은 진입 없는 렌더를 포함해 끝내고 인수 시험 결과를 6절에 그대로 옮긴다. 진입을 판매 자리가 없는 렌더에 억지로 그리지 않고 골든을 고치지 않는다.
- 리스크: 두 도우미(`locale-flows.ts`·`paid-entry-flow.ts`)에 선택 인자를 더한다. 대응: 기본 동작이 그대로라 `paid-entry-flow.test.ts`·`page-paid-slot.test.ts` 를 batch 4 에서 돌려 green 을 확인한다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 batch 1 충족 · unit apps/web/components/result-layout/__tests__/luck-deep-checkout-href.test.ts (구매 버튼 우선 순서·결제 구획·성별 고르기·null, 주소 동치, 래퍼 `GATE_PARTIAL_RESULT=green`). V1 의 문구 줄은 timing-messages.test.ts unit 으로 green. V1·V2 인수 시험 본 단계는 batch 4 몫 | skip: 이 worktree 에서 graphify MCP 사용 금지(지시). 시그니처 변화는 `LuckDeepCheckoutHrefInput.locale` 을 `AppLocale` 에서 `SupportedLocale` 로 넓힌 것뿐이고 두 스텁 함수는 호출처가 아직 없다(5절 caller 수 근거) | luckDeepSaleSpotOf 의 `showOffer`·`paywallRendered` 검사 순서를 뒤집어 돌림 → "구매 버튼과 결제 구획이 한 페이지에 함께 그려지면 구매 버튼이다" 1건 red(`expected 'checkout_section' to be 'offer_buy_button'`) 확인 후 원복해 green | - 테스트: apps/web/components/result-layout/__tests__/luck-deep-checkout-href.test.ts ← V2 — 케이스 11개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 2·화면 동작 4<br>- 테스트: apps/web/components/result-layout/__tests__/timing-messages.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 2<br>- 테스트 이름: 제목 16개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 16개 = 케이스 16개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 batch 2 충족 · unit apps/web/server/result-view/__tests__/assemble.test.ts (`luckDeepEntryShownFor` 판정표: 열림+판매 자리 있음 참·판매 자리 null 거짓·확인 대기/열기 전/연 뒤 거짓·en 스위치 끔 거짓/켬 참, 모델이 두 칸을 그대로 실음. 환불된 결과는 `unchanged` 와 같은 입력이라 별도 케이스 없음). V4 batch 2 충족 · widget offer-area.test.tsx·offer-area-pages.test.tsx·en-paywall-pages.test.tsx·ResultBody.test.tsx 기대값 그대로 green, `git diff origin/epic/e2-e3-54-23...HEAD -- offer-area.test.tsx` 빈 출력. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5` (typecheck 가 필수 칸 변경 통과) | 호출처를 단일 파일 Grep 으로 셌다. `luckDeepEntryShownFor`·`luckDeepEntryShown`·`luckDeepEntryHref` 는 apps/web 에서 assemble.ts 밖 호출 0건(대조: 페이지가 이 batch 에서 처음 부름). `assembleResultBody` 호출 3곳(page.tsx·assemble.test.ts 는 이번에 고침, QA 소유 page-order.test.ts 는 런타임에 href undefined 로 통과, A10). `ResultBodyModel` 리터럴 2곳(ResultBody.test.tsx·assemble.test.ts)은 필수 칸을 더함. graphify skip: 이 worktree 에서 graphify MCP 사용 금지(지시) | `luckDeepEntryShownFor` 에서 `view.kind === "unchanged"` 검사를 지워 돌림 → "확인 대기·열기 전·연 뒤 구매 결과에서는 판매 자리가 있어도 진입을 보이지 않는다" 1건 red(`expected [ true, true, true ] to deeply equal [ false, false, false ]`) 확인 후 원복해 green | - 테스트: apps/web/server/result-view/__tests__/assemble.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 1·화면 동작 0 (모델 싣기 1건은 판정 순서 칸에 넣었고 V2 가 "모델이 두 칸을 그대로 싣는다"를 명시해 둔 것이다)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 batch 3 충족 · widget apps/web/components/result-layout/__tests__/LuckDeepEntry.test.tsx (진입이 `a` 하나·넘긴 `href`·문구 그대로·폼 요소 0, 창작자 모델에서 `reaction_list` 마지막 자식이고 `02.timing_item` 바로 다음, 다른 브라우저 모델에서 `timing_block` 안 `timing_text` 바로 다음, `luckDeepEntryShown` 거짓이면 요소를 넘겨도 두 문맥 0개). 래퍼 `--only LuckDeepEntry.test.tsx`·`--only ResultBody.test.tsx` 모두 `GATE_PARTIAL_RESULT=green`. 전체 게이트 1회차 red 1건(`offer-area-pages.test.tsx` 의 `SyntaxError: Unexpected end of JSON input`, AGENTS.md 의 파일 저장소 간헐 실패 모양) → 그 파일 단독 `GATE_PARTIAL_RESULT=green` → 전체 재실행 `GATE_VERIFY_RESULT=green checks=5 sha=7a72c05a`. V3 의 글자 크기 줄: `LuckDeepEntry.tsx` 클래스 `text-sm`(14px small, `text-base` 아님) 시험이 단언. ui_lint(`python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web`, 종료 1): 이 batch 가 고친 네 파일(`LuckDeepEntry.tsx`·`ReactionList.tsx`·`ResultBody.tsx`·`page.tsx`)에 걸린 `arrow_suffix`·`raw_color` 0. 걸린 줄은 `page.tsx:439 caps_label`(기존 `CROSSFATE` 로고 글자, 이번 diff 줄 43·46·453~460 밖) 하나뿐이고 나머지는 opengraph-image·globals.css·CheckoutForm·blocked.ts 의 기존 줄. 화면 확인(`web_shot.py --out .shots/TASK-21`, 합성 결과 `apps/web/.data/store.json` 두 건, 지어낸 생년월일): `/result/shotr21a`(성별 있음, 다른 브라우저, 결제 구획 있음 → `#paywall` 갈래) 375·1280·다크 모두 HTTP 200·`scrollWidth` 375/375·1280/1280·`scrollY` 0·콘솔 0, 캡처에서 진입 「10년 단위 인생 흐름 상세 보기 (1,000원)」 이 시기 문단 바로 아래 gold 밑줄 작은 글자로 한 줄, 채움·테두리·화살표 없음. `/result/shotr21b`(성별 없음, 다른 브라우저) 같은 수치 통과, 판매 자리가 없어 진입도 없음(A8 대로). 미확인: 성별 고르기 진입(`#gender-pick`)은 결과를 만든 브라우저 쿠키가 있어야 그려져 래퍼로 못 찍음, 키보드 Tab 포커스 고리·동작 줄이기는 래퍼가 재지 않음. 이 가지 화면은 아직 옛 밤하늘 테마라 DESIGN.md 파스텔 값의 대비는 이 캡처로 재지 못함 | skip: 이 worktree 에서 graphify MCP 사용 금지(지시). 공용 심볼 변화는 `LuckDeepEntryProps` 를 `{ locale; resultId; label; render? }` 에서 `{ href; label }` 로 바꾼 것과 `ResultBodyProps` 에 선택 칸 `luckDeepEntry?` 를 더한 것. `LuckDeepEntry` 호출처는 이번에 처음 생긴 `page.tsx` 한 곳과 새 시험뿐(스텁이던 batch 2 까지 apps/web 호출 0건, 단일 파일 Grep 으로 page.tsx·ResultBody.tsx 확인). `ResultBody` 호출처 page.tsx·ResultBody.test.tsx·LuckDeepEntry.test.tsx 는 선택 칸이라 그대로 통과(typecheck green). batch 4 가 지울 `luck-deep-checkout-target.ts` 를 `LuckDeepEntry.tsx` 가 더는 import 하지 않음 | (1) `ResultBody` 의 `model.luckDeepEntryShown ? luckDeepEntry : null` 을 `luckDeepEntry` 로 바꿔 돌림 → 「진입을 보이지 않는 모델이면 진입 요소를 넘겨도 두 문맥 모두 진입이 0개다」 1건 red(`expected [ 1, 1 ] to deeply equal [ +0, +0 ]`). (2) `ReactionList` 의 `{props.afterTiming}` 을 시기 항목 앞으로 옮겨 돌림 → 「결과를 만든 브라우저에서 ... 마지막 자식이고 시기 항목 바로 다음이다」 1건 red(`expected 'ux.e2_e3_54_23.02.timing_item' to be 'ux.e2_e3_54_23.01.luck_deep_entry'`). 둘 다 원복 뒤 green | - 테스트: apps/web/components/result-layout/__tests__/LuckDeepEntry.test.tsx ← V1·V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4 (나머지 1건은 V3 가 명시한 측정 속성인 글자 크기 단계라 다섯 종류 밖이고 test-conventions 「두 검증 수단」 경계 절로 남김)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V 대응. 계획 4절이 적은 `bg-`·`border` 부재 단언은 V 문구가 명시한 속성이 아니라 디자인 값을 되읽는 단언이라 넣지 않았다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 부분 충족 · integration `corepack pnpm test integration_test/acceptance/e2-e3-54-23`(71건 중 70 통과·1 실패): TC-017 첫 시험 통과(진입 1·`entryHref === saleSpotHref`·`entryHasForm` false·국내 `checkout_section`·국내 밖 `offer_buy_button` 과 구매 버튼 `href` 일치·결제 구획 따라가기가 luck-deep), TC-017 둘째 시험(rB 국내 판매 다른 브라우저)만 실패 = 정지 조건 (가) 그대로(`saleSpot` null 이라 진입 0, 진입 억지로 안 그림, `needs_human`). V2 충족 · 같은 실행의 TC-019 통과. V3 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5`, Grep `luckDeepEntryShown?:`·`luckDeepEntryHref?:` 를 assemble.ts 에서 0건, `luckDeepCheckoutTarget` 을 apps/web 에서 0건(옛 파일 `git rm`). V4 미충족(정지 조건) · integration `corepack pnpm test test/acceptance integration_test/acceptance` 921건 중 910 통과·11 실패. 이 batch 탓으로 읽은 것: TC-seo-geo-aeo-010(골든 `private-result.ko.html`, (나) `needs_test_fix`)과 TC-global-launch-023 무료 결과 구획 첫 시험(US 에만 진입이 생겨 DE·GB·JE·US 구획 종류 2개). 나머지 8건(TASK-7 이벤트 TC-018·022·023·025·026·028·029, TC-epic-20261102-040 처리방침 글)은 이 batch 와 무관해 보이나 base 비교 필요. 전체 게이트 1회차 red 2건(typecheck 의 `Record<string, unknown>` 단언 TS2352·`JSXElementConstructor` 제약 TS2344, 그 때문에 build red, 그리고 `sale-checkout-form.test.tsx` 의 `scrollIntoView` 호출 0회 간헐 실패) → 헬퍼 `propsOf<P>` 로 고친 뒤 재실행 `GATE_VERIFY_RESULT=green checks=5 sha=f6bef824` | skip: 이 worktree 에서 graphify MCP 사용 금지(지시). 공용 심볼 변화는 `followLuckDeepEntryForTest` 입력에서 옛 칸 `entry?` 삭제와 반환에서 옛 칸 `opened?`·`product?`·`subjectId?` 삭제, `CheckoutScreenObservation` 삭제, `runUnlockReportForTest`·`submitPaidCheckoutEntryForTest` 입력에 선택 칸 `unlockReport?` 추가. apps/web·integration_test 에서 삭제한 이름의 호출처 0건(단일 디렉터리 Grep). `followLuckDeepEntryForTest` 호출처는 `render-in-context.ts` 한 곳, 선택 인자 추가라 `paid-entry-flow.test.ts`·`page-paid-slot.test.ts` 는 그대로 green | `followLuckDeepEntryForTest` 의 `anchorOf` 에서 `#paywall` 판별을 `#paywall-x` 로 바꿔 돌림 → TC-017 첫 시험 red(`국내 판매 갈래에서 진입이 결제 구획으로 가는 결과와 로캘의 수: expected 0 to be greater than 0`) 확인 후 원복해 같은 시험 green | - 테스트: 미작성 — 이 batch 파일은 시험 진입점(`luck-deep-entry-flow.ts`·`locale-flows.ts`·`paid-entry-flow.ts`)과 옛 스텁 삭제뿐이고 새 판정은 인수 시험 TC-017·019(QA 소유)가 읽는 관측값이다. 시험 파일이 batch 포함 파일에 없고 인수 시험 경로는 고치지 않는다. 기존 `paid-entry-flow.test.ts` 는 선택 인자 추가 뒤에도 green<br>- 주석 문체: 직역·의인화·자리 0건 |

base 비교(메인, 2026-11-10): base `origin/epic/e2-e3-54-23`(1b43c5d6)를 따로 받은 worktree 에서 batch 4 의 실패 파일 여섯(`task6-luck-deep-entry.test.ts`·`golden-private.test.ts`·`global-launch/offer-area.test.ts`·`task7-events.test.tsx`·`task7-result-flow.test.tsx`·`golden-changed.test.tsx`)을 JSON 리포트로 돌려 testcase 이름으로 견줬다. base 는 20건 중 9 통과·11 실패.

| testcase | base | 이 가지 | 판정 |
|---|---|---|---|
| TC-e2-e3-54-23-017 사지 않은 결과에는 시기 특징 바로 다음이 진입이고 문구가 명세와 같다 | red | green | 이 task 가 풀었다 |
| TC-e2-e3-54-23-019 결제가 확인된 결과와 결제할 수 없는 결과에는 시기 특징 뒤 진입이 없다 | red | green | 이 task 가 풀었다 |
| TC-e2-e3-54-23-017 성별 없는 결과 rB 를 국내 판매 접속의 다른 브라우저가 열어도 … (상류 모순) | red | red | 정지 조건 (가), 상류 확인 요청 7 |
| TC-seo-geo-aeo-010 한국어 개인 결과·궁합·초대 페이지 HTML 이 이 에픽 전과 같고 … | green | red | 진입 줄만큼 골든이 달라짐, 정지 조건 (나) |
| TC-global-launch-023 같은 생년월일의 무료 결과 구획은 DE·GB·JE·US 에서 글자 그대로 같다 | green | red | 판매 자리가 있는 US 에만 진입이 생겨 구획 종류 2. ADR-0027 2.3·TC-019(EU·영국에 진입 없음)와 부딪히는 옛 기대값 |
| TC-e2-e3-54-23-018·022·023·025·026·028·029 | red | red | TASK-7 red-first 시험, 회귀 아님 |
| TC-epic-20261102-040 ko: GA4 절을 뺀 본문은 골든과 같고 … | red | red | base 부터 red, 회귀 아님 |

## N. Notes

- 착수 지점: 1b43c5d6
- 참고 가지: dropped TASK-6 의 `origin/feat/e2-e3-54-23-TASK-6`(PR #429)에 앞선 진입 그리기 작업이 있다(`git show origin/feat/e2-e3-54-23-TASK-6:<경로>`). `result-timing.json`·`luckDeepEntryLabel`·`ReactionList` 평탄화는 따랐고 목적지 셈·노출 식·`a`·포커스 클래스·관측 꼴은 새 판으로 바꿨다. PR base·브랜치는 이 task 이름으로 새로 연다.
- 화면 batch(3)를 끝내면 개발 서버에서 `ui-quality.md` 5절 출시 전 확인을 본다: 375·1280 폭에서 진입이 시기 특징 다음에 있고 가로 넘침이 없는지, 키보드 Tab 으로 진입에 닿고 포커스 고리가 gold-soft 로 보이는지, 동작 줄이기에서 달라지는 것이 없는지. 확인 결과와 어느 합성 결과(`apps/web/.data/store.json`)로 봤는지를 6절에 적는다. 결제 구획 진입(`#paywall`)과 성별 고르기 진입(`#gender-pick`) 두 갈래를 모두 본다. 생년월일이 든 `.data/` 는 커밋하지 않는다.
- PR 본문에 옮길 것: `LuckDeepEntry.tsx` 글자 크기 클래스 줄(`text-sm`), 결과 페이지 안 결제 구획 `checkout_view` 가 페이지 열림 때 난다는 확인(1절 A9, ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거), 판정 요약 미결 사안 4행.
- TC-018(`checkout_view` 와 `followLuckDeepEntryForTest`)은 TASK-7 에서 본다. 그 시험이 `followLuckDeepEntryForTest` 호출 동안 `checkout_view` 1건을 요구하면(`task7-result-flow.test.tsx` 250~257행) 이 도우미는 렌더 트리만 훑고 DOM 에 마운트하지 않으므로 이벤트가 나지 않는다. TASK-7 에서 018 이 실패하면 이 task 의 도우미(몸체 3번 `checkout`)부터 본다. 이 task 의 V 범위가 아니다.
