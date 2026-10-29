<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: global-launch
task-id: TASK-4
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 엑심베이 결제 확인을 결제 키 대조와 USD 199 상수 대조 뒤에만 하고 어긋난 결제는 결제 미확인으로 남겨 리포트 자리에 안내와 문의처를 보인다

## 판정 요약

- 만드는 것: 엑심베이 결제 확인 서버 함수(`checkEximbayPaid`·`settleEximbayPayment`)와 포트원 조회(`payment-lookup.ts`)를 채운다. 결제 확인 경로 셋(PC `confirmPayment`·모바일 복귀 route·웹훅)이 엑심베이 구매에서 모두 이 함수를 거치게 한다. 어긋난 결제는 `settleFailure` 만 남겨 리포트 자리에 `unconfirmed` 갈래(제목 + 결제 미확인 안내 + 문의처)를 그린다. 국내 채널 경로는 손대지 않는다.
- 지금 판정할 것:
  1. 웹훅은 결제 번호만 들고 온다. 엑심베이 결제창 `customData` 는 빈 문자열이라(`checkout-params.ts`) 구매를 찾을 길이 없다. task 범위에 없는 `PurchaseStore.findByPaymentKey` 를 더해야 한다(TASK-2 가 만든 인터페이스에 메서드 하나와 구현 셋). 기본값은 더한다(batch 2). 반대면 웹훅 경로가 V3 를 받지 못한다.
  2. task 범위 밖이지만 막지 않으면 결제 우회가 된다. 엑심베이 결제 시작은 결제 확인 전 행(`settled = 0`·결제 키 있음)을 미리 만든다. 옛 렌더 판정 `legacyBodyOpen`(`legacy-body-gate.ts:19`)은 `unchanged` 이면서 `settled` 가 거짓이면 무료 기간 기록으로 보고 본문을 그린다. 옛 저장소 `findPurchase`(`lib/db/d1.ts:154`)는 `pay_channel` 을 거르지 않는다. 그래서 결제 전 엑심베이 행이 결과·궁합 페이지의 옛 본문을 열 수 있어 보인다(코드 읽기로만 확인했고 실행은 안 했다). TC-045 는 국내 결제 시작 행과 Key 집합이 같은지만 보므로 이 문제를 잡지 못한다. 이 plan 은 고치지 않는다(범위 밖 기본값). 고치려면 이 task 에 batch 를 더하거나 별도 task 를 만든다.
  3. brief 「UX 요지」와 다르게 가는 곳은 없다. UX-global-launch-02·03 `unconfirmed` 와 UXDR-0014 2절의 문구·배치·`role="status"`·버튼 없음을 그대로 따른다. 사전 자리는 brief 가 "ko·en 사전" 이라고만 적었다. 그래서 `errors.payFailed` 가 있는 `apps/web/i18n/{ko,en}/ui.json` 의 새 키 `unconfirmed` 로 정했다. 맞는지는 승인 때 확인한다.
- 남은 위험: 위 2번의 결제 전 본문 노출. 판정 1이 "더하지 않는다" 로 나오면 V3 첫 단위 테스트가 성립하지 않는다. TC-045 의 en 제목 한글 0 단언은 TASK-7 이 끝나야 green 이고 TC-046 의 `GLOBAL.en.json` 단언은 TASK-8 이 끝나야 green 이다. 이 task 에서는 그 두 단언이 실패로 남을 수 있다(V2 가 허용). `PaidPayment` 에는 취소 금액이 없어 부분 취소를 `status` 로만 거른다(5절). graphify 는 worktree 에서 hook 이 막아 fan-in 을 Grep 으로 셌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `PurchaseStore.findByPaymentKey` 를 이 task 에서 더해도 되는가 | 승인자 | 승인하면 batch 2 를 진행한다. 반대면 batch 4 를 TASK-2 후속으로 넘기고 V3 첫 항목을 범위에서 뺀다 |
| 결제 전 엑심베이 행이 옛 렌더로 본문을 여는 경로(`legacyBodyOpen`)를 막을 task | 승인자 | 이 task 에 batch 추가·별도 task·현 상태 수용 중 하나를 정한다 |
| 문구 사전 위치 `i18n/{ko,en}/ui.json` 의 `unconfirmed` 키 | 승인자 | 맞으면 그대로 간다. 다른 자리면 batch 7 의 json 두 파일만 바뀐다 |

## 1. 가정·전제

- A1: 구매 기록 칸·저장소 메서드(`markSettled`·`markSettleFailed`·`findById`·`findBySubject`)·`channel.ts` 의 `fromPortOneAmount`·`sale-offer.ts` 의 `USD_PRICE_MINOR`(199)·`eximbay-fixtures.ts`·`memory-purchase-store` 는 TASK-2·3 이 base 에 이미 넣었다. 읽어서 확인했다. `eximbay-fixtures.ts` 는 ADR-0013 6절 값 그대로다(`payChannel 'eximbay'`·`currency 'USD'`·`amount 199`·`paymentKey` 기본 `pay-<id>`·`createFakePaymentLookup` 의 `calls`).
- A2: 지금 몸체가 스텁인 파일은 `payment-lookup.ts`(`getPaymentLookup` 이 늘 null)·`settle-eximbay.ts`(`checkEximbayPaid` 가 늘 `amount_mismatch`)·`report-view.ts` 의 `unconfirmed` 갈래(내지 않음)·`unconfirmed-messages.ts`(빈 문자열)·`refund-contact.ts`(빈 문자열)·`UnconfirmedPaymentNotice.tsx`(빈 조각)·`ux-key.ts`(`uxKeyGL` 빈 문자열)·`ReportArea.tsx` 의 `unconfirmed` 분기(빈 조각)다. 읽어서 확인했다. `ux-key.ts` 의 `offerScreenOf` 도 스텁이고 호출처가 없다(Grep). task 범위 목록에 `ux-key.ts` 가 있으므로 `uxKeyGL` 과 함께 채운다.
- A3: 결제 확인 경로는 셋이다. (1) `app/actions.ts` `confirmPayment` → `paymentAdapter().confirm`. (2) 모바일 복귀 `app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` → 같은 `adapter.confirm`. (3) 웹훅 `lib/payment/webhookOutcome.ts` → `settlePayment`. 앞의 둘은 `lib/payment/confirm.ts` 의 `confirmPortonePayment` 를 거쳐 `settlePayment` 로 가서 옛 저장소(`lib/db`)에 `settled = true` 를 쓴다. 엑심베이 구매는 이 길을 타면 안 된다. 옛 길은 `verifyPayment` 가 통화 `KRW`·국내 채널 키·`customData` 를 요구해 USD 엑심베이 결제를 거절한다. 이것은 방어선일 뿐이라 거기에 기대지 않고 앞에서 갈라낸다.
- A4: 앞의 둘은 한 함수로 묶는다. 새 `server/payment/confirm-checkout.ts` 의 `confirmCheckoutPayment` 가 `PurchaseStore.findBySubject(product, targetId)` 로 `payChannel` 을 본다. `'eximbay'` 면 `settleEximbayPayment` 를 부르고 아니면 `adapter.confirm` 을 그대로 부른다. ADR 6절은 `confirmPayment` 만 적었다. 복귀 route 도 같은 `adapter.confirm` 을 부르므로(`route.ts:72`) 한 곳만 고치면 모바일 결제가 대조를 건너뛴다. 기간 상품(week/year/group-deep)은 두 경로 모두 앞에서 이미 갈라지므로 건드리지 않는다.
- A5: 웹훅은 `fetchPayment` 가 결제를 이미 읽어 왔다. 엑심베이 갈래는 그 결제를 `PaidPayment` 로 바꿔 `lookup` 대역(`{ get: async () => paid }`)으로 넘긴다. 포트원을 두 번 부르지 않고 조회 실패의 재시도 규칙(`retryable` 이면 500)도 그대로 둔다. `webhookOutcome.ts` 와 `confirm-checkout.ts` 는 `settle-eximbay` 를 동적 `import()` 로 부른다. `actions.ts` 가 `server-only` 모듈을 갈래 안에서 불러오는 것과 같은 이유다. 기존 `lib/__tests__/paymentWebhookOutcome.test.ts` 가 `server-only` 를 끌어오지 않게 한다.
- A6: 취소·부분 취소 웹훅(`payload.kind !== "paid"`)은 옛 `markPurchaseRefunded(paymentId)` 가 결제 아이디로 행을 찾으므로 채널과 무관하게 돈다. 엑심베이 환불 취소 요청은 이 task 범위가 아니다. 건드리지 않는다.
- A7: 문의처 값은 `CONTACT_EMAIL`(`apps/web/lib/legal.ts:38`·`contact@crossfate.app`)이다. `KR.ko.json` 환불 정책의 문의 문장은 `문의 메일({email})` 자리표시자를 쓰고 거기에 이 값이 들어간다(`KR.ko.json:82`). TC-046 의 "본문에 값이나 `{email}` 이 있고 `CONTACT_EMAIL` 이 값과 같다" 분기가 성립한다. 한글이 없으므로 TASK-0a blocker 조건(ADR-0013 3절)에 해당하지 않는다. `GLOBAL.en.json` 은 아직 없다(Glob 0건·TASK-8).
- A8: 새 화면을 띄우는 task 가 아니다. 리포트 자리(`report_area`) 안의 갈래 하나를 바꾼다. 컨테이너 대안 검토는 해당 없다.
- A9: 결제 미확인 리포트 자리에는 결제 다시 하기 버튼과 구매 버튼을 두지 않는다(UXDR-0014 2절·task N절). 열어보기 서버 판정(`markOpened` 의 `not_confirmed`)은 결제 확인 전이라 그대로 막는다.

