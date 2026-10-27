<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-24
last-reviewed: 2026-10-24
status: draft
epic-key: fortune-calendar
task-id: TASK-7
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 기존 결제 시작·확인·복귀에 세 상품 갈래를 붙이고 이번 주·올해 상세 결제 화면과 로또 문구 시험을 둔다

## 판정 요약

- 만드는 것
  - `unlockReport`·`confirmPayment`·결제 복귀 route 에 세 상품(week-deep·year-deep·group-deep) 갈래를 붙인다. luck-deep·match-deep 갈래는 그대로 둔다.
  - 결제 표지 `formatPaidMarker`·`parsePaidMarker` 와 결제 복귀 주소 `periodReturnPath` 를 채운다.
  - 결제 화면 문구와 `PeriodCheckoutBlock` 을 채우고 그 블록을 담는 결제 화면 route 둘(`/match/<id>/checkout`·`/result/<id>/checkout`)을 만든다.
  - `lotto-copy.ts` 의 금지 표현 검사(`lottoCopySurfaces`·`countBannedMatches`)를 채운다.
  - 인수 테스트(TC-004·014·017·083)는 고치지 않고 통과시킨다.
- 지금 판정할 것 (task V·brief·청사진과 다르게 가는 결정. 원문 위치 병기)
  1. 결제 화면을 새 route 로 만든다. task 2절·ADR-0006 6절은 "기존 결제 화면 route" 를 전제하지만 이 Source 에는 그 route 가 없다. 기존 결제 폼(`CheckoutForm`)은 궁합·결과 페이지 안의 `Paywall` 에 들어 있다. TASK-6 이 `app/[locale]/match/[id]/page.tsx:113` 에 `/match/<id>/checkout?product=week-deep` 임시 주소를 남겼고 이 주소를 정본으로 삼는다 (1절 A1).
  2. 기존 `CheckoutForm` 에 선택 prop `period` 를 더해 재사용한다 (복제 없음). `period` 가 없으면 출력이 지금과 같다. 구매자 정보 칸·포트원 결제창 호출·`?pay=failed` 처리 약 120줄을 한 곳에 두려는 선택이다 (A3).
  3. 결제 확인(승인)은 기존 `confirmPortonePayment` 가 아니라 새 함수 `approvePeriodPayment` 가 한다. 기존 `verifyPayment`·`decodeCustomData` 는 `@crossfate/narrate` 의 `PRODUCT_IDS` 만 알아서 `week-deep` 을 `custom_data` 로 거절한다. 기간 상품은 `customData` 대신 "구매 행 id 가 곧 포트원 paymentId" 라는 사실로 묶는다 (A4). task 3절은 승인 호출의 "대체 자리" 만 말하고 방식을 정하지 않았다.
  4. 시험 진입점 `periodCheckoutScreenElement` 는 `live=false` (구매자 정보 칸 없음)로 그린다. TC-014 가 결제 화면에서 결제 확인 칸 밖의 input 0개를 요구하기 때문이다. 운영(`live=true`)에서는 기존 구매자 정보 칸 셋(이름·휴대폰·이메일)이 남는다. 지역 입력은 아니지만 V2 문구의 "결제 확인 칸 밖의 `input`" 은 비라이브 화면에서만 성립한다 (A6).
  5. 결제 복귀 route 는 `already_settled` 이면서 저장된 `paymentKey` 가 요청의 `paymentId` 와 같으면 성공 주소로 보낸다 (새로고침 멱등). 기존 `confirmPortonePayment` 의 `existing?.paymentId === paymentId` 와 같은 뜻이다. `confirmPayment` 서버 액션은 task 문구대로 `already_settled` 를 결제 실패로 돌린다. task 2절은 route 의 이 경우를 말하지 않았다 (A5).
  6. V5·V6 은 task 가 `[static]` 으로 적었지만 둘 다 단위 테스트가 받는다. 게이트 칸은 `unit`·`widget` 으로 적는다. V6 의 "`unlockReport` 를 부르면" 은 `unlockReport` 가 위임하는 코어 `startPeriodCheckout` 의 단위 시험으로 받는다. 서버 액션 모듈 경계의 얇은 시험 하나(`period-actions.test.ts`)를 더한다 (A8).
  7. `ADVICE_BANNED_PHRASES_KO` 의 첫 목록은 이 문서가 보수적으로 제안한다. 출처 문서가 목록을 정하지 않았다 (A9).
  8. brief UX 요지(5.2·5.4·5.11)와 견준 결과. 요소 순서·대상 줄·금액 줄·고지 Key(`anyone_opens_notice`)·경계 알림 없음은 같다. 다른 점은 둘이다. (가) 문구 모음의 `deliveryMethodHeading`·`withdrawalHeading` 은 Key 가 없어 Key 없는 소제목(`h3`)으로 그린다. (나) 기존 결제 화면의 미성년자 안내(`paywall.minorsNote`)는 상품 정보 앞에 그대로 두고 금액 줄과 겹치는 기존 "결제 금액" 행만 뺀다.
- 남은 위험
  - 포트원 한 주문 id 승인 성질이 미확인이다 (머지 조건. 아래 표).
  - 기간 상품 구매 행에는 청약철회 동의 시각 칸이 없어 서버가 시각을 기록하지 않는다. 체크해야 버튼이 켜지는 화면 동작과 서버 `needConsent` 검사만 기존과 같다.
  - 포트원 웹훅(`api/payment/webhook`)은 기간 상품을 확정하지 못한다. 브라우저를 닫아 확인과 복귀가 모두 빠지면 결제 확인 전 행이 남는다.
  - 개발용 결제 모드(`PAYMENT_MODE=dev`)에서는 기간 상품을 결제할 수 없다 (`payment-requester.ts` 가 던진다).
  - 이 task 는 디자인/UI 명세 표를 가진다 (N절).
  - `verify_gate_mapping.py` 가 task 의 「검증 기준」 V 항목을 읽지 못해 `GATE_MAPPING=skipped` 를 냈다. 판정을 한 것이 아니므로 V1~V7 전수 커버와 게이트 값을 손으로 확인했다.
  - 본문이 task 명세 바이트의 5배를 넘는다. 결제 task 의 분량 예외를 쓴다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 포트원이 한 주문 id 를 한 번만 승인하는지와 승인하지 않은 주문 id 로 결제 요청을 다시 받는지 (`context/TASK-0a.md` 5절 행 22. task 3절) | 사람. `payment-requester.ts` 머리 주석은 포트원 V2 가이드의 "같은 paymentId 로 시도는 여러 번 가능하고 성공은 한 번뿐" 이라는 구절을 검색 스니펫으로만 봤고 원문 페이지를 열지 않았다 | 사람이 연동 문서 원문 구절이나 시험 결제 기록으로 두 성질을 "예" 로 PR 에 적은 뒤에만 머지한다. 하나라도 "아니오" 면 이 task 와 TASK-3 을 spec_gap 으로 돌려 ADR-0006 2절 "같은 기간의 구매가 둘" 을 고친다 |
| 기간 상품 구매의 청약철회 동의 시각을 서버가 남겨야 하는지 (UX-02·04 default "체크 시각 기록은 기존 결제 화면 그대로") | 제품 판단. `PurchaseRecord`·`settlePeriodPurchase` (ADR-0006 6절)에 동의 시각 칸이 없다 | 남기기로 하면 구매 표 칸·이관·저장소 세 구현이 바뀌는 별도 task 다. 이 task 는 남기지 않고 간다. 결정이 "남긴다" 면 spec_gap |
| 기간 상품 웹훅 확정 경로 | 제품 판단. ADR-0006 에 없다 | 이 task 범위 밖이다. 필요하면 별도 task 로 올린다 (5절 R4) |
| `ADVICE_BANNED_PHRASES_KO` 첫 목록 | 운영자의 대조 기록 (ADR-0008 배포 체크리스트) | 이 문서의 제안 목록으로 머지한다. 대조 기록이 나오면 목록과 화면 명세 표를 함께 고친다 |

## 1. 가정·전제

- A1 (컨테이너). 결제 화면은 `app/[locale]/match/[id]/checkout/page.tsx` 와 `app/[locale]/result/[id]/checkout/page.tsx` 두 route 다. 그룹 쪽 `/group/<id>/checkout` 은 TASK-16 이다.
  - 배제한 대안 하나. 궁합·결과 페이지 안 인라인 확장은 같은 페이지의 `Paywall` (`id="paywall"`)·상세 자리와 결제 칸이 섞인다. 화면 명세 02·04·08 은 독립 화면이고 TASK-6 `buyHref` 가 이미 링크(`<a href>`)로 이어져 있다.
  - 배제한 대안 둘. 바텀시트·모달 라우트는 모바일 결제창 복귀가 전체 페이지 이동이라 `?pay=failed` 로 돌아올 때 단독으로 열리는 주소가 있어야 해서 배제한다. 시안 헤더의 X 닫기 모양은 근거로 쓰지 않았다.
  - `/match/*`·`/result/*` 아래 새 route 이므로 `robots: { index: false, follow: false }` 를 단다 (AGENTS.md 개인정보 규칙).