## 2. 영향 파일

실재를 Read·Grep·Glob 으로 확인한 경로만 적었다. 신규 파일은 같은 폴더 형제 파일의 실재로 위치를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/payment/payment-lookup.ts` | 수정 | 스텁 `getPaymentLookup` 을 포트원 조회 구현으로 교체한다. `toPaidPayment`(`PortonePayment` → `PaidPayment`)와 `createPortOneLookup(apiSecret, fetchImpl?)` 를 추가한다 | read |
| `apps/web/server/payment/settle-eximbay.ts` | 수정 | `checkEximbayPaid`·`settleEximbayPayment` 몸체 | read |
| `apps/web/server/payment/__tests__/settle-eximbay.test.ts` | 신규 | 대조 다섯 값·판정 순서·조회 0회·쓰기 조건 | qmd |
| `apps/web/server/payment/__tests__/payment-lookup.test.ts` | 신규 | 상태·통화·금액 매핑과 결제 번호 불일치·조회 실패의 null | qmd |
| `apps/web/server/purchases/purchase-store.ts` | 수정 | `findByPaymentKey` 인터페이스 추가 | read |
| `apps/web/server/purchases/d1-purchase-store.ts` | 수정 | `findByPaymentKey` D1 구현 | read |
| `apps/web/server/purchases/file-purchase-store.ts` | 수정 | 같은 메서드의 파일 구현 | read |
| `apps/web/server/purchases/memory-purchase-store.ts` | 수정 | 같은 메서드의 메모리 구현 | read |
| `apps/web/server/purchases/__tests__/support/settle-cases.ts` | 수정 | 세 구현이 공유하는 케이스(`registerSettleCases`)에 `findByPaymentKey` 추가 | read |
| `apps/web/server/payment/confirm-checkout.ts` | 신규 | PC·모바일 복귀가 공유하는 채널 갈래 | read |
| `apps/web/server/payment/__tests__/confirm-checkout.test.ts` | 신규 | 엑심베이는 `settleEximbayPayment` 로 가고 국내는 `adapter.confirm` 그대로 | qmd |
| `apps/web/app/actions.ts` | 수정 | `confirmPayment` 의 `paymentAdapter().confirm`(257행)을 `confirmCheckoutPayment` 로 바꾼다 | read |
| `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | 수정 | `adapter.confirm`(72행)을 `confirmCheckoutPayment` 로 바꾼다 | read |
| `apps/web/lib/payment/webhookOutcome.ts` | 수정 | `paid` 웹훅에서 결제 키로 구매를 찾아 엑심베이면 `settleEximbayPayment` 로 보낸다 | read |
| `apps/web/app/api/payment/webhook/route.ts` | 수정 | `purchaseStore: getPurchaseStore()` 를 넘긴다 | read |
| `apps/web/lib/__tests__/paymentWebhookOutcome.test.ts` | 수정 | 엑심베이 (0.99, USD) → `amount_mismatch` 와 국내 결제 불변 케이스 추가 | read |
| `apps/web/server/open-step/report-view.ts` | 수정 | `isUnconfirmedPurchase` 와 `unconfirmed` 갈래. 제목은 `loadReportOutline(…, locale)` | read |
| `apps/web/server/open-step/legacy-body-gate.ts` | 수정 | `matchOgReveal` 이 `unconfirmed` 를 `none`(unchanged 와 같음)으로 돌린다 | read |
| `apps/web/server/open-step/__tests__/report-view.test.ts` | 수정 | 갈래 판정 케이스 | read |
| `apps/web/server/open-step/__tests__/legacy-body-gate.test.ts` | 수정 | `matchOgReveal` 의 `unconfirmed` 케이스 | read |
| `apps/web/i18n/legal/refund-contact.ts` | 수정 | `getRefundContact()` 가 `CONTACT_EMAIL` 을 돌려준다 | read |
| `apps/web/components/global-launch/ux-key.ts` | 수정 | `uxKeyGL`·`offerScreenOf` 몸체 | read |
| `apps/web/components/global-launch/__tests__/ux-key.test.ts` | 신규 | Key 문자열 | qmd |
| `apps/web/components/global-launch/unconfirmed-messages.ts` | 수정 | 상수와 `getUnconfirmedMessages` | read |
| `apps/web/i18n/ko/ui.json` | 수정 | `unconfirmed` 키(ko 값) | read |
| `apps/web/i18n/en/ui.json` | 수정 | `unconfirmed` 키(en 값) | read |
| `apps/web/components/global-launch/__tests__/unconfirmed-messages.test.ts` | 신규 | 상수·사전·함수 값이 UXDR-0014 원문과 글자 그대로 같다 | qmd |
| `apps/web/components/global-launch/UnconfirmedPaymentNotice.tsx` | 수정 | 안내(`role="status"`)와 문의처 두 요소 | read |
| `apps/web/components/open-step/ReportArea.tsx` | 수정 | `unconfirmed` 에서 `report_area` > `report_title` + 안내를 그린다 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `getReportView(…, undefined, locale)` 와 `ReportArea` 의 `unconfirmedMessages` | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 같은 변경(110행·316행) | read |
| `apps/web/components/global-launch/__tests__/unconfirmed-notice.test.tsx` | 신규 | 안내·문의처 렌더와 `ReportArea` `unconfirmed` 의 요소 목록 | qmd |

확인만 하고 고치지 않는 파일: `apps/web/server/purchases/__tests__/eximbay-fixtures.ts`(값이 TASK-0a 그대로임을 읽어 확인했다)·`apps/web/components/global-launch/__tests__/sale-screens.tsx`·`apps/web/components/open-step/notice-style.ts`(`NOTICE_BOX_CLASS` 재사용)·`apps/web/lib/payment/{verify,confirm,settle,portoneClient}.ts`·`apps/web/server/payment/channel.ts`·`apps/web/server/global-launch/sale-offer.ts`.

**손대지 말 것**: 국내 결제 확인과 웹훅(`lib/payment/confirm.ts`·`settle.ts`·`verify.ts`와 `paymentWebhook*.test.ts`·`paymentConfirm.test.ts` 기대값). 열어보기 판정(`markOpened` 의 `not_confirmed`·`explainOpenMiss`). 두 opengraph 이미지 렌더(`result/[id]/opengraph-image.tsx` 는 `getReportView` 를 부르지 않아 건드리지 않고 `match/[id]/opengraph-image.tsx` 는 `matchOgReveal` 결과만 바뀐다). 공통 영어 환불 정책 본문(TASK-8). 리포트 원천 영어(TASK-7). 국내 금액 대조 규칙. 결제 미확인 구매의 환불. 옛 `legacyBodyOpen`(판정 요약 2번).

### `settled = 1` 쓰는 곳 표 (V3)

대상 명령은 `rg -n "settled = 1|settled=1|markSettled|settlePayment\(" apps/web --glob '!**/__tests__/**'` 다. rg 는 hook 이 막아 Grep 도구로 같은 패턴을 `apps/web` 에 돌렸다(`node_modules`·`.next`·`*.test.ts` 제외). 아래는 그 출력 자리와 패턴에 안 걸리지만 `settled` 를 실제로 쓰는 옛 저장소 sink 를 함께 적은 표다. PR 본문에는 워커가 실제 `rg` 출력을 다시 붙인다.

| 자리 | 하는 일 | 엑심베이 갈래 처리 |
|---|---|---|
| `server/purchases/d1-purchase-store.ts:238,241` `markSettled` (실제 Grep: 호출처는 `settle-eximbay.ts:75` 하나) | `settled = 1` 갱신(조건에 `payment_id`·`settled = 0`·`pay_channel = 'eximbay'`) | `settleEximbayPayment` 4) 만 부른다. 엑심베이 sink 다 |
| `server/purchases/memory-purchase-store.ts:291`·`file-purchase-store.ts:291` `markSettled` | 같은 메서드의 두 구현 | 같다. `settle-cases.ts` 가 세 구현에 같은 케이스를 건다 |
| `server/purchases/purchase-store.ts:156` `markSettled` 시그니처 | 인터페이스 | 인자 `channel: "eximbay"` 로 국내를 타입에서 막는다 |
| `server/purchases/d1-purchase-store.ts:291` `settlePeriodPurchase` | 기간 상품 `settled = 1` | 기간 상품만 부른다. `resolveSaleOffer` 는 `PremiumProduct` 만 받아 엑심베이 제안이 없다. 거치지 않는다(해당 없음). 이 갱신은 `pay_channel` 을 안 보므로 5절에 적는다 |
| `lib/payment/settle.ts:44` `settlePayment` | 옛 저장소 `recordPurchase(…, true)` 로 `settled` 기록 | 국내 전용이다. 호출처 둘이 엑심베이를 앞에서 갈라낸다(아래 두 행) |
| `lib/payment/confirm.ts:77` `confirmPortonePayment` 안 `settlePayment` | PC·모바일 복귀의 국내 확인 | `confirmCheckoutPayment` 가 엑심베이를 먼저 갈라 `settleEximbayPayment` 로 보낸다. 엑심베이는 이 함수에 닿지 않는다 |
| `lib/payment/webhookOutcome.ts:130` `settlePayment` (batch 4 뒤 실제 Grep 결과) | 웹훅의 국내 확인 | `paid` 분기에서 `verifyPayment` 앞(약 103행)에 엑심베이 갈래를 두었고 `settleEximbayPayment` 를 거친다. 엑심베이는 여기에 닿지 않고 200 으로 끝난다 |
| `lib/purchase.ts:177` `confirmPortonePayment` 호출 | `portoneAdapter.confirm` | 건드리지 않는다. 엑심베이가 아닐 때만 `confirmCheckoutPayment` 에서 `adapter.confirm` 으로 온다 |
| `lib/purchase.ts:126` `devAdapter.confirm` → `recordPurchase(…, false)` | 개발용·`settled` 거짓 | 해당 없음(`settled = 1` 아님) |
| `lib/unlock.ts:73` `adapter.confirm` | 개발용 즉시 열기(`paymentId` 없음) | 해당 없음. 엑심베이는 `startCheckout` 갈래만 탄다 |
| `server/purchases/d1-purchase-store.ts:136,154,186`·`scripts/ops/ops-store.ts:45`·`server/purchases/count-by-channel.ts:23` 의 `settled = 1` | `where` 조건·읽기 | 쓰기 아님 |
| `server/fortune-calendar/*`(`payment-requester.ts`·`start-purchase.ts`·`period-checkout.ts`) | 주석 또는 기간 상품 확인 | 기간 상품 전용. 해당 없음 |

## 3. Commit 로드맵

각 batch 는 1 책임에 파일 5개 이하와 diff 200줄 이하다. 앞 batch 는 뒤 batch 없이도 `typecheck`·`test` 가 통과해야 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 엑심베이 결제 조회와 대조·결제 확인 함수 | `server/payment/payment-lookup.ts`·`server/payment/settle-eximbay.ts`·`server/payment/__tests__/settle-eximbay.test.ts`·`server/payment/__tests__/payment-lookup.test.ts` | 새 테스트 두 파일(대조 경계값·단위 변환·판정 순서). `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(013\|015)"` |
| 2 | 구매 저장소에 결제 키로 찾는 메서드 | `server/purchases/purchase-store.ts`·`d1-purchase-store.ts`·`file-purchase-store.ts`·`memory-purchase-store.ts`·`server/purchases/__tests__/support/settle-cases.ts` | `settle-cases.ts` 의 공유 케이스(d1·file·memory 세 구현 모두) |
| 3 | PC 결제 확인과 모바일 복귀를 엑심베이 갈래로 연결 | `server/payment/confirm-checkout.ts`·`server/payment/__tests__/confirm-checkout.test.ts`·`app/actions.ts`·`app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | `confirm-checkout.test.ts`(판정 순서: 엑심베이·국내·구매 없음). 기존 `lib/__tests__/paymentConfirm.test.ts` 통과 |
| 4 | 웹훅을 엑심베이 갈래로 연결 | `lib/payment/webhookOutcome.ts`·`app/api/payment/webhook/route.ts`·`lib/__tests__/paymentWebhookOutcome.test.ts` | 같은 테스트 파일에 (0.99, USD) → `settleFailure 'amount_mismatch'`·국내 결제 불변·결제 키 없는 웹훅은 국내 길 |
| 5 | 결제 미확인 읽기 갈래 | `server/open-step/report-view.ts`·`server/open-step/legacy-body-gate.ts`·`server/open-step/__tests__/report-view.test.ts`·`server/open-step/__tests__/legacy-body-gate.test.ts` | 두 테스트 파일(판정 순서·null 빈값: 결제 전 엑심베이의 `settleFailure` 유무·국내·환불·결제 확인됨). TC-046 의 `getReportView` 단언 |
| 6 | 문의처 값과 Key 이름 | `i18n/legal/refund-contact.ts`·`components/global-launch/ux-key.ts`·`components/global-launch/__tests__/ux-key.test.ts` | `ux-key.test.ts`. TC-046 의 `getRefundContact` 단언 |
| 7 | 결제 미확인 문구와 사전 | `components/global-launch/unconfirmed-messages.ts`·`i18n/ko/ui.json`·`i18n/en/ui.json`·`components/global-launch/__tests__/unconfirmed-messages.test.ts` | 새 테스트(상수·사전·함수가 UXDR-0014 원문과 글자 그대로). `message-keys` 인수 테스트의 `UNCONFIRMED_MESSAGES_*` 단언 |
| 8 | 리포트 자리 안내·문의처 표시와 페이지 연결 | `components/global-launch/UnconfirmedPaymentNotice.tsx`·`components/open-step/ReportArea.tsx`·`app/[locale]/result/[id]/page.tsx`·`app/[locale]/match/[id]/page.tsx`·`components/global-launch/__tests__/unconfirmed-notice.test.tsx` | 새 테스트(요소 목록·순서·`role`·버튼 없음). `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(013\|014\|015\|045\|046)"` |