- A2 (주소). `products.ts` 에 `periodCheckoutPath({ product, subjectId, locale })` 를 더한다.
  - week-deep → `/match/<id>/checkout?product=week-deep`. year-deep → `/result/<id>/checkout?product=year-deep`. group-deep → `/group/<id>/checkout?product=group-deep`. `localePath` 규칙을 따르므로 한국어는 접두어가 없다.
  - 쿼리 `product` 는 route 가 읽지 않는다. 경로가 상품을 정한다.
  - 한 곳에서 만들어 TASK-8 (결과 페이지 buyHref)과 TASK-16 이 같은 함수를 부른다. 궁합 페이지의 임시 상수 한 줄은 이 함수 호출로 바꾼다 (TASK-6 J3 지시).
- A3 (CheckoutForm 확장). `product` prop 타입을 `{ id: string; priceLabel: string }` 로 넓히고 (week-deep 이 `ProductId` 가 아니라서) 선택 prop `period?: { product: PeriodProduct; messages: PeriodCheckoutMessages }` 를 더한다. `period` 가 있을 때만 다음 넷이 달라진다.
  - 숨은 입력 셋 대신 폼 액션을 감싸 `locale`·`productId`·`targetId` 를 `FormData` 에 더한다. V5 가 `input[type="hidden"]` 0개를 요구한다.
  - 기존 "결제 금액" 행을 뺀다. 금액은 블록의 금액 줄이 맡는다.
  - `CheckoutOpenStepBlock` 대신 `PeriodCheckoutBlock` 을 그린다.
  - 포트원 호출의 `customData` 가 빈 문자열이면 `undefined` 로 둔다. `getPaymentRequester` 는 `customData: ""` 를 주고 기존 `JSON.parse("")` 는 던진다.
  - `period` 없는 경로 (Paywall 호출)는 출력이 변하지 않는다.
- A4 (승인). `approvePeriodPayment({ purchase, paymentId })` 는 `readPaymentConfig()` 가 `portone` 모드일 때만 `fetchPayment(paymentId, config.apiSecret)` 를 한 번 부른다. `fetchPayment` 는 `@/lib/payment/portoneClient` 에서 모듈 수준 import 로 불러야 한다. 인수 테스트가 이 모듈을 통째로 대체해 호출 수를 센다.
  - 승인 조건은 다음을 모두 만족하는 것이다. `paymentId === purchase.id`, `payment.id === paymentId`, `status === "PAID"`, `channel.type`·`channel.key` 가 설정과 같음, `currency === "KRW"`, `amount.total === amount.paid === purchase.amount === PERIOD_PRODUCT_PRICE`, `amount.cancelled === 0`.
  - 어느 하나라도 틀리면 승인하지 않는다. 구매 행이 상품과 대상을 이미 묶고 있으므로 `customData` 는 읽지 않는다.
  - 승인되면 `confirmPeriodPayment({ purchaseId, paymentKey: paymentId })` 를 부른다. `paymentKey` 는 환불 취소 포트가 `payments/{paymentKey}/cancel` 로 쓰는 포트원 paymentId 다 (`server/refund/payment-canceller.ts:26`).
  - 설정이 `portone` 이 아니면 (개발·막힘) 승인하지 않는다. 결제한 척하지 않는다.
- A5 (결제 복귀). 대상은 week-deep 과 year-deep 이다. 요청 `paymentId` (포트원이 붙인다)는 구매 행 id 다.
  - 흐름. `code` 가 있거나 `paymentId` 가 없거나 어댑터 `live` 가 거짓이면 실패 주소 (`/<match|result>/<id>/checkout?pay=failed`)로 보낸다. 그다음 `confirmPeriodCheckout` 을 부른다. 성공이면 `periodReturnPath({ …, periodKey: purchase.periodKey, now })` 로 303 이동한다.
  - 구매 행의 상품과 대상이 경로의 `productId`·`targetId` 와 다르면 실패다.
  - group-deep 은 TASK-16 이 붙일 때까지 지금처럼 404 를 유지한다. 응답 본문은 없다.
- A6 (시험 진입점과 live). `periodCheckoutScreenElement` 와 route 가 같은 서버 컴포넌트 `PeriodCheckoutSection` 을 그린다. 진입점이 운영 화면과 갈라지지 않게 하려는 것이다.
  - 진입점은 `live={false}` 다. route 는 `paymentAdapter().live` 를 넘긴다.
  - 진입점은 `withI18nProvider(locale, …)` 로 감싸고 `unusedAction` 을 액션으로 넘긴다 (기존 `premium-screens.tsx` 와 같은 방식).
  - `now` 로 `periodKeyOf(product, now)` 를 구해 대상 줄을 만든다. `cookieHeader` 는 group-deep 소유 판정용이라 이 task 는 쓰지 않는다.
- A7 (시작). 기존 `unlockCore` 의 판정 순서를 따른다. 상품·대상이 비면 `badProduct`. 확인 칸 미체크면 `needConsent`. 대상이 없으면 `badProduct` 이고 `startPeriodPurchase` 를 부르지 않는다. 그다음 `startPeriodPurchase` 를 부른다.
  - 대상 존재는 week-deep 이 궁합 (`getMatch`) year-deep 이 결과 (`getReading`)다. group-deep 은 코어가 보지 않는다. 그룹 판정은 `startPeriodPurchase` 몫이고 지금은 `invalid_input` 이다.
  - 오류 옮김. `invalid_input`·`not_found`·`forbidden`·`solo_group`·`not_korean`·`not_released`·`already_bought` 는 `badProduct` 로 옮긴다. `store_failed` 는 `payUnavailable` 이다. 문구는 액션이 `getMessages(locale).ui.errors` 에서 고른다.
  - 성공이면 `{ checkout }` 만 돌려준다. `CheckoutRequest` 의 `orderId` 칸이 함께 실리지만 `PaymentCheckout` 의 상위 집합이라 `FormState.checkout` 에 들어간다. 폼의 기간 값은 읽지 않는다.
  - 쿠키 헤더는 지금 `null` 을 넘긴다. 그룹 판정이 쓰기 전까지 미사용이다 (`start-purchase.ts:72`).
- A8 (V6 의 액션 시험). 코어 `startPeriodCheckout` 이 `startPeriodPurchase` 를 deps 로 받아 대상 없음일 때 호출 0회를 단언한다. 별도로 `period-actions.test.ts` 가 실제 `unlockReport` 를 불러 같은 단언을 한 번 더 한다.
  - 대체하는 모듈은 `next/cache`·`next/navigation`·`@/lib/store`·`@/lib/purchase`·`@/lib/ownership`·`server-only`·`@/server/fortune-calendar/start-purchase` 다.
  - 모킹 상한 예외 사유. 서버 액션 모듈 경계의 배선 판정이라 추출할 수 없다.
- A9 (로또 문구 시험). `lottoCopySurfaces()` 는 인자가 없어 기준 주를 상수 `"2026-10-12"` 로 고정한다. TC-083 의 `CHECKOUT_CANON.target` 이 이 주다.
  - 표면은 다섯이다. 로또 섹션 제목 (`WEEK_DEEP_SECTION_TITLES` 중 "로또" 가 든 것 하나). `LOTTO_NOTE_KO`. `periodCheckoutMessagesKo("week-deep", "2026-10-12")` 열한 칸 각각. 사지 않은 주 소개 (`periodDeepMessagesKo("week-deep", "2026-10-12", true).notBought` 의 `intro`·`contents` 항목마다·`buyButton`).
  - `countBannedMatches` 는 낱말 목록을 `Set` 으로 한 번 정리한 뒤 (표면 낱말) 쌍마다 부분 문자열이면 hits 에 한 건 더한다. `count` 는 `hits.length` 다.
  - `ADVICE_BANNED_PHRASES_KO` 첫 목록 제안은 `["투자", "주식", "코인", "수익 보장", "원금", "치료", "진단", "처방", "완치", "질병"]` 이다. 위 표면과 결제 화면 렌더에 이 낱말이 한 건도 없음을 `lotto-copy.test.ts` 가 확인한다.
- A10 (문구 정본). 결제 화면 문구 열한 칸의 정본은 `context/TASK-5.md` 02 (약 140~170행)·04 (약 245~275행)·08 (약 500~530행) 3절 표다. 구현은 표를 글자 그대로 옮긴다. 같은 값이 `test/acceptance/fortune-calendar/checkout-screens.test.tsx` 의 `CASES.canonical` 과 `integration_test/acceptance/fortune-calendar/lotto-copy-ban.test.ts` 의 `CHECKOUT_CANON` 에 있다. 새 단위 테스트는 표에서 따로 옮겨 쓴 기대값을 쓴다. 구현을 보고 쓰지 않는다.
- A11 (개발 모드). 포트원 값이 없는 개발 결제 모드에서는 `getPaymentRequester().requestSinglePayment` 가 던져 `startPeriodPurchase` 가 `store_failed` 를 돌리고 화면에는 `payUnavailable` 문구가 뜬다. 이 task 는 개발 모드에서 결제를 우회하지 않는다.

인수 테스트가 기대하는 export·시그니처 (실제 테스트 파일에서 확인했다)

| 심볼 | 모듈 | 기대 | 확인한 파일 |
|---|---|---|---|
| `periodCheckoutScreenElement(input: { product: PeriodProduct; subjectId: string; locale: string; now: Date; cookieHeader?: string })` → `Promise<JSX.Element>` | `@/components/fortune-calendar/__tests__/period-screens` | `renderPageElement` (서버 렌더)와 jsdom `render` 모두에서 그려진다. `data-ux-key` 순서·`input` 위치·결제 버튼 한 개 | `date-course.test.ts:162` `lotto-copy-ban.test.ts` `checkout-screens.test.tsx:225` |
| `periodCheckoutMessagesKo(product, periodKey)` → 열한 칸 `{ productName · target · price · description · deliveryMethodHeading · deliveryMethod · withdrawalHeading · withdrawalNotice · openNotice · consentLabel · payButton }` | `@/components/fortune-calendar/messages` | `expectMessagesEqual` 이 열한 칸 전부를 canon 과 비교한다 | `lotto-copy-ban.test.ts` `checkout-screens.test.tsx:220` |
| `LOTTO_BANNED_PHRASES_KO` (여섯 낱말 포함) `ADVICE_BANNED_PHRASES_KO` `lottoCopySurfaces(): Array<{name,text}>` `countBannedMatches(texts, phrases): { count; hits: Array<{ name; phrase }> }` | `@/server/fortune-calendar/lotto-copy` | `lottoCopySurfaces()` 는 동기이고 인자가 없다. `required` 항목은 `surface.text.includes()` 로 찾는다. 대조군 `[...listed, {name, text:"이번 주 행운 번호 를 알려 드려요"}]` 가 `count 1` 이고 `hits[0].phrase === LOTTO_BANNED_PHRASES_KO[0]` 다 | `lotto-copy-ban.test.ts` |
| `periodReturnPath({ product · subjectId · locale · periodKey · now · viewerResultId? · groupStillMember? })` → 문자열 | `@/server/fortune-calendar/products` | `/ko/match/m-fc-x?paid=week:2026-10-12&week=2026-10-12` `/ko/result/r-x?paid=year:2026&year=2026` `/ko/group/<id>?paid=group:2026&year=2026`. `/<locale>` 접두어를 글자 그대로 붙이고 `:` 를 부호화하지 않는다 | `period-return-notice.test.ts:187,236,274` |
| `parsePaidMarker("week:garbage")` → `null` | 같음 | 깨진 표지는 null | `period-return-notice.test.ts:301` |
| `formatPaidMarker` | 같음 | ADR-0006 6절 꼴 | task V6 |
| `unlockReport(prev, formData)` | `@/app/actions` | formData 키는 `locale`·`productId`·`targetId`·`periodKey` (무시)·`consent` 다. 반환 JSON 에 상세 본문 조각이 없다 | `b10-guarded.ts:58-72` `period-return-notice.test.ts:280-288` |
| `confirmPayment({ paymentId · productId · targetId · locale })` | `@/app/actions` | 첫 호출은 `{}` 이고 승인 대역 1회다. 둘째 호출은 던지지 않고 값을 돌려주며 승인 호출이 늘지 않는다. 환불 취소 포트는 0회다 | `week-duplicate-start.test.ts:214-223` |
| 결제 복귀 `GET(request, { params: Promise<{ locale · productId · targetId }> })` | `app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | 쿼리 없는 요청에 본문 없는 303 (실패 주소)을 낸다 | `b10-guarded.ts:83-90` |
| `fetchPayment` | `@/lib/payment/portoneClient` | 인수 테스트가 모듈째 대체해 호출 수를 센다 | `week-duplicate-start.test.ts:80-84` |

## 2. 영향 파일

graphify skip 사유: 이 worktree 에서는 graphify MCP 를 hook 이 막는다. qmd (codebase)도 이 worktree 사본을 색인하지 못해 기간 상품 심볼 조회가 0건이었다. 그래서 경로는 모두 Read 로 실재를 확인했다. 후보 파일이 둘 이상인 곳은 없다. 결제 폼은 `CheckoutForm` 한 곳이고 서버 액션은 `actions.ts` 한 곳이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/fortune-calendar/products.ts` | 수정 | 스텁 `formatPaidMarker`·`parsePaidMarker`·`periodReturnPath` 를 채우고 `periodCheckoutPath` 를 더한다 | read |
| `apps/web/server/fortune-calendar/paid-marker.test.ts` | 신규 | V6. 네 갈래 주소·표지 왕복·깨진 표지 | read |
| `apps/web/server/fortune-calendar/period-checkout.ts` | 신규 | `startPeriodCheckout`·`approvePeriodPayment`·`confirmPeriodCheckout`·`canShowPeriodCheckout` 코어. 서버 액션과 route 가 얇게 부른다 | read |
| `apps/web/server/fortune-calendar/period-checkout.test.ts` | 신규 | V6. 승인 0회·대상 없음 0회·승인 검증 분기 | read |
| `apps/web/app/actions.ts` | 수정 | `unlockReport`·`confirmPayment` 에 세 상품 갈래 | read |
| `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | 수정 | 세 상품 (지금은 week·year) 갈래와 303 이동 | read |
| `apps/web/server/fortune-calendar/period-actions.test.ts` | 신규 | V6. 실제 `unlockReport` 배선 (대상 없음 0회. luck-deep 은 분기 안 탐) | read |
| `apps/web/components/fortune-calendar/messages.ts` | 수정 | 스텁 `periodCheckoutMessagesKo` 를 화면 명세 표로 채운다 | read |
| `apps/web/components/fortune-calendar/__tests__/messages.test.ts` | 수정 | V5. 02·04·08 열한 칸 기대값 (표에서 옮김) | read |
| `apps/web/server/fortune-calendar/lotto-copy.ts` | 수정 | 스텁 `lottoCopySurfaces`·`countBannedMatches` 와 `ADVICE_BANNED_PHRASES_KO` | read |
| `apps/web/server/fortune-calendar/lotto-copy.test.ts` | 신규 | V4·NFR-02. 표면 포함·대조군·0건·낱말 중복 | read |
| `apps/web/components/fortune-calendar/PeriodCheckoutBlock.tsx` | 수정 | 스텁 (빈 `div`)을 상품 정보 넷과 다섯 요소로 채운다. `children` 추가 | read |
| `apps/web/components/premium/CheckoutForm.tsx` | 수정 | 선택 prop `period` 분기 (A3) | read |
| `apps/web/components/fortune-calendar/PeriodCheckoutSection.tsx` | 신규 | route 와 시험 진입점이 같이 쓰는 서버 컴포넌트 | read |
| `apps/web/components/fortune-calendar/__tests__/period-screens.tsx` | 수정 | 스텁 진입점을 `PeriodCheckoutSection` 렌더로 채운다 | read |
| `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` | 신규 | V5. 문서 순서·금액 줄·대상 줄·hidden 과 data-* 0개 | read |
| `apps/web/app/[locale]/match/[id]/checkout/page.tsx` | 신규 | week-deep 결제 화면 route | read |
| `apps/web/app/[locale]/result/[id]/checkout/page.tsx` | 신규 | year-deep 결제 화면 route | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 임시 `buyHref` 한 줄을 `periodCheckoutPath` 호출로 교체 | read |

읽기만 하고 고치지 않는 연관 파일 (실재 확인). `apps/web/server/fortune-calendar/start-purchase.ts` (`startPeriodPurchase`·`precheckPeriodPayment`·`confirmPeriodPayment`). `payment-requester.ts`. `apps/web/lib/payment/portoneClient.ts`·`env.ts`·`config.ts`. `apps/web/lib/unlock.ts`. `apps/web/components/Paywall.tsx`. `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`·`notice-style.ts`. `apps/web/components/fortune-calendar/ux-key.ts` (`checkoutScreenOf`·`openNoticeElement` 가 이미 있다). `apps/web/server/fortune-calendar/guarded-routes.ts`.

**손대지 말 것**
- luck-deep·match-deep 의 `unlockReport`·`confirmPayment`·결제 복귀 반환값과 이동 목적지. `lib/unlock.ts`·`lib/purchase.ts`·`lib/payment/confirm.ts` 는 수정하지 않는다.
- 기존 결제 화면의 체크 칸 동작과 체크 시각 기록. `CheckoutOpenStepBlock` 은 고치지 않는다. `consentInputProps`·`payButtonProps` 의 기존 값 (`name: "consent"`·`checked`·`onChange`·`disabled: busy || !agreed`)을 `period` 분기도 같은 값으로 넘긴다.
- 인수 테스트와 그 `support/`.
- `start-purchase.ts` (TASK-3). 필요한 변경 (`customData`)은 CheckoutForm 쪽에서 흡수한다.
- group-deep 의 결제 복귀·화면 판정은 TASK-16 이다.

## 3. Commit 로드맵

각 batch 의 검증 명령은 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 한 줄이다. batch 순서는 의존 순서 (1 → 8)다. 인수 테스트는 필요한 batch 가 모두 들어온 뒤에 통과한다 (V1·V3 은 4번째. V2·V4 는 7번째).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결제 확인 표지·복귀 주소·결제 화면 주소 | `apps/web/server/fortune-calendar/products.ts` `apps/web/server/fortune-calendar/paid-marker.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar`. 새 테스트 `paid-marker.test.ts` (표지 왕복·깨진 표지·지금 기간과 지난 기간의 `&week`·`&year`·그룹 갈래·`periodCheckoutPath`) |
| 2 | 결제 확인 코어: 승인 점검과 확정 | `apps/web/server/fortune-calendar/period-checkout.ts` `apps/web/server/fortune-calendar/period-checkout.test.ts` | 같은 한 줄. 새 테스트 `period-checkout.test.ts` (`confirmPeriodCheckout`: `already_settled` 면 승인 0회·승인 검증 분기·상품 대상 불일치) |
| 3 | 결제 시작·화면 열림 판정 코어 | `apps/web/server/fortune-calendar/period-checkout.ts` `apps/web/server/fortune-calendar/period-checkout.test.ts` | 같은 한 줄. `period-checkout.test.ts` 에 `startPeriodCheckout` (대상 없음이면 `startPeriodPurchase` 0회·확인 칸 없음·오류 옮김)와 `canShowPeriodCheckout` 케이스를 추가 |
| 4 | 서버 액션과 결제 복귀 route 에 세 상품 갈래 | `apps/web/app/actions.ts` `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` `apps/web/server/fortune-calendar/period-actions.test.ts` | 같은 한 줄. 새 테스트 `period-actions.test.ts` 와 기존 `lib/__tests__/unlock.test.ts`·`db.test.ts`·`paymentWebhookOutcome.test.ts` 가 그대로 통과. TC-004·TC-017 은 이 batch 부터 통과해야 한다 |
| 5 | 이번 주·올해·그룹 결제 화면 문구 | `apps/web/components/fortune-calendar/messages.ts` `apps/web/components/fortune-calendar/__tests__/messages.test.ts` | 같은 한 줄. `messages.test.ts` 에 02·04·08 열한 칸 기대값 (`target` 이 기간 키에서 만들어지는지·`Number(periodKey)` 년) |
| 6 | 로또 문구 금지 표현 검사 | `apps/web/server/fortune-calendar/lotto-copy.ts` `apps/web/server/fortune-calendar/lotto-copy.test.ts` | 같은 한 줄. 새 테스트 `lotto-copy.test.ts` (표면 포함·대조군 1건·0건·낱말 중복 정리·빈 목록). 출력 줄 `금지 표현 일치: 0` |
| 7 | 결제 화면 표시: 블록·폼 분기·시험 진입점 | `apps/web/components/fortune-calendar/PeriodCheckoutBlock.tsx` `apps/web/components/premium/CheckoutForm.tsx` `apps/web/components/fortune-calendar/PeriodCheckoutSection.tsx` `apps/web/components/fortune-calendar/__tests__/period-screens.tsx` `apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` | 같은 한 줄. 새 테스트 `period-checkout-screen.test.tsx` (화면 동작 판정: 문서 순서·금액 줄·대상 줄·hidden 과 data-* 0개·체크해야 버튼이 켜짐). 기존 `components/premium/__tests__/checkout-wiring.test.tsx`·`checkout-initial-phase.test.ts`·`open-step/__tests__/premium-screens.test.ts` 가 그대로 통과. TC-014·TC-083 은 이 batch 에서 통과해야 한다 |
| 8 | 결제 화면 route 둘과 궁합 구매 버튼 주소 | `apps/web/app/[locale]/match/[id]/checkout/page.tsx` `apps/web/app/[locale]/result/[id]/checkout/page.tsx` `apps/web/app/[locale]/match/[id]/page.tsx` | 같은 한 줄. `corepack pnpm build` (V7 명령)에서 route 가 서야 한다. route 는 `canShowPeriodCheckout` 판정을 그대로 쓴다. 기존 궁합 페이지 인수 시험 (`week-buy-state`·`week-free-line`)은 `buy_button` 의 존재만 보므로 그대로 통과 |
| 9 | 결제 확인 복귀 주소 한 곳으로 | `apps/web/server/fortune-calendar/products.ts` `apps/web/app/actions.ts` `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` `apps/web/server/fortune-calendar/paid-marker.test.ts` `apps/web/server/fortune-calendar/period-actions.test.ts` `apps/web/server/fortune-calendar/period-return-route.test.ts` `apps/web/components/premium/__tests__/CheckoutForm.redirect.test.tsx` | 같은 한 줄. 재계획(Q-fortune-calendar-58)으로 추가. 서버 액션 `confirmPayment` 와 결제 복귀 route 가 `periodConfirmRedirect` 한 함수에서 복귀 주소를 받는다. V3(TC-017)·V6·V7 |

batch 9 구현 메모 (워커용). `periodConfirmRedirect({ purchase, locale, now }, deps?)` 는 구매 행의 `product`·`subjectId`·`periodKey` 로 `periodReturnPath` 를 부른다. group-deep(isCurrentMember 판정은 TASK-16)·기간 상품 아님·`periodKey` 없음은 던진다. `confirmPayment` 는 week-deep·year-deep 확인 성공 때 `{ redirectTo }` 키 하나만 돌려주고 group-deep 은 `{}` 그대로다. route 의 303 `Location` 도 같은 함수 값이다.

batch 7 과 8 을 나눈 사유. 결제 화면 블록은 시험 진입점으로 먼저 화면에 올려 판정을 닫는다 (TC-014·TC-083 이 이 진입점으로 본다). route 는 그 화면을 주소에 연결하는 별개 책임이다. 여덟 batch 모두 파일 5개 이하이고 예상 diff 가 200줄 안팎이다. batch 7 만 약 250줄이라 `CheckoutForm` 분기를 25줄 안으로 둔다.

batch 별 구현 메모 (워커용)

- Batch 1. `formatPaidMarker` 는 week → `week:<week>` year → `year:<year>` group → `group:<year>` kept → `kept:<groupId>:<year>` 다. `parsePaidMarker` 는 `isWeekKey`·`isYearKey` (kst-period)로 꼴을 검사해 틀리면 `null` 이다. `kept:` 는 `groupId` 에 `:` 가 없고 해가 네 자리 숫자여야 한다. `periodReturnPath` 는 `/${locale}/match|result|group/<encodeURIComponent(id)>?paid=<표지>` 를 만들고 `isCurrentPeriod` 가 거짓이면 `&week=` 또는 `&year=` 를 붙인다. group-deep 이고 `groupStillMember` 가 참이 아니면 `/${locale}/result/<viewerResultId>?paid=kept:<id>:<periodKey>` 다 (`viewerResultId` 가 없으면 던진다). `periodCheckoutPath` 는 A2 대로.
- Batch 2. `confirmPeriodCheckout(input: { paymentId; productId; targetId }, deps?)` 는 `{ status: "confirmed"; purchase } | { status: "failed"; reason: "bad_input" | "already_settled" | "not_approved" | "store_failed"; purchase?: PurchaseRecord }` 를 낸다. 순서는 `isPeriodProduct`·`PAYMENT_ID_PATTERN` (`/^[A-Za-z0-9_-]{1,64}$/`) → `precheckPeriodPayment({ purchaseId: paymentId })` → 상품·대상 일치 → `already_settled` 면 `failed` 로 끝 (승인 호출 없음) → `approve` → `confirmPeriodPayment({ purchaseId, paymentKey: paymentId })`. deps 는 `{ precheck · approve · confirm }` 로 주입하고 기본값은 `start-purchase.ts` 의 두 함수와 `approvePeriodPayment` 다. 확정 도중 `already_settled` 가 돌아오면 (경합) `failed/already_settled` 다. 자동 취소는 없다.
- Batch 3. `startPeriodCheckout(input: { productId; targetId; locale; consent }, deps?: { targetExists; start })`. `canShowPeriodCheckout({ product, locale, subjectId }, deps?: { targetExists; phaseOpen })` 는 `isKoreanLocale` 이고 `isPhaseReleased(phaseOf(product))` 이고 대상이 있을 때만 참이다. 둘 다 deps 가 없으면 `@/lib/store` 의 `getMatch`·`getReading` 과 `release.ts` 를 쓴다.
- Batch 4. `actions.ts` 의 `unlockReport` 는 `const rawProductId = String(formData.get("productId") ?? "")` 를 먼저 읽고 `isPeriodProduct(rawProductId)` 이면 `startPeriodCheckout` 으로 보낸다. 기존 `unlockCore` 경로는 이 분기 뒤에 글자 그대로 둔다. 성공이면 `{ checkout }` 이고 실패면 `{ error: getMessages(locale).ui.errors[error] }` 다. `confirmPayment` 는 `findProduct` 앞에 같은 분기를 둔다. `confirmed` 면 `revalidatePath("/")` 뒤 `{}` 를 낸다. `failed` 면 `{ error: ...payFailed }` 이고 `bad_input` 만 `badProduct` 다. 결제 복귀 route 는 A5 대로이고 `periodReturnPath` 의 `now` 는 `systemClock.now()` 다.
- Batch 5. `target` 은 week `대상: 이 궁합 · ${formatMonthDayKo(periodKey)}(월)부터 시작하는 주` year `대상: 이 결과 · ${Number(periodKey)}년` group `대상: 이 그룹의 내 기준 · ${Number(periodKey)}년` 이다. 나머지 칸은 상품마다 정적 문자열 (표 글자 그대로)이다. `price` 는 셋 모두 `1,000원 · 한 번만 결제` 이고 `payButton` 은 `결제하기` 다.
- Batch 6. 표면 `name` 에는 `02 결제 화면 productName` 처럼 칸 이름을 넣어 hits 에서 위치를 읽게 한다.
- Batch 7. `PeriodCheckoutBlock` 은 훅 없는 표시 컴포넌트다. 문서 순서는 `product_name` (`h2`) → `target` (`p`) → `price` (`p`) → `product_description` (`p`) → 소제목 (`h3` Key 없음)과 `delivery_method` (`p`) → 소제목 (`h3`)과 `withdrawal_notice` (`NOTICE_BOX_CLASS` 칸) → `openNoticeElement(product)` 칸 → `consent_label` (`label` 안에 `input type="checkbox"` 와 `consent_checkbox`) → `children` → `pay_button` (`type="submit"`) 이다. Key 는 `fcKeyAttr(checkoutScreenOf(product), …)` 로 낸다. `data-ux-key` 말고 `data-*` 를 내지 않고 `input type="hidden"` 도 내지 않는다. `PeriodCheckoutSection` 은 `{ product · subjectId · locale · now · live · payerName? · action }` 을 받아 `periodCheckoutMessagesKo(product, periodKeyOf(product, now))` 를 구하고 `<CheckoutForm product={{ id: product, priceLabel: "1,000원" }} targetId={subjectId} action={action} live={live} payerName={payerName} period={{ product, messages }} />` 를 그린다.
- Batch 8. 두 page 모두 `generateMetadata` (제목과 `robots` noindex)와 기본 export 를 둔다. 기본 export 는 `pageContext(params)` → `canShowPeriodCheckout` 이 거짓이면 `notFound()` → `getNow()` 한 번 → `<main>` 안에 `PeriodCheckoutSection` 순서다. `live` 는 `paymentAdapter().live` 이고 `action` 은 `unlockReport` 다. `payerName` 은 `defaultPayerName(…)` 으로 궁합 페이지와 같은 규칙을 쓴다 (궁합은 `isOwner(match.a/b)` 결과는 `isOwner(id)`). 이미 산 기간이어도 이 화면은 그린다. 서버 액션이 `already_bought` 로 거절하며 이 task 는 그 이상 하지 않는다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 4 | integration | `corepack pnpm test test/acceptance integration_test/acceptance` 중 `integration_test/acceptance/fortune-calendar/week-leak-guard.test.ts` (TC-004). 보호 경로 여덟 호출 × 네 경우 × 두 세션. 서버 액션 `unlockReport`·`confirmPayment` 와 결제 복귀가 상세 조각을 싣지 않고 `loadPeriodDeepBody` 0회이며 대조군 (연 구매)에 금지 조각이 보인다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-004 가 통과한다. 네 경우(구매 없음·결제 확인 전·환불됨·열기 전) × 두 세션 × 궁합 쪽 보호 경로에서 열기 전 경우의 열어보기를 뺀 응답에 금지 목록 0건, 그 호출들 동안 `loadPeriodDeepBody` 0회, 대조군(연 구매)에 금지 목록이 보인다. | <!-- style-exempt: task V 원문 인용 -->
| V2 | 7 | integration | `integration_test/acceptance/fortune-calendar/date-course.test.ts` (TC-014). `periodCheckoutScreenElement` (week-deep. `live=false`)를 `renderPageElement` 로 그려 `consent_label` 밖 `input`·`select`·`textarea` 0개와 "지역·동네·위치" 없음과 `pay_button` 1개를 본다. 열어보기 요청 본문 키는 셋이다 | 같은 명령에서 TC-fortune-calendar-014 가 통과한다. 데이트 코스 값이 목록 안이고, 연 궁합 페이지와 이번 주 상세 결제 화면에 결제 확인 칸 밖의 `input`·`select`·`textarea` 와 "지역"·"동네"·"위치" 가 없으며, 열어보기 요청 본문 키가 셋뿐이다. | <!-- style-exempt: task V 원문 인용 -->
| V3 | 4 | integration | `week-duplicate-start.test.ts` (TC-017). 메모리·D1(`sqliteD1()`)·파일 세 저장소. (가) 20초 차이와 `Promise.all` 두 시작 (나) `precheck`·`confirm` 과 실제 `confirmPayment` 두 번 (승인 대역 1회. 취소 포트 0회) (다) 재시작 `already_bought` (라) 상세 자리와 지난 주 항목 | 같은 명령에서 TC-fortune-calendar-017 이 메모리·D1·파일 세 구매 저장소로 통과한다. 같은 주를 20초 차이와 `Promise.all` 로 시작한 두 요청이 같은 `purchaseId`·같은 `orderId` 이고 행이 하나다. 첫 확인이 `settled`, 둘째 precheck·확인이 `already_settled` 이고 결제 키 `pk-1`·`paid_at` 그대로다. 기존 `confirmPayment` 두 호출 동안 결제 대행사 승인 대역 호출이 1회이고 환불 취소 포트 호출이 0회다. 그 뒤 시작은 `already_bought` 이고 이번 주 상세 자리·지난 주 목록 항목이 하나다. | <!-- style-exempt: task V 원문 인용 -->
| V4 | 7 | integration | `lotto-copy-ban.test.ts` (TC-083). 표면 목록에 canon 열한 칸·로또 제목·`LOTTO_NOTE`·소개가 들고 대조군이 1건으로 세어지며 표면과 그려진 글의 금지 표현이 0건이다. PR 본문에는 batch 6 `lotto-copy.test.ts` 가 찍는 `금지 표현 일치: 0` 줄과 대조군 1건을 싣는다 | 같은 명령에서 TC-fortune-calendar-083 이 통과하고 출력 줄 `금지 표현 일치: 0` 과 대조군 1건을 PR 본문에 싣는다. | <!-- style-exempt: task V 원문 인용 -->
| V5 | 5 | unit | `components/fortune-calendar/__tests__/messages.test.ts`. `periodCheckoutMessagesKo` 의 week·year·group 열한 칸이 `context/TASK-5.md` 02·04·08 3절 표에서 옮긴 기대값과 글자 그대로 같고 `target` 이 `대상: 이 궁합 · 10월 12일(월)부터 시작하는 주`·`대상: 이 결과 · 2026년` 이다 | 새 비인수 단위 테스트가 `periodCheckoutScreenElement` 로 `week-deep`·`year-deep` 결제 화면을 렌더해 문서 순서(`product_name` → `target` → `price` → `product_description` → `delivery_method` → `withdrawal_notice` → `anyone_opens_notice` → `consent_label`(안에 `consent_checkbox`) → `pay_button`), `price` `1,000원 · 한 번만 결제`, `target` 이 `대상: 이 궁합 · 10월 12일(월)부터 시작하는 주`·`대상: 이 결과 · 2026년`(기준 시각 2026-10-14 12:00:00 KST), `input[type="hidden"]`·`data-ux-key` 밖 `data-*` 0개를 확인하고 통과한다. `periodCheckoutMessagesKo` 칸이 `context/TASK-5.md` 02·04·08 3절 표와 글자 그대로 같다. | <!-- style-exempt: task V 원문 인용 -->
| V5 | 7 | widget | 새 `components/fortune-calendar/__tests__/period-checkout-screen.test.tsx` (jsdom. `render(await periodCheckoutScreenElement({ product, subjectId, locale: "ko", now: 2026-10-14 12:00 KST }))`). week-deep 과 year-deep 에서 `data-ux-key` 순서(`02`·`04` 접두)·`price` 텍스트·`target` 텍스트와 "대상 줄 바로 다음 형제는 금액 줄"·`input[type="hidden"]` 0개·`data-ux-key` 밖 `data-*` 0개를 단언한다. 체크 전 `pay_button` 은 disabled 이고 체크 뒤 enabled 다. 대체하는 협력자는 `next/navigation` 의 `useSearchParams` 와 `@/app/actions` 둘이다 | 위 행과 같은 V5 문구 |
| V6 | 1 | unit | `server/fortune-calendar/paid-marker.test.ts`. `periodReturnPath` 네 갈래를 ADR-0006 6절 주석의 주소 꼴로 단언하고 `formatPaidMarker`·`parsePaidMarker` 왕복 `week:2026-10-12`·`year:2026`·`group:2027`·`kept:<groupId>:2027` 과 깨진 표지 null 을 단언한다 | 새 비인수 단위 테스트가 `periodReturnPath` 네 갈래와 `formatPaidMarker`·`parsePaidMarker` 왕복(`week:2026-10-12`·`year:2026`·`group:2027`·`kept:<groupId>:2027`, 깨진 표지 null)을 ADR-0006 6절 주석의 주소 꼴로 확인하고 통과한다. 같은 테스트가 세 상품의 `confirmPayment` 에서 `precheckPeriodPayment` 가 `already_settled` 면 결제 대행사 승인 대역 호출이 0회이고 반환값이 기존 결제 실패 꼴임을 확인한다. 같은 테스트가 저장소에 없는 궁합·결과 id 로 `week-deep`·`year-deep` 의 `unlockReport` 를 부르면 `startPeriodPurchase`·결제 요청 대역 호출이 0회이고 반환값이 기존 대상 없음 오류 꼴임을 확인한다. luck-deep·match-deep 의 기존 서버 액션·결제 복귀 테스트가 기대값 그대로 통과한다. | <!-- style-exempt: task V 원문 인용 -->
| V6 | 2 | unit | `period-checkout.test.ts`. 세 상품에서 `precheck` 가 `already_settled` 인 `confirmPeriodCheckout` 은 `approve` 대역 호출 0회이고 `failed/already_settled` 를 낸다 (액션이 `payFailed` 로 옮긴다). 승인 분기(상태가 PAID 아님·금액 불일치·채널·통화·취소액·id 불일치)와 승인 통과 시 `paymentKey` 로 확정되는 경로를 단언한다 | 위 V6 행과 같은 문구 |
| V6 | 3 | unit | `period-checkout.test.ts`. 저장소에 없는 궁합·결과 id 로 week-deep 과 year-deep 의 `startPeriodCheckout` 을 부르면 `start` 대역 0회이고 `{ ok: false, error: "badProduct" }` 다. 있는 id 면 `start` 1회이고 `{ checkout }` 이다 | 위 V6 행과 같은 문구 |
| V6 | 4 | unit | `period-actions.test.ts`. 실제 `unlockReport` 를 week-deep·year-deep·없는 대상으로 부르면 `startPeriodPurchase` 대역 0회이고 `{ error: ui.errors.badProduct }` 다. luck-deep 은 period 분기를 타지 않고 `unlockCore` 경로를 지난다. 같은 batch 에서 기존 `lib/__tests__/unlock.test.ts` 등이 그대로 통과한다 | 위 V6 행과 같은 문구 |
| V7 | 8 | static | `corepack pnpm install --frozen-lockfile --prefer-offline` `corepack pnpm test --exclude '**/acceptance/**'` `corepack pnpm typecheck` `corepack pnpm --filter @crossfate/web lint` `corepack pnpm build` 를 이 순서로 돌려 모두 종료 코드 0 이어야 한다. batch 마다 `gate_verify.sh` 가 돌리고 마지막 batch 에서 `build` 가 route 둘을 포함해 통과한다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). | <!-- style-exempt: task V 원문 인용 -->

배정 근거. V5·V6 은 task 가 `[static]` 으로 적었지만 규칙이나 검사 스크립트가 아니라 단위 테스트가 받는다 (verification-gates 의 `static` 은 금지 패턴을 읽는 검사). 그래서 `unit` (문구·주소·판정 순수 함수)과 `widget` (렌더 뒤 순서·속성·버튼 활성)으로 적었다. `device` 로 받은 V 는 없다. 사람이 눈으로 볼 것은 마지막 칸의 V 원문 대조뿐이다.

batch 9 의 V 매핑 (재계획 Q-fortune-calendar-58).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V3 | 9 | integration | `week-duplicate-start.test.ts` (TC-017) 이 `periodConfirmRedirect` 값과 `confirmPayment` 반환값·복귀 주소를 견준다. 인수 테스트는 이미 커밋돼 있고 래퍼가 acceptance 를 제외해 직접 한 줄로 돌린다 |
| V6 | 9 | unit | `paid-marker.test.ts` (periodConfirmRedirect: week-deep·year-deep 지금 기간과 지난 기간이 `periodReturnPath` 와 같은 값, `/` 로 시작하며 `//`·스킴 없음, group-deep·기간 상품 아님·periodKey 없음은 던짐) `period-return-route.test.ts` (303 Location 이 같은 행의 `periodConfirmRedirect` 값) `period-actions.test.ts` (luck-deep·match-deep 성공 반환값에 `redirectTo` 키 없음, 기간 상품 실패 꼴에 `redirectTo` 없음) |
| V7 | 9 | widget | `components/premium/__tests__/CheckoutForm.redirect.test.tsx`. `confirmPayment` 대역이 `{ redirectTo }` 면 `window.location.assign` 이 그 값으로 1회이고 `router.push`·`replace` 0회, `{ error }` 면 `assign` 0회에 실패 안내가 보인다 |