batch 상세(워커가 따른다)

**Batch 1**
- `toPaidPayment(payment: PortonePayment, paymentId: string): PaidPayment | null`. `payment.id !== paymentId` 이거나 `amount.total` 이 숫자가 아니거나 `currency` 가 문자열이 아니면 null 이다. `status` 는 `PAID`·`FAILED`·`CANCELLED`·`READY` 면 그 값을 쓰고 나머지(`PARTIAL_CANCELLED`·`PAY_PENDING` 등)는 `OTHER` 로 내린다. `currency` 는 대소문자를 바꾸지 않고 그대로 싣는다.
- `createPortOneLookup(apiSecret, fetchImpl?)` 는 `fetchPayment` 를 부른다. `ok` 면 `toPaidPayment` 결과를 내고 아니면 null 이다. `getPaymentLookup()` 은 `readPaymentConfig()` 가 `portone` 모드일 때 이 구현을 쓰고 아니면 기존처럼 `{ get: async () => null }` 이다.
- `checkEximbayPaid`. `paid.currency !== "USD"` 면 `currency_mismatch`(금액이 맞아도). 아니고 `fromPortOneAmount("USD", paid.total) !== USD_PRICE_MINOR` 면 `amount_mismatch`. 아니면 `match`. 비교 값은 구매 기록이 아니라 상수다(task N절).
- `settleEximbayPayment` 순서.
  - (a) `store.findById` 가 null 이면 `not_found`. `payChannel !== 'eximbay'` 면 `not_eximbay`.
  - (b) `paymentId !== record.paymentKey` 면 `payment_mismatch`. 조회 호출은 0회다.
  - (c) `record.paymentConfirmedAt !== null` 이면 `already_settled`. 조회 호출은 0회다.
  - (d) `lookup.get` 이 null 이거나 `status !== 'PAID'` 면 `not_paid`. 저장소에 쓰지 않는다.
  - (e) `checkEximbayPaid` 가 `match` 면 `markSettled(purchaseId, paymentId, clock.now(), 'eximbay')` 를 부른다. `settled` 면 `{ status: 'settled', paidAt }` 을 낸다. `not_settled` 면 reason 을 같은 이름 code 로 옮기되 `wrong_channel` 은 `not_eximbay` 로 옮긴다.
  - (f) 불일치면 `markSettleFailed(purchaseId, paymentId, code, clock.now())` 를 한 번 부른 뒤 그 code 로 rejected 를 낸다. `not_recorded` 의 reason 도 (e)와 같은 규칙으로 옮긴다.
  - deps 를 빼면 `getPurchaseStore()`·`getPaymentLookup()`·`systemClock` 을 쓴다.
- (c) 는 ADR-0013 2절 번호 매김에 없는 단축이다. TC-014 의 "A 에 한 번 더 부름" 이 내는 `already_settled` 와 같은 결과를 내고 포트원 조회만 줄인다. TC-046 의 Z(결제 확인 전이고 `settleFailure` 있음) 둘째 호출은 (c) 에 걸리지 않고 (d) 로 간다.

**Batch 2**
- `findByPaymentKey(paymentKey: string): Promise<PurchaseRecord | null>`. D1 은 `select ${PURCHASE_COLUMNS} from purchases where payment_id = ?1` 한 문장이다. `payment_id` 유일 색인은 이관 `0003_purchase_payment_unique.sql` 에 있다고 ADR 이 적었다. 워커는 `apps/web/migrations/` 에서 파일명을 확인하고 없으면 판정 요약으로 되돌린다. 파일·메모리 구현은 `await` 없이 한 번에 읽는다. 파일·D1 두 구현이 함께 지킨다는 AGENTS.md 규칙을 따른다.

**Batch 3**
- `confirmCheckoutPayment(input: { productId: ProductId; targetId: string; paymentId: string }, deps?: { store?: PurchaseStore; settle?: typeof settleEximbayPayment; adapter?: () => PaymentAdapter }): Promise<ConfirmResult>`. 상품이 `luck-deep`·`match-deep` 이고 `findBySubject` 가 `payChannel === 'eximbay'` 행을 주면 `settleEximbayPayment({ purchaseId: record.id, paymentId })` 를 부른다. 결과 `settled`·`already_settled` 는 `{ ok: true }` 로 옮기고 나머지는 `{ ok: false, retryable: false }` 로 옮긴다. 그 밖의 경우는 `(deps.adapter ?? paymentAdapter)().confirm({ productId, targetId, paymentId })` 를 그대로 돌려준다. `settle-eximbay` 는 동적 `import()` 로 부른다.
- `confirmPayment` 는 `findProduct` 뒤의 `paymentAdapter().confirm` 을 이 함수로 바꾼다. 실패 응답(`payFailed`)과 `revalidatePath("/")` 는 그대로다.
- 복귀 route 는 `adapter.live` 확인(`!adapter.live` 면 failed)을 그대로 두고 `adapter.confirm` 호출만 바꾼다.

**Batch 4**
- `WebhookInput` 에 선택 칸 `purchaseStore?: PurchaseStore` 를 더한다. `fetched.ok` 이고 `payload.kind === "paid"` 인 지점에서 `purchaseStore` 가 있으면 `findByPaymentKey(paymentId)` 를 부른다. 결과가 `payChannel === 'eximbay'` 이면 `toPaidPayment(fetched.payment, paymentId)` 를 `lookup` 대역으로 쓰고 `clock = { now: () => new Date(input.nowSeconds * 1000) }` 로 `settleEximbayPayment` 를 부른다. `rejected` 는 결제 번호와 code 만 `console.error` 한 줄로 남기고(구매자 정보 없음) 200 을 돌려준다. 결과가 null 이거나 국내 행이거나 `purchaseStore` 가 없으면 기존 `verifyPayment` 길 그대로 간다.
- 이 갈래의 rejected 는 포트원이 같은 웹훅을 다시 보내도 나아지지 않으므로 200 이다. 저장소 예외는 잡지 않아 500 이 되고 포트원이 다시 보낸다(기존 규칙과 같다).
- `route.ts` 는 `purchaseStore: getPurchaseStore()` 를 넘긴다.

**Batch 5**
- `isUnconfirmedPurchase(p: PurchaseRecord | null): boolean` 은 `p !== null && p.payChannel === 'eximbay' && p.paymentConfirmedAt === null && p.refundedAt === null && p.settleFailure !== null` 이다. `viewKindOf` 가 이것을 맨 앞에서 보고 `"unconfirmed"` 를 돌려준다. `getReportView` 는 `unconfirmed` 에서 `loadReportOutline(product, subjectId, locale)` 의 `title` 만 읽는다. `loadReportSections`·`loadMatchPaidItems` 는 부르지 않는다. `ReportUnavailableError` 는 기존처럼 `unchanged` 로 돌린다. 구현 전에 `viewKindOf` 의 호출처를 Grep 으로 확인한다(이 plan 을 쓸 때는 `report-view.ts` 와 테스트 안에서만 보였다).
- `matchOgReveal` 은 `view.kind === "unconfirmed"` 면 `"none"` 을 낸다. `matchPageMode` 는 `open_step` 그대로 둔다. `ReportArea` 가 그려야 하기 때문이다.