## 5. 리스크·트레이드오프

- R1 (공용 심볼 fan-in). 수정하는 export 는 `CheckoutForm` `unlockReport` `confirmPayment` 와 `products.ts` 의 세 스텁이다.
  - `CheckoutForm` 호출부는 `Paywall.tsx` 한 곳이고 시험이 `checkout-wiring`·`checkout-initial-phase`·`premium-screens` 셋이다.
  - `unlockReport`·`confirmPayment` 호출부는 궁합·결과 페이지의 `Paywall` 과 `CheckoutForm` 과 인수 테스트다.
  - graphify 는 쓰지 못했고 qmd 로 `Paywall` → `CheckoutForm` 한 줄 호출을 확인했다. caller 는 5 이하이고 `period` 없는 경로 출력은 같다.
  - 대응. batch 7 은 `checkout-wiring.test.tsx` 등 기존 시험을 그대로 통과해야 하고 diff 에서 비-`period` 분기 줄이 바뀌지 않았는지 본다.
- R2 (포트원 성질 미확인). 미결 사안 표 첫 행이다. 구현은 `reused` (같은 주문 id 로 결제 창 두 개)를 가정한다. "아니오" 로 확인되면 `startPeriodPurchase` 와 저장소 `reused` 갈래를 되돌려야 한다. 이 task 의 `confirmPeriodCheckout` 은 그대로 둘 수 있다. 머지 전 사람 확인이 조건이다.
- R3 (경계를 넘긴 결제). 시작 때 서버 시각으로 정한 기간 키를 확인 때 다시 구하지 않는다 (`confirmPeriodPayment` 계약). 복귀 주소는 행의 `periodKey` 로 만든다. 결제 화면의 대상 줄은 렌더 시각의 기간이라 경계를 넘기면 어긋날 수 있고 알림은 두지 않는다 (Q-fortune-calendar-38). 경계 결제 복귀 시험은 TC-055 이고 TASK-16 의 V 다.
- R4 (웹훅). `api/payment/webhook` 은 `decodeCustomData` 를 거쳐 기존 상품만 확정한다. 기간 상품 결제는 브라우저 확인과 모바일 복귀가 모두 빠지면 결제 확인 전 행으로 남고 돈은 나간 상태다. 이 task 는 고치지 않는다. 운영자는 구매자 문의로 알게 된다.
- R5 (승인 직렬화). 두 `confirmPayment` 가 `precheck` 를 함께 지나가도 포트원이 한 `paymentId` 의 성공을 한 번만 낸다고 본다 (R2 와 같은 가정). 두 번째는 `settlePeriodPurchase` 가 `settled false` 를 돌려 `already_settled` 로 끝난다. 취소 포트는 부르지 않는다.
- R6 (live 구매자 정보 칸). 운영 결제 화면에는 구매자 정보 입력 셋이 남는다. 지역 입력 (REQ-fortune-calendar-012)이 아니다. 시험은 비라이브로 그린다. TC-014 문구를 운영 화면 전체로 읽으면 어긋난다는 점을 판정 요약 4번에 올렸다.
- R7 (개발 모드). A11 이다. 로컬 `next dev` 에서는 기간 상품 결제 흐름을 끝까지 볼 수 없다. workerd 프리뷰 스모크도 포트원 설정이 있어야 한다. AGENTS.md 의 `PAYMENT_MODE=dev` 스모크 지침과 달라 PR 본문에 적는다.
- R8 (`CheckoutForm` 복잡도). `period` 분기가 이 컴포넌트를 읽기 어렵게 만들 수 있다. 분기를 숨은 입력·금액 행·블록 선택·`customData` 네 곳으로 제한한다. 더 늘어나면 (TASK-16 의 그룹 소유 판정 등) 별도 폼으로 나눈다.
- R9 (한국어 전용). 새 route 는 `isKoreanLocale` 이 아니면 404 다. 한국어가 아닌 로캘의 기존 결제 화면 (Paywall)은 영향이 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit. {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V6(batch 1 몫: periodReturnPath 네 갈래·표지 왕복·깨진 표지 null) 충족 · unit apps/web/server/fortune-calendar/paid-marker.test.ts. gate_verify.sh green(install·test·typecheck·lint·build 5건). V6 의 confirmPayment·unlockReport 대역 호출 0회 항목은 batch 2~4 몫이라 미해당 | skip: 새 export 는 `periodCheckoutPath` 하나이고 기존 스텁 셋은 시그니처가 같다(이름·타입 변경 없음). caller 는 인수 테스트 외 없고 graphify 는 worktree 에서 hook 이 막아 못 썼다 | `isCurrentPeriod` 판정을 항상 참으로 바꾸자 paid-marker.test.ts 의 "지난 주/지난 해/그룹 지난 해" 3건이 `&week=`·`&year=` 가 빠져 실패(red). 되돌린 뒤 green | - 테스트: apps/web/server/fortune-calendar/paid-marker.test.ts ← V6 — 케이스 24개 / 경계값 5(지금 기간과 지난 기간)·단위 변환 0·판정 순서 0·null 빈값 10(깨진 표지 9·undefined 1)·화면 동작 0. 나머지 9개는 V6 이 요구한 주소·표지 꼴 고정(왕복 4·그룹 갈래 둘·로캘 둘 등)<br>- 테스트 이름: 제목 24개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 24개 = 케이스 24개, 모두 V6 대응. 모킹 0<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V6(batch 2 몫: already_settled 면 승인 0회·승인 분기·승인 통과 시 paymentKey 확정) 충족 · unit apps/web/server/fortune-calendar/period-checkout.test.ts. gate_verify.sh green(5건) | skip: 새 export 만 추가하고 기존 심볼 변경 없음. graphify 는 worktree 에서 hook 이 막아 못 썼다 | `already_settled` 조기 반환을 `&& false` 로 끄자 "세 상품이 이미 확정된 구매면 승인 호출 없이 already_settled" 3건이 승인 대역 1회 호출로 실패(red, gate_verify red). 원복 뒤 green | - 테스트: apps/web/server/fortune-calendar/period-checkout.test.ts ← V6 — 케이스 25개 / 경계값 0·단위 변환 0·판정 순서 4(상품 불일치·대상 불일치·잘못된 입력 3·이미 확정)·null 빈값 1(금액 필드 없음)·화면 동작 0. 나머지는 승인 조건 분기(상태·id·채널 둘·통화·금액 셋·취소액·개발 모드·조회 실패 등)와 확정 경로<br>- 테스트 이름: 제목 12개(it.each 포함) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 12개, it.each 전개로 케이스 25개. 승인 조건 하나마다 변이가 다르므로 나열 유지, 모두 V6 대응. 모킹: 포트원 조회·승인 함수 대역 (의존 주입, 모듈 모킹 없음)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V6(batch 3 몫: 대상 없는 궁합·결과 id 면 start 대역 0회·`{ ok: false, error: "badProduct" }`, 있으면 start 1회·`{ ok: true, checkout }`) 충족 · unit apps/web/server/fortune-calendar/period-checkout.test.ts. gate_verify.sh green(5건). 화면 열림 판정 `canShowPeriodCheckout` 은 batch 8 route 가 쓰는 코어라 같은 파일에서 단위 확인 | skip: 새 export 만 추가(`startPeriodCheckout`·`canShowPeriodCheckout`)하고 기존 심볼 변경 없음. graphify 는 worktree 에서 hook 이 막아 못 썼다 | 대상 존재 검사를 `false &&` 로 끄자 "대상이 저장소에 없으면 시작을 부르지 않고 badProduct" 2건(week-deep·year-deep)이 `ok: true` 를 받아 실패(red, gate_verify red). 원복 뒤 green | - 테스트: apps/web/server/fortune-calendar/period-checkout.test.ts ← V6 — 케이스 17개 / 경계값 0·단위 변환 0·판정 순서 5(대상 없음·확인 칸 미체크의 앞뒤, 빈 입력 3)·null 빈값 0·화면 동작 4(열림 판정 한국어·단계·대상). 나머지는 오류 옮김(badProduct 7·payUnavailable 1)과 정상 시작 2<br>- 테스트 이름: 제목 11개(it.each 포함) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 11개, it.each 전개로 케이스 17개. 오류 코드 일곱은 같은 방향이지만 코드마다 옮김 표 분기가 다른 입력이라 나열 유지, 모두 V6 대응. 모킹: 대상 조회·시작 함수 대역 (의존 주입, 모듈 모킹 없음)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V6(batch 4 몫: week-deep·year-deep 대상 없음이면 시작 0회·badProduct, 세 상품 already_settled 면 승인 조회 0회·payFailed, luck-deep 은 기간 갈래 안 탐) 충족 · unit apps/web/server/fortune-calendar/period-actions.test.ts. gate_verify.sh green(5건). V1(TC-004)·V3(TC-017) integration: 래퍼가 acceptance 를 제외해 미실행 — 시그니처만 b10-guarded.ts 와 대조(unlockReport(prev, formData)·confirmPayment 객체·결제 복귀 GET(request,{params}) 일치, 대상 없음/실패는 본문 없는 값). satisfied: not-yet, 메인이 acceptance 명령으로 확인 필요 | skip 아님 · graphify 는 worktree 에서 막혀 못 썼다. export 시그니처는 바꾸지 않았고 `unlockReport`·`confirmPayment` 는 갈래만 추가(caller: Paywall·CheckoutForm·인수 테스트, 5 이하 추정) | `confirmPayment` 의 기간 갈래를 `false &&` 로 끄자 period-actions.test.ts 4건이 badProduct 오류를 받아 실패(red). 원복 뒤 green | - 테스트: apps/web/server/fortune-calendar/period-actions.test.ts ← V6 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 3(대상 없음 2·luck-deep 갈래 제외 1)·null 빈값 0·화면 동작 0. 나머지는 배선 판정(시작 성공 1, 이미 확정 3, 승인 안 됨 1)<br>- 테스트 이름: 제목 5개(it.each 포함) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개, it.each 전개로 케이스 8개, 모두 V6 대응<br>- 모킹: 저장소·구매·소유권·시작/확인 조회·포트원 조회 대체(상한 예외, 서버 액션 모듈 경계의 배선 판정이라 추출 불가)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V5(batch 5 몫: week·year·group 열한 칸이 02·04·08 3절 표와 글자 그대로 같고 target 이 `대상: 이 궁합 · 10월 12일(월)부터 시작하는 주`·`대상: 이 결과 · 2026년`) 충족 · unit apps/web/components/fortune-calendar/__tests__/messages.test.ts. gate_verify.sh green(install·test·typecheck·lint·build 5건). 인수 canon(`CASES.canonical`·`CHECKOUT_CANON`)과는 표 기준으로 대조했고 acceptance 는 래퍼가 제외해 미실행이라 canon 일치는 메인이 acceptance 명령으로 확인 필요. V5 의 렌더 순서 항목(widget)은 batch 7 몫 | skip: 시그니처 변경 없음. 스텁이 채워진 것뿐이라 export 이름·타입이 같다. graphify 는 worktree 에서 hook 이 막아 못 썼다 | year-deep 대상 줄의 `Number(periodKey)}년` 을 `periodKey}` 로 바꾸자 messages.test.ts 2건(올해 열한 칸, 연도 키를 바꿔 넣는 건)이 `2026` 과 `2026년` 차이로 실패(red, gate_verify red). 원복 뒤 green | - 테스트: apps/web/components/fortune-calendar/__tests__/messages.test.ts ← V5 — 케이스 4개 / 경계값 1(월 한 자리 월요일 키)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 나머지 3개는 V5 가 요구한 세 상품 열한 칸 고정과 연도 키 반영(연도 쪽 판정은 `Number(periodKey)` 변환)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V5 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V4(batch 6 몫: 표면 목록 구성·대조군 1건·표면 금지 표현 0건, 출력 줄 `금지 표현 일치: 0`) 충족 · unit apps/web/server/fortune-calendar/lotto-copy.test.ts. gate_verify.sh green(install·test·typecheck·lint·build 5건). V4 의 TC-083(integration)은 래퍼가 acceptance 를 제외해 직접 한 줄로 돌렸다. 표면 포함·대조군 1건·표면 0건 단언은 통과했고 "그려진 글" 단언(결제 화면 렌더에 `description` 이 든다)에서 `screenHasDescription: false` 로 멈췄다. 이 단언은 `periodCheckoutScreenElement` 스텁(batch 7)이 채워져야 통과하므로 batch 7 몫이다. satisfied: not-yet (TC-083 전체는 batch 7 뒤 확인) | skip: 새 export 는 없고 스텁 `lottoCopySurfaces`·`countBannedMatches` 와 `ADVICE_BANNED_PHRASES_KO` 를 채웠다. 시그니처 변경 없음. graphify 는 worktree 에서 hook 이 막아 못 썼다 | `countBannedMatches` 의 `new Set(phrases)` 를 `[...phrases]` 로 바꾸자 "같은 낱말이 목록에 두 번 들어 있어도 한 번만 센다" 가 2건을 받아 실패(red, gate_verify red). 원복 뒤 green | - 테스트: apps/web/server/fortune-calendar/lotto-copy.test.ts ← V4 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(빈 목록)·화면 동작 0. 나머지 6개는 V4 가 요구한 표면 구성 2·대조군 1·0건 1과 낱말 중복 정리 1·낱말 둘 일치 1<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V4 대응. 모킹 0<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V5(batch 7 몫: 렌더 순서·금액 줄·대상 줄·hidden 0·data-* 0·체크해야 버튼이 켜짐) 충족 · widget apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx. V2(TC-014) 충족 · integration date-course.test.ts 직접 실행 통과. V4(TC-083) 충족 · integration lotto-copy-ban.test.ts 직접 실행 통과(batch 6 에서 멈췄던 "그려진 글" 단언 포함). 결제 화면 인수 checkout-screens.test.tsx(TC-006)는 이 batch 에서 돌려 본 참고 기록일 뿐 이 task 의 V 로 세지 않는다(그룹 결제 화면이 서야 끝나는 TASK-16 의 V, N절). gate_verify.sh green(5건). 기존 checkout-wiring·checkout-initial-phase·premium-screens 시험은 게이트의 test 단계에서 그대로 통과 | `CheckoutForm` 호출부 `Paywall` 1곳(graphify get_neighbors). 선택 prop `period` 추가와 `product` 타입을 `{ id, priceLabel }` 로 넓힘(Product 는 그대로 대입 가능). caller 5 이하라 호환 주석 불필요, `period` 없으면 출력 같음 | 기간 상품 분기의 숨은 입력 가드(`!period &&`)를 `(period ?? true) &&` 로 바꾸자 "숨은 입력이 없다" 2건(week-deep·year-deep)이 3개를 받아 실패(red). 원복 뒤 green | - 테스트: apps/web/components/fortune-calendar/__tests__/period-checkout-screen.test.tsx ← V5 — 케이스 14개 / 경계값 0·단위 변환 0·판정 순서 2(문서 순서 it.each)·null 빈값 0·화면 동작 12(금액 줄·대상 줄·형제 위치·숨은 입력·data-* 각 2, 체크 전후 버튼 2)<br>- 테스트 이름: 제목 8개(it.each 포함) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개, it.each 전개로 케이스 14개. 상품마다 Key 접두(02·04)와 대상 줄이 달라 두 상품씩 유지, 모두 V5 대응<br>- 모킹: `next/navigation` 의 `useSearchParams`·`@/app/actions` 2개(환경 대역, 상한 3 미만)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V7(batch 8 몫: install·test·typecheck·lint·build 5건 종료 코드 0, build 에서 route 둘이 섬) 충족 · static gate_verify.sh green. V1(TC-004 week-leak-guard)·V2(TC-014 date-course)·V3(TC-017 week-duplicate-start)·V4(TC-083 lotto-copy-ban)·TC-006 일부(checkout-screens.test.tsx) 충족 · integration 각각 한 줄로 직접 실행해 통과. 궁합 페이지 buyHref 가 periodCheckoutPath 호출로 바뀜 | skip: export 심볼 변경 없음. 새 page 둘은 기본 export 뿐이고 궁합 페이지는 내부 상수 한 줄을 기존 export 호출로 바꿨다. graphify 는 worktree 에서 hook 이 막아 못 썼다 | 해당 없음: route 배선만 있고 새 판정 로직이 없다(판정은 canShowPeriodCheckout 단위 시험이 이미 지킴) | - 테스트: 없음 — 이 batch 는 판정을 새로 쓰지 않고 batch 3 의 `canShowPeriodCheckout` 과 batch 7 의 `PeriodCheckoutSection` 을 page 에서 부르기만 한다. 증거는 build 의 route 생성과 인수 테스트 다섯<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 보강 | V1·V6 보강(결제 복귀 route 의 기간 상품 갈래 `periodReturn` 단위 시험 추가) 충족 · unit `apps/web/server/fortune-calendar/period-return-route.test.ts` 8건. gate_verify.sh green(install·test·typecheck·lint·build 5건). 프로덕션 코드 변경 없음 | skip: export 심볼 변경 없음(시험 파일만 추가) | route 의 `already_settled` 성공 조건 `purchase?.paymentKey === paymentId` 를 임시로 `true` 로 바꾸자 "저장된 결제 키가 요청의 결제 번호와 다르면 실패 주소로 보낸다" 한 건이 빨개졌다(실패 주소 대신 `/ko/match/m-1?paid=week:2026-10-12` 를 받음). 원복 뒤 green | - 테스트: `apps/web/server/fortune-calendar/period-return-route.test.ts` ← V6 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 1·화면 동작 2<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>- 모킹: 결제 어댑터 `live` ← V6(개발용 어댑터 거부), 구매 확인 ← V6(확인 호출 0회·결과별 분기), 시계 ← V6(지금 주 표지) (분기 판정이 route 안이라 추출 불가, 협력자 3개가 서로 다른 관측점)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 보강 2 | REQ-042 보강(PC 결제창에서 결제가 확인되면 산 기간 자리로 옮겨 감) 충족 · unit `apps/web/server/fortune-calendar/period-actions.test.ts` 3건 추가. `confirmPayment` 의 기간 갈래가 확인 성공 때 `{ redirectTo: periodReturnPath(...) }` 를 돌려주고 `CheckoutForm` 이 그 주소로 `window.location.assign` 한다. group-deep 은 그룹 판정이 필요해 TASK-16 몫으로 두고 `{}` 그대로. gate_verify.sh green(5건) | skip: `FormState` 에 선택 칸 `redirectTo` 하나를 더했고 기존 호출부(Paywall·결과 폼)는 이 칸을 읽지 않아 동작이 같다 | 반환 직전 조건 끝에 항상 참인 항을 더해 `{}` 를 돌려주게 하자 새 3건이 `expected {} to deeply equal { redirectTo }` 로 실패(red). 원복 뒤 green | - 테스트: `apps/web/server/fortune-calendar/period-actions.test.ts` ← REQ-042 — 케이스 3개 / 경계값 1(지난 주 열쇠면 `&week=` 가 붙음)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0. 나머지 2개는 week-deep·year-deep 의 지금 기간 주소<br>- 테스트 이름: 제목 1개(it.each 3행) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개<br>- 모킹: 기존 상한 예외에 결제 설정·시계 둘을 더함(승인 통과와 주 열쇠 고정용, 서버 액션 모듈 경계라 추출 불가)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 9 | V6(batch 9 몫: periodConfirmRedirect 가 지금·지난 기간에서 periodReturnPath 와 같은 값, route 303 Location 이 같은 값, luck-deep·match-deep 성공 반환값에 redirectTo 없음) 충족 · unit paid-marker.test.ts·period-return-route.test.ts·period-actions.test.ts. V7(batch 9 몫: redirectTo 면 assign 1회·router 0회, error 면 assign 0회) 충족 · widget CheckoutForm.redirect.test.tsx. V3(TC-017) integration 은 래퍼가 acceptance 를 제외해 단위로는 같은 함수 계약만 대조했고 인수 실행은 메인 몫. gate_verify.sh 결과는 최종 보고에 기록 | skip: export 추가 `periodConfirmRedirect`·타입 `PeriodConfirmPaymentActionResult` 뿐이고 기존 심볼 시그니처는 그대로다. graphify 는 worktree 에서 hook 이 막아 못 썼다 | 미실행: 래퍼 밖 테스트 러너 직접 실행이 허용되지 않아 되돌려 빨갛게 만드는 확인을 못 했다 | - 테스트: apps/web/server/fortune-calendar/paid-marker.test.ts ← V6 — 케이스 7개(it.each 4행 + 2 + 1) / 경계값 5(지금 기간과 지난 기간)·null 빈값 3(키 없음·기간 상품 아님·group-deep)·화면 동작 0. apps/web/server/fortune-calendar/period-return-route.test.ts ← V6 — 케이스 2개(지금 기간·지난 기간). apps/web/server/fortune-calendar/period-actions.test.ts ← V6 — 케이스 3개(luck-deep·match-deep 성공에 redirectTo 없음 2, 기간 상품 실패 꼴 1). apps/web/components/premium/__tests__/CheckoutForm.redirect.test.tsx ← V7 — 케이스 2개(redirectTo 면 assign 1회, error 면 assign 0회와 실패 안내)<br>- 테스트 이름: 제목 대조, TC 접두 없음, 걸린 것 없음<br>- 케이스 판단: 시나리오 = 케이스, 모두 V3·V6·V7 대응<br>- 모킹: 서버 액션·라우터 훅·포트원 SDK·location 대역(환경 대역, 위젯 시험의 상한 3), 기존 시험 모킹은 그대로<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 task 는 디자인/UI 명세 표를 가진다. task 본문에는 문구 표가 없고 정본이 `context/TASK-5.md` 02·04·08 3절 표다 (A10). 화면 요소 순서·Key·고지 구분은 brief 5.2·5.4·5.11 과 같다. 로또 금지 표현 확정 목록 (REQ-fortune-calendar-015)이 나오면 UXDR-0006 대로 화면 명세 표를 먼저 고친다. 이 목록 반영은 이 task 의 제외 범위다.
- TASK-8 (결과 페이지 올해 영역)의 `buyHref` 는 `periodCheckoutPath({ product: "year-deep", subjectId, locale })` 를 부른다. TASK-16 (그룹 상세)은 같은 함수의 group-deep 갈래와 결제 복귀 route 의 group-deep 분기와 `periodCheckoutScreenElement` 의 `cookieHeader` 판정과 그룹 결제 화면 `noindex` 를 붙인다.
- 인수 테스트 TC-006 (`test/acceptance/fortune-calendar/checkout-screens.test.tsx`)은 그룹 결제 화면이 서야 끝나므로 TASK-16 의 V 다. 이 task 의 `PeriodCheckoutBlock` 과 `periodCheckoutMessagesKo` 는 group-deep 도 이미 그린다.
- PR 본문에 적을 것은 넷이다. (가) 미결 표 첫 행의 포트원 두 성질 확인 기록 (원문 구절이나 시험 결제). (나) V4 의 `금지 표현 일치: 0` 줄과 대조군 1건. (다) A11·R4·R6 의 알려진 한계. (라) 모킹 상한 예외 사유 (`period-actions.test.ts`).
- `period-checkout.ts` 는 `server-only` 모듈 (`payment-requester.ts` 경유)을 끌어오므로 새 단위 테스트는 `start-purchase.test.ts` 처럼 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 를 건다.