**Batch 6·7**
- `uxKeyGL(screen, element)` 는 `` `ux.global_launch.${screen}.${element}` `` 를 낸다. `offerScreenOf` 는 `luck-deep` 이면 `'02'` 를 `match-deep` 이면 `'03'` 을 낸다.
- `getRefundContact()` 는 `CONTACT_EMAIL`(`@/lib/legal`)을 낸다.
- 문구 값은 UXDR-0014 2절 원문과 글자 그대로다. 아래를 옮기고 요약하지 않는다.
  - en: `We couldn't confirm your payment. This isn't anything you did wrong. Contact us and we'll look into it for you.` 와 `Contact us:`
  - ko: `결제를 확인하지 못했어요. 손님 잘못이 아니에요. 문의하시면 확인해 드릴게요.` 와 `문의:`
- 값은 `ui.json` 의 `unconfirmed` 에 두고 상수(`UNCONFIRMED_MESSAGES_EN`·`UNCONFIRMED_MESSAGES_KO`)는 그 사전에서 읽는다. 다른 7개 로케일 사전은 건드리지 않는다. `getUnconfirmedMessages(locale)` 는 en 이면 EN 을 내고 그 밖은 KO 를 낸다(`messages.ts` 의 ko 대체와 같은 규칙). 사전 타입이 로케일 간 같은 키를 요구하면(`i18n/messages.ts` 의 `Messages` 타입) 그 타입에 맞춰 최소로 고친다. 그래도 안 되면 사전을 쓰지 않고 상수만 둔 뒤 판정 요약으로 되돌린다.

**Batch 8**
- `UnconfirmedPaymentNotice` 는 Fragment 두 요소다. 안내는 `div` 에 `role="status"`·`data-ux-key={uxKeyGL(screen,'unconfirmed_notice')}` 를 달고 글은 `messages.notice` 다. 문의처는 `p` 에 `data-ux-key={uxKeyGL(screen,'unconfirmed_contact')}` 를 달고 글은 `` `${messages.contactLabel} ${contact}` `` 다. 안내 칸은 기존 회색 바탕 `NOTICE_BOX_CLASS`(`components/open-step/notice-style.ts`)를 쓴다. 경고 색 띠는 쓰지 않는다.
- `ReportArea` 의 `unconfirmed` 는 `OpenStepReport` 와 같은 `report_area`(`uxKey(screenOf(product), 'report_area')`) 컨테이너 안에 `report_title`(`h2`·`view.title`)과 `UnconfirmedPaymentNotice` 만 둔다. `screen` 은 `offerScreenOf(view.product)` 다. `unconfirmedMessages` 기본값은 `UNCONFIRMED_MESSAGES_KO` 이고 `contact` 기본값은 `getRefundContact()` 다. 목차·열기 전 안내·누구나 열기 고지·열어보기 버튼·본문·구매 버튼·결제 다시 하기 버튼은 마크업에 없다.
- 두 페이지는 `getReportView(product, id, undefined, locale)` 로 `locale` 을 넘기고 `ReportArea` 에 `unconfirmedMessages={getUnconfirmedMessages(locale)}` 를 넘긴다. 나머지는 `reportView.kind !== "unchanged"` 분기가 이미 `unconfirmed` 를 `ReportArea` 로 보낸다.

## 4. 검증 매핑

마지막 열은 task 파일의 V 문구를 그대로 옮긴 인용이다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `settle-eximbay.test.ts`: (199,USD)는 match. (99,USD)는 amount_mismatch. (199,KRW)·(99,KRW)·(199,'usd')는 currency_mismatch. `paymentId !== paymentKey` 에서 `lookup.calls` 0회. 결제 완료 아님은 `not_paid` 이고 쓰기 없음. `payment-lookup.test.ts` 의 매핑 | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(013\|014\|015)"` 이 통과한다(대조 다섯 값, A 결제 확인·B·C `settleFailure` 와 `settleCheckedAt`, B·C 결과 페이지에 `open_button` 없음, `already_settled`, `payment_mismatch` 에서 조회 0회, `not_eximbay`·`not_found`, 저장소 `markSettled` 직접 호출의 `payment_mismatch`). <!-- style-exempt: V 원문 인용 --> |
| V1 | 1,2,5,8 | integration | `integration_test/acceptance/global-launch/eximbay-settle.test.ts` 의 TC-013·014·015. TC-014 의 B·C 결과 페이지 `open_button` 0 은 batch 5·8 이 끝나야 닿는다. 그 전 batch 에서는 TC-013·015 만 본다 | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(013\|014\|015)"` 이 통과한다(대조 다섯 값, A 결제 확인·B·C `settleFailure` 와 `settleCheckedAt`, B·C 결과 페이지에 `open_button` 없음, `already_settled`, `payment_mismatch` 에서 조회 0회, `not_eximbay`·`not_found`, 저장소 `markSettled` 직접 호출의 `payment_mismatch`). <!-- style-exempt: V 원문 인용 --> |
| V2 | 5,6,7,8 | integration | `eximbay-settle.test.ts` 의 TC-046(갈래 판정·`not_paid`·문구·문의처)과 `unconfirmed-report.test.ts` 의 TC-045(여덟 화면의 안내·문의처·`role`·금지 요소 없음·국내 결제 확인 전 구매와 같은 Key 집합). PR 본문에 `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(013\|014\|015\|045\|046)"` 결과 표를 붙인다. TC-045 의 en 제목 한글 0(TASK-7)과 TC-046 의 `GLOBAL.en.json` 포함(TASK-8)은 실패로 남아도 된다 | 같은 명령으로 TC-global-launch-045·046 을 돌린 결과 표가 PR 본문에 있고, 결제 미확인 갈래 판정·안내·문의처·`not_paid` 단언은 통과한다. TC-045 의 en 제목 한글 0 은 TASK-7, TC-046 의 `GLOBAL.en.json` 포함 단언은 TASK-8 이 끝나야 green 이라 그 두 단언만 실패로 남을 수 있다(pipeline 「뒤 task 와 나눈 TC」). <!-- style-exempt: V 원문 인용 --> |
| V2 | 5 | unit | `report-view.test.ts`: 엑심베이에 `settleFailure` 가 있고 결제 전이며 환불 아님이면 `unconfirmed`. `settleFailure` 없음(결과 전)·국내·환불됨·결제 확인됨은 기존 갈래. `loadReportSections` 호출 0. `legacy-body-gate.test.ts`: `matchOgReveal(unconfirmed)` 는 `none` | 같은 명령으로 TC-global-launch-045·046 을 돌린 결과 표가 PR 본문에 있고, 결제 미확인 갈래 판정·안내·문의처·`not_paid` 단언은 통과한다. TC-045 의 en 제목 한글 0 은 TASK-7, TC-046 의 `GLOBAL.en.json` 포함 단언은 TASK-8 이 끝나야 green 이라 그 두 단언만 실패로 남을 수 있다(pipeline 「뒤 task 와 나눈 TC」). <!-- style-exempt: V 원문 인용 --> |
| V2 | 7,8 | widget | `unconfirmed-notice.test.tsx`: `ReportArea` 를 `unconfirmed` 뷰로 렌더하면 `report_area` 안에 `report_title`·`unconfirmed_notice`(`role="status"`)·`unconfirmed_contact` 가 이 순서로 있다. `open_button`·`toc`·`pre_open_notice`·`anyone_opens_notice`·`buy_button` 은 없다. luck-deep 은 `02`·match-deep 은 `03` Key. `unconfirmed-messages.test.ts` 는 값 비교다 | 같은 명령으로 TC-global-launch-045·046 을 돌린 결과 표가 PR 본문에 있고, 결제 미확인 갈래 판정·안내·문의처·`not_paid` 단언은 통과한다. TC-045 의 en 제목 한글 0 은 TASK-7, TC-046 의 `GLOBAL.en.json` 포함 단언은 TASK-8 이 끝나야 green 이라 그 두 단언만 실패로 남을 수 있다(pipeline 「뒤 task 와 나눈 TC」). <!-- style-exempt: V 원문 인용 --> |
| V3 | 4 | unit | `paymentWebhookOutcome.test.ts` 에 세 케이스를 더한다. (a) 엑심베이 구매에 웹훅이 (0.99, USD) 결제를 알리면 `processWebhook` 이 200 이고 행의 `paymentConfirmedAt` 은 null 이며 `settleFailure === 'amount_mismatch'` 다. (b) 국내 결제 웹훅은 이 에픽 전과 같은 기록 결과다(기존 케이스가 그대로 통과하고 `purchaseStore` 를 넘긴 변형도 같다). (c) 엑심베이 (1.99, USD) 는 결제 확인된다 | 웹훅 경로로 들어온 엑심베이 (0.99, USD) 결제가 결제 확인되지 않고 `settleFailure` 가 `'amount_mismatch'` 인 단위 테스트, 웹훅 경로의 국내 결제가 이 에픽 전과 같은 결과인 단위 테스트가 CIC-0001 테스트 명령에서 통과한다. `rg -n "settled = 1\|settled=1\|markSettled\|settlePayment\(" apps/web --glob '!**/__tests__/**'` 출력의 자리마다 엑심베이 갈래가 `settleEximbayPayment` 를 거치는지 적은 표가 PR 본문에 있다. <!-- style-exempt: V 원문 인용 --> |
| V3 | 3,4 | static | 명령은 `rg -n "settled = 1\|settled=1\|markSettled\|settlePayment\(" apps/web --glob '!**/__tests__/**'` 다. 출력을 2절 표와 한 줄씩 맞대어 PR 본문에 붙인다. 표에 없는 새 호출처가 하나라도 있으면 실패다. 보조로 `confirm-checkout.test.ts` 가 엑심베이 확인이 `settlePayment` 에 닿지 않음을 단언한다 | 웹훅 경로로 들어온 엑심베이 (0.99, USD) 결제가 결제 확인되지 않고 `settleFailure` 가 `'amount_mismatch'` 인 단위 테스트, 웹훅 경로의 국내 결제가 이 에픽 전과 같은 결과인 단위 테스트가 CIC-0001 테스트 명령에서 통과한다. `rg -n "settled = 1\|settled=1\|markSettled\|settlePayment\(" apps/web --glob '!**/__tests__/**'` 출력의 자리마다 엑심베이 갈래가 `settleEximbayPayment` 를 거치는지 적은 표가 PR 본문에 있다. <!-- style-exempt: V 원문 인용 --> |
| V4 | 1~8 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 한 줄이 CIC-0001 다섯 명령을 순서대로 돌리고 CIC-0002 명령으로 base 에서 통과하던 테스트를 비교한다. 각 batch 끝에 `corepack pnpm typecheck` 와 해당 테스트만 먼저 돌린다 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트(open-to-unlock 리포트 자리 TC 포함)가 하나도 실패하지 않는다. <!-- style-exempt: V 원문 인용 --> |

## 5. 리스크·트레이드오프

- 리스크(경로 누락): 결제 확인 경로가 셋인데 ADR 6절은 `confirmPayment` 만 적었다. 복귀 route 를 빼면 모바일 결제가 대조를 건너뛴다. 대응은 `confirmCheckoutPayment` 하나로 묶고 두 호출처를 같은 batch 에서 바꾸는 것이다. 세 경로가 모두 닫혔는지는 2절 표와 PR 본문 표로 보인다.
- 리스크(결제 전 본문 노출): 판정 요약 2번. 결제 전 엑심베이 행이 옛 렌더 본문을 열 수 있다. 이 task 는 고치지 않으며 승인자가 정한다.
- 리스크(기간 상품 갱신): `settlePeriodPurchase` 의 `update … where id = ?3 and settled = 0` 은 `pay_channel` 을 보지 않는다. 기간 상품은 엑심베이 제안이 없어 지금은 닿지 않는다. 호출처도 `period-checkout` 하나뿐이다. 이 task 에서 바꾸지 않고 기록만 한다.
- 리스크(부분 취소): `PaidPayment` 에는 취소 금액이 없다. `total` 이 199 USD 인 결제에서 일부가 취소됐어도 금액만 보면 `match` 다. 국내 `verifyPayment` 는 `paid`·`cancelled` 를 보지만 ADR-0013 시그니처가 `PaidPayment` 를 이 모양으로 고정했다. 대응은 시그니처를 바꾸지 않고 `toPaidPayment` 가 `PARTIAL_CANCELLED` 를 `OTHER` 로 내려 `not_paid` 가 되게 하는 것이다(batch 1 테스트에 넣는다). 전액 취소는 `CANCELLED` 라 `not_paid` 다.
- 리스크(공용 심볼 fan-in): graphify skip 사유는 worktree 에서 graphify MCP 를 hook 이 막아서다. Grep 으로 대신 셌다. `ReportView` 에 갈래를 더하는 영향은 `kind` 로 분기하는 곳 다섯이다. result 페이지(290·299행)·match 페이지(216·314행)·`ReportArea`·`legacy-body-gate.ts` 세 함수이며 모두 이 task 의 batch 가 다룬다. `getReportView` 호출처는 result·match 페이지·match opengraph·테스트이고 시그니처는 그대로다(기존 선택 인자 `locale` 을 쓰기 시작할 뿐이다). `PurchaseStore` 에 메서드를 더하는 영향은 구현 셋(d1·file·memory)과 인터페이스를 직접 구현하는 테스트 대역이다. 워커는 batch 2 에서 `typecheck` 로 구현처를 모두 찾아 같은 batch 에서 고친다. 대조군으로 호출된다고 아는 `findById` 를 같은 Grep 으로 돌려 구현·호출이 잡히는 것을 본 뒤에야 "없음" 을 믿는다.
- 리스크(`server-only` 전파): `lib/` 가 `server/` 를 정적으로 import 하면 기존 `lib/__tests__/*` 가 깨질 수 있다. 대응은 A5 의 동적 `import()` 다.
- 리스크(문구 충돌): 엑심베이 불일치에서 `confirmPayment` 가 `payFailed` 를 돌려주므로 결제 화면에는 기존 실패 문구(`We couldn't confirm your payment. If you were charged…`)가 먼저 보이고 결과 페이지로 돌아오면 `unconfirmed` 안내가 보인다. 두 문구의 뜻은 충돌하지 않는다.
- 트레이드오프: 웹훅이 읽은 결제를 `lookup` 대역으로 재사용해 `settleEximbayPayment` 의 모양을 그대로 쓴다. 대신 웹훅에서는 `toPaidPayment` 가 null 일 때만 조회 실패 경로(`get` 이 null)를 탄다.
- 분량: 결제 task 라 문서 분량 상한 예외 대상이다.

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
| 1 | V1 충족(unit) · server/payment/__tests__/settle-eximbay.test.ts, payment-lookup.test.ts 22건 통과. V1 integration(TC-013·015)은 인수 테스트라 게이트 밖이며 아래 notes 에 결과를 적음. V4 충족 · gate_verify green (checks=5) | skip: 공용 심볼 변경 없음. 스텁 `checkEximbayPaid`·`settleEximbayPayment`·`getPaymentLookup` 은 시그니처 그대로 몸체만 채움. `toPaidPayment`·`createPortOneLookup` 은 신규 export | 통화 검사를 빼면 통화 불일치 케이스 4건 실패, 결제 키 검사(payment_mismatch)를 빼면 조회 0회 단언 1건 실패. 원복 뒤 green | 테스트: server/payment/__tests__/settle-eximbay.test.ts ← V1 — 케이스 15개 / 경계값 2·단위 변환 0·판정 순서 8·null 빈값 2·화면 동작 0 (나머지 3개는 settled 정상·미확인 기록·재결제 복구 결과). server/payment/__tests__/payment-lookup.test.ts ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3·상태 매핑 2·통화 그대로 1·조회 결과 옮김 1<br>테스트 이름: 제목 22개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 22개 = 케이스 22개, 모두 V·결함 종류 대응. 모킹은 포트원 fetch 대역 1개(payment-lookup)와 가짜 조회 대역 1개(settle-eximbay)로 각 파일 3개 미만<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 의 선행 조건(웹훅이 결제 키로 구매를 찾는 길) 충족 · unit 세 구현 공유 케이스 settle-cases.ts(메모리·파일·D1 `findByPaymentKey` 2건씩). V4 충족 · gate_verify green. 마이그레이션 `0003_purchase_payment_unique.sql` 실재 확인 | caller 0 이었던 신규 메서드라 영향 없음. 인터페이스 구현체 셋(d1·file·memory)을 typecheck 로 확인(green). graphify skip: worktree 에서 MCP 가 막혀 Grep 으로 `findBySubject\|findById` 구현처 확인 | 메모리 구현의 일치 조건을 뒤집으면 공유 케이스 2건 실패(memory-settle.test.ts). 원복 뒤 green | 테스트: server/purchases/__tests__/support/settle-cases.ts ← V3 — 케이스 2개(구현 셋에 각각 등록되어 6회 실행) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (나머지 1개는 결제 키 일치 조회)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 static 충족: 2절 표를 실제 Grep 출력과 맞댐. 옛 settlePayment 호출처는 confirm.ts:77 과 webhookOutcome.ts:130 둘뿐이며 엑심베이는 앞에서 갈라진다. confirm-checkout.test.ts 가 엑심베이 확인에서 어댑터(옛 길) 0회 호출을 단언한다. V4 충족: gate_verify green (checks=5) | PaymentAdapter.confirm 호출처 둘(actions.ts 와 복귀 route)을 confirmCheckoutPayment 로 교체했다. 신규 export confirmCheckoutPayment 의 호출처는 둘이다. graphify skip: worktree 에서 MCP 가 막혀 Grep 으로 확인했다 | 안 돌림: 갈래 판정이 payChannel 한 줄이며 같은 판별을 batch 4 에서 돌렸다 | 테스트: server/payment/__tests__/confirm-checkout.test.ts ← V3 — 케이스 9개(it.each 4회 확장 포함) / 경계값 0·단위 변환 0·판정 순서 7·null 빈값 2·화면 동작 0 (구매 없음과 빈 결제 번호)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개(it.each 가 4회로 확장), 모두 V·결함 종류 대응<br>모킹: settle·adapter 대역 2개로 상한 미만이고 저장소는 메모리 구현<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 충족(unit): lib/__tests__/paymentWebhookOutcome.test.ts. (a) 엑심베이 99 USD 웹훅은 200 이며 paymentConfirmedAt 이 null 이고 settleFailure 가 amount_mismatch 다. 통화 KRW 는 currency_mismatch 다. (b) 국내 웹훅은 purchaseStore 를 넘겨도 기존과 같은 rows 를 남기고 결제 키로 찾은 구매가 없어도 국내 길로 간다. (c) 199 USD 는 결제 확인되고 옛 recordPurchase 는 0회다. V3 static: 2절 표를 실제 출력으로 맞댐. V4 충족: gate_verify green (checks=5) | WebhookInput 에 선택 칸 purchaseStore 를 더했다(호출처는 webhook route 하나와 테스트). 선택 인자라 기존 호출은 호환된다. graphify skip: worktree 에서 MCP 가 막혀 Grep 으로 확인했다 | 엑심베이 갈래 조건을 항상 거짓으로 바꾸면 엑심베이 테스트 3건이 실패(settleFailure 와 paymentConfirmedAt 기대 어긋남)하고 국내 2건은 통과했다. 원복 뒤 green | 테스트: lib/__tests__/paymentWebhookOutcome.test.ts ← V3 — 케이스 5개 추가 / 경계값 1·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 0 (나머지 1개는 199 USD 정상 결제)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>모킹: console.error 스파이 외에 새 모킹은 없다(메모리 저장소 사용)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족(unit) · server/open-step/__tests__/report-view.test.ts(엑심베이 settleFailure 있음·없음, 국내, 환불됨, 결제 확인됨, 본문·유료 항목 읽기 0회), legacy-body-gate.test.ts(matchOgReveal unconfirmed → none). V2 integration(TC-045·046)은 batch 8 과 SALE 문구(다른 task)가 있어야 green 이라 이 batch 에서는 미통과이며 게이트 밖. V4 충족 · gate_verify green (checks=5) | ReportView 에 unconfirmed 갈래는 TASK-0a 스텁이 이미 선언했고 이번에 viewKindOf 가 내기 시작함. 신규 export isUnconfirmedPurchase 호출처는 viewKindOf 하나. 분기 소비처는 legacy-body-gate.ts 와 ReportArea.tsx(이미 unconfirmed 분기가 빈 조각으로 있음)이며 타입 오류 없음. graphify skip: worktree 에서 MCP 가 막혀 Grep 으로 확인 | settleFailure 조건을 빼면 갈래 판정 1건 실패(`settleFailure` 없는 엑심베이가 unconfirmed 로 나옴). 원복 뒤 green | 테스트: server/open-step/__tests__/report-view.test.ts ← V2 — 케이스 5개 추가(it.each 5행) + 읽기 2회 확장 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 2·화면 동작 2. legacy-body-gate.test.ts ← V2 — 케이스 1개 추가 / 판정 순서 1<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 충족(unit) · components/global-launch/__tests__/ux-key.test.ts(Key 문자열, 상품별 화면 번호). getRefundContact 는 lib/legal.ts 의 CONTACT_EMAIL(contact@crossfate.app, KR.ko.json 의 문의 메일({email}) 자리에 들어가는 값)을 그대로 냄. V4 충족 · gate_verify green | uxKeyGL·offerScreenOf·getRefundContact 는 시그니처 그대로 몸체만 채움. caller 는 인수 테스트 support 외에 아직 없음(Grep). graphify skip: worktree 에서 MCP 가 막힘 | 안 돌림: 단순 문자열 조립과 두 갈래 삼항이라 판별할 조건이 없음 | 테스트: components/global-launch/__tests__/ux-key.test.ts ← V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (나머지 1개는 Key 문자열 조립)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 부분 충족(unit) · components/global-launch/__tests__/unconfirmed-messages.test.ts(상수 값이 UXDR-0014 2절 원문과 글자 그대로, en 은 EN 그 밖은 KO). 계획과 다르게 ui.json 사전에는 두지 않고 상수만 둠(재조정: 사전→상수, ui.json 에 키를 더하면 messages.ts 의 Messages 타입이 나머지 일곱 언어 사전에 같은 키를 요구해 typecheck 7건이 깨지고 scripts/i18n/check-locale 이 ja 등 `unconfirmed: 빠짐` 으로 실패함. 계획 batch 7 의 "그래도 안 되면 상수만 둔다"를 따름). i18n/{ko,en}/ui.json 은 변경 없음. V4 충족 · gate_verify green | 상수·함수 시그니처는 그대로. graphify skip: worktree 에서 MCP 가 막힘 | 안 돌림: 값 비교 테스트라 판별 조건이 없음 | 테스트: components/global-launch/__tests__/unconfirmed-messages.test.ts ← V2 — 케이스 5개(it.each 3회 확장 포함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (나머지는 원문 값 고정, 언어 대체 규칙)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, V 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V2 widget 충족 · components/global-launch/__tests__/unconfirmed-notice.test.tsx 4건(report_area 안 제목·안내(role=status)·문의처 순서, 운세 02·궁합 03 Key, 버튼·목차 없음). V2 integration(TC-045·046) 부분 충족: 안내 순서·role·금지 요소·getReportView unconfirmed 단언까지는 통과하고 en 안내 글은 sale-screens.tsx 스텁이 en 을 ko 로 그려(다른 task) 실패, 결과 전 구매의 report_area 단언은 미충족(아래 notes 아님: 결과 전·국내 결제 확인 전 행은 unchanged 라 기존 갈래가 report_area 를 그리지 않음, 이 batch 의 회귀 금지 범위). V1 TC-014 의 B·C open_button 없음은 TC-013·014·015 가 SALE_MESSAGES_EN 빈 스텁(다른 task)에서 먼저 막혀 인수 단계 미확인. V4 충족 · gate_verify green (checks=5) | skip: UnconfirmedPaymentNotice·ReportArea 의 unconfirmed 분기는 스텁 시그니처 그대로 몸체만 채움. ReportArea 호출처는 result·match 페이지 둘(Grep). 두 페이지는 선택 인자만 더 넘김. graphify skip: worktree 에서 MCP 가 막힘 | ReportArea 의 unconfirmed 분기를 빈 조각으로 돌리면 위젯 3건 실패(요소 목록 둘, role 한 건), 버튼 없음 1건은 통과. 원복 뒤 green | 테스트: components/global-launch/__tests__/unconfirmed-notice.test.tsx ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 3 (나머지 없음)<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 커밋 메시지 초안(한국어). 각 메시지 끝에 `Refs: TASK-global-launch-4` 줄을 두고 REQ ID 는 Refs 에만 적는다.
  1. `엑심베이 결제를 USD 199 상수와 견주고 결제 키가 맞을 때만 결제 확인한다` / Refs: TASK-global-launch-4, REQ-global-launch-007
  2. `구매 저장소에 결제 키로 구매를 찾는 메서드를 더한다` / Refs: TASK-global-launch-4, REQ-global-launch-007
  3. `PC 결제 확인과 모바일 복귀가 엑심베이 구매를 대조 경로로 보낸다` / Refs: TASK-global-launch-4, REQ-global-launch-007, REQ-global-launch-009
  4. `웹훅이 엑심베이 결제도 대조 경로로 보내 어긋나면 결제 확인하지 않는다` / Refs: TASK-global-launch-4, REQ-global-launch-007, REQ-global-launch-009
  5. `금액이나 통화가 어긋난 엑심베이 구매를 결제 미확인 갈래로 읽는다` / Refs: TASK-global-launch-4, REQ-global-launch-025
  6. `결제 미확인 안내의 문의처 값과 Key 이름을 채운다` / Refs: TASK-global-launch-4, REQ-global-launch-025
  7. `결제 미확인 안내 문구를 한국어와 영어 사전에 둔다` / Refs: TASK-global-launch-4, REQ-global-launch-025
  8. `결제 미확인 구매의 리포트 자리에 안내와 문의처만 보인다` / Refs: TASK-global-launch-4, REQ-global-launch-025
- 무인 실행이고 미결 사안 행이 있으므로 PR 은 draft 로 보낸다(SKILL.md 절차 4의 0번).
- 이 task 는 UI 갈래(리포트 자리 `unconfirmed`·UX-global-launch-02·03)를 포함하지만 새 화면이나 시안 대조 표는 없다. 문구·배치·`role`·버튼 없음은 brief 5.2·5.3·5.9 원문 그대로다.
- 배정 점검: `python3 ~/.ai-config/scripts/verify_gate_mapping.py global-launch TASK-4` 의 마지막 줄이 `GATE_MAPPING=green` 이어야 한다.

## 오케스트레이터 기록 (2026-10-29)

하네스 검증이 `tc_mismatch` 로 막은 까닭과 고친 곳을 적는다. 이 task 구현 코드는 고치지 않았다.

### 원인

- (나) 가지가 에픽보다 낡았다. 에픽(main 합치기 PR #225, TASK-3·6 머지)을 합쳤다. 충돌 둘은 두 쪽을 살려 풀었다.
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 이 task 의 `type AppLocale` import 를 살리고 에픽이 초대 링크를 `localePath` 로 바꾸며 쓰지 않게 된 `publicPath` import 를 뺐다.
  - `apps/web/components/global-launch/ux-key.ts`: 주석 한 줄만 달라 에픽(TASK-6) 쪽을 따랐다.
- (다) 인수 시험 결함 둘이 TC-global-launch-013·014·015 와 045 둘째 시험을 막았다.
  - `eximbay-settle.test.ts`·`unconfirmed-report.test.ts` 의 afterEach 머리 단언이 `specEn: true` 로 영어 값 상수 일곱을 모두 화면 명세와 견줬다. 판매·열어보기·결제 화면·공통 영어 약관 상수는 TASK-7~10 이 채우므로 네 시험이 모두 `SALE_MESSAGES_EN.productName` 빈 값으로 실패했다. 테스트 계획 공통 규칙은 그 TC 가 기대값으로 쓰는 상수를 견주라고 하고 두 파일이 쓰는 상수는 결제 미확인 문구 둘뿐이다. `specEn: "unconfirmed"` 를 더해 그 넷만 견주게 했다(PR #231).
  - TC-global-launch-045 둘째 시험이 결과 전 구매의 리포트 자리 존재를 `found()` 로 요구했다. 이 에픽 전 페이지는 결제 확인 전 구매(`unchanged`)에 리포트 자리를 그리지 않고 대조 구매 D 도 같다. TC 원문은 두 Key 집합이 같기만을 본다. 자리가 없으면 빈 집합으로 보고 안내·문의처 Key 는 페이지 전체에서 없는지 보게 했다(PR #232).
  - 두 PR 모두 테스트 계획 원문(`context/TASK-0b.md`) TC 절은 바꾸지 않았다.

### 남은 실패(뒤 task 몫, V2 와 INDEX 「나눠 맡은 TC」 그대로)

- TC-global-launch-045 첫째 시험 en 화면: en 결과 페이지가 아직 404 이고 시험 진입점 `sale-screens.tsx` 의 `renderLocale` 이 늘 `"ko"` 를 낸다. 진입점을 en 으로 바꿔 돌려 보면 `NEXT_HTTP_ERROR_FALLBACK;404` 다(TASK-7 영어 결과, 진입점은 TASK-9). `LOCALES` 를 ko 하나로 줄여 돌리면 ko 네 화면 단언은 통과한다(실험이고 커밋하지 않았다).
- TC-global-launch-046: `apps/web/i18n/legal/GLOBAL.en.json` 이 없다(TASK-8). 그 앞 단언(결제 미확인 판정·문의처 값·`KR.ko.json`)은 지난다.

### 다시 돌린 결과(head `3b3dfe8` 기준)

- `corepack pnpm exec vitest run integration_test/acceptance/global-launch/eximbay-settle.test.ts integration_test/acceptance/global-launch/unconfirmed-report.test.ts` → 6건 중 4건 통과(013·014·015·045 둘째), 2건 실패(045 첫째 en·046, 위 남은 실패).
- `corepack pnpm typecheck` → 종료 코드 0.
- `corepack pnpm --filter @crossfate/web lint` → 오류 0 경고 16.
- `corepack pnpm exec vitest run apps/web` → 211파일 2306건 통과, 실패 0.
