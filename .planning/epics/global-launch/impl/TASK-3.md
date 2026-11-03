<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: approved
epic-key: global-launch
task-id: TASK-3
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 판매 제안 순수 함수와 결제 시작 서버 함수가 접속 갈래·화면 언어로 가격·통화·채널을 정하고 EU·영국과 빈 엑심베이 키를 구매 기록 전에 결과 코드로 거절한다

## 판정 요약

- 만드는 것: 포트원 금액 단위 함수 둘 · `getPortOneConfig` 몸체 · 판매 제안 순수 함수 다섯(`domesticPriceKrw`·`saleContextFor`·`resolveSaleOffer`·`formatPriceLine`·`formatKrwDigits`) · `buildCheckoutParams` · `startCheckout`(순서 1~6) · `checkoutStartOutcomeOf`·`checkoutStartOutcomeOfResult` · `unlockReport` 연결(국내 갈래는 이 에픽 전 결과 그대로) · 인수 테스트가 머리에서 부르는 셈 도우미 둘(`payButtonCount`·`hangulCount`). 8 batch. 화면을 그리지 않는 서버 task 다.
- 지금 판정할 것:
  1. `unlockReport` 의 국내 갈래(`resolveSaleOffer` 가 국내 채널 판매로 정한 경우)는 `startCheckout` 을 부르지 않습니다. `unlockCore` 가 만든 이 에픽 전 결제창 값을 그대로 쓰고 `currency: 'KRW'`·`payMethod: 'CARD'`·`redirectUrl` 경로만 더합니다. 구매 기록(`createPending`)도 만들지 않습니다. EU·영국 판매 불가와 엑심베이 갈래만 `startCheckout` 을 거칩니다. 원문 위치는 ADR-0012 2절 「결제 시작」("`unlockReport` 는 결제를 시작할 때 이 함수를 부른다")과 6절 끝 주석입니다. 다르게 가는 이유가 둘입니다. (a) 이 에픽 전 국내 결제창 값은 동의 시각을 서명한 `customData` 를 싣습니다(`lib/payment/consent.ts`). `startCheckout` 입력에는 동의 시각이 없어 이 서명을 못 만듭니다. 서명이 빠지면 청약철회 제한 동의 증빙이 사라져 "국내는 그대로"(Q-global-launch-19, REQ-global-launch-019)가 깨집니다. (b) 국내 결제 확인은 기록을 결제 확인 뒤에 만듭니다(`confirmPortonePayment`). 결제 확인 전 행을 미리 만들면 `findUnlockedPurchase`(환불하지 않은 행이면 열린 것으로 봄)가 그 행을 열린 구매로 읽을 위험이 있습니다. 국내 갈래에서 `startCheckout` 이 쓰이는 곳은 인수 테스트와 단위 테스트뿐입니다. ADR 원문과 다르므로 승인이 필요합니다.
  2. `redirectUrl` 은 경로만(`/api/payment/return/${locale}/${productId}/${encodeURIComponent(subjectId)}`) 서버가 내고 브라우저가 `location.origin` 을 앞에 붙입니다. 이 에픽 전 `CheckoutForm` 이 `location.origin` 으로 만들던 자리입니다. 서버에 origin 을 넣으면 `requestOrigin()` 의존이 생겨 순수 함수 시험이 어려워집니다. 붙이는 일은 TASK-10 몫입니다. ADR-0013 6절은 "기존 결제 복귀 경로" 까지만 적습니다.
  3. 엑심베이 요청에 `customer`·`payMethod` 를 서버가 채우지 않습니다. `customer`(이름·전화·이메일)는 이 에픽 전에도 브라우저 결제 폼이 손님에게 받아 SDK 호출 때 붙이던 값입니다(`CheckoutForm.tsx` 133행). 엑심베이 필수 칸 확인은 TASK-0a 대응표 392행이 정하고 이 task 는 새로 묻지 않습니다. 국내 요청에는 이 에픽 전 `payMethod: 'CARD'` 를 그대로 싣습니다.
  4. `PortOneCheckoutParams.customData` 를 `string` 필수로 조입니다(TASK-0a 스텁은 선택 칸). 국내는 `encodeCustomData(productId, subjectId)` 값이고 엑심베이는 `''` 입니다. `CheckoutForm` 이 빈 문자열을 "없음" 으로 읽으므로 엑심베이는 `''` 이 맞습니다. `FormState.checkout` 을 `PaymentCheckout | PortOneCheckoutParams` 로 넓혀도 `CheckoutForm` 이 고침 없이 컴파일됩니다. ADR-0013 6절 형에서 칸 하나가 필수로 바뀌는 편차입니다.
  5. 인수 테스트 `start-checkout.test.ts` 는 `afterEach` 에서 `payButtonCount`(손 조각 2·0)와 `hangulCount`('Life 원 Flow' 1 · 'ㄱ' 1 · '서울 Seoul' 에서 '서울' 제외 0)를 단언합니다. 두 도우미가 지금 스텁(둘 다 0 반환)이라 V1 이 본 task 몸체와 상관없이 실패합니다. V1 을 닫으려고 이 task 가 두 몸체만 채웁니다. `hangulCount` 의 소유 task 가 따로 있으면 같은 몸체가 겹칠 수 있어 병합 때 한쪽을 버립니다.
  6. `getPortOneConfig` 는 스토어 아이디가 빈 환경에서도 throw 하지 않고 `''` 을 냅니다(TC-033 이 `PORTONE_CHANNEL_KEY` 만 넘깁니다). 던지는 것은 국내 채널 키가 비었을 때뿐입니다. 스토어 아이디 누락은 이 에픽 전 `resolvePaymentConfig` 가 `misconfigured` 로 막아 `unlockCore` 단계에서 이미 걸러집니다.
  7. 판매 불가·채널 없음 거절 때 `unlockReport` 오류 문구는 `ui.errors.payUnavailable`(sale_unavailable·channel_unavailable)과 `ui.errors.payFailed`(그 밖)로 고릅니다. 화면에 보이는 문구 갈래는 `rejectCode` 로 TASK-10 이 정합니다. 새 사전 키는 만들지 않습니다.
  8. V1 문구의 "152건" 은 대문자 기준 38개 × en·ko × 두 상품입니다. 인수 테스트는 소문자까지 넣어 304 조합(`expect(calls).toBe(304)`)을 돕니다. 문구를 고치지 않고 테스트 수치를 따릅니다.
- 남은 위험: 포트원 V2 USD `totalAmount` 단위와 엑심베이 `customer` 필수 여부는 문서로 확인되지 않았습니다(TASK-0a 대응표 392행). 단위가 최소 단위가 아니면 `toPortOneAmount`·`fromPortOneAmount` 두 몸체만 바꿉니다. 국내 갈래를 `startCheckout` 밖에 둔 결정(위 1)이 승인되지 않으면 `FormState` 형과 `createPending` 부작용 점검이 다시 필요합니다. 개발용 즉시 열기(`PAYMENT_MODE=dev`·로컬)는 결제창 갈래를 지나지 않아 EU·영국 판정을 받지 않습니다. 돈이 오가지 않는 경로입니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 포트원 V2 USD `totalAmount` 가 최소 단위(센트)인지 | TASK-0a 대응표 392행(포트원 문서 확인) | 문서 확인 결과. 틀리면 `toPortOneAmount`·`fromPortOneAmount` 몸체만 교체 |
| 엑심베이 `customer` 가 손님 입력 없이 못 채우는 필수 칸인지 | TASK-0a 대응표 392행 / PO | 필수면 결제 폼이 받는 값(이름·전화·이메일)으로 충당 가능한지 확인. 불가면 PO 질문 |

## 1. 가정·전제

- A1: 국내 채널 키 환경 값은 `PORTONE_CHANNEL_KEY` 입니다(`lib/payment/config.ts`). 엑심베이는 `PORTONE_EXIMBAY_CHANNEL_KEY`(ADR-0013 2절)입니다. 국내 키·스토어 아이디 읽기는 `pickPaymentEnv`(바인딩 우선, 없으면 `process.env`)를 그대로 씁니다. `lib/payment/env.ts` 에 Worker 바인딩만 돌려주는 `readBoundEnv()` 를 더해 `readPaymentConfig` 와 `getPortOneConfig` 가 읽는 자리를 한 곳으로 모읍니다. `pickPaymentEnv` 의 반환 모양은 바꾸지 않습니다(`paymentConfig.test.ts` 의 `toEqual` 보존).
- A2: `getPortOneConfig(env)` 는 `env` 를 넘기면 그 값만 봅니다(시험용). 빼면 `readBoundEnv()` 와 `process.env` 를 봅니다. 국내 키가 `''` 이거나 없으면 throw 합니다. 엑심베이 키가 `''` 이거나 없으면 `null` 입니다. 호출은 요청 처리 함수 안에서만 합니다. 모듈 최상위·`generateStaticParams`·`export const` 초기화에서 부르지 않습니다(ADR-0015 7절 전제 a, V2).
- A3: 금액은 통화 최소 단위 정수입니다. `toPortOneAmount`·`fromPortOneAmount` 는 ADR-0013 2절 가정대로 입력을 그대로 돌려주되 정수가 아니거나 음수면 `RangeError` 를 냅니다(`formatMajorAmount` 와 같은 검사). 이 둘은 TASK-2 가 건드리지 않고 남겨 둔 스텁입니다.
- A4: `domesticPriceKrw(product)` 는 `products("ko")[product].price`(`@crossfate/narrate`, 모듈 안 `PRICES` 표)에서 읽습니다. 값을 새로 적지 않습니다. 가격은 언어와 상관없습니다.
- A5: `formatPriceLine` 문구는 ADR-0012 2절 값 그대로입니다. USD en `US$1.99 · One-time payment`, USD ko `US$1.99 · 한 번만 결제`. KRW en `₩1,000 · One-time payment`, KRW ko `null`. USD 숫자는 `formatMajorAmount('USD', offer.amount)` 입니다. `formatKrwDigits` 는 뒤에서부터 세 자리마다 쉼표를 넣는 문자열 연산입니다(`Intl` 금지).
- A6: `resolveSaleOffer` 판정 순서는 이렇습니다. `ctx.globalLaunch` 가 거짓이면 갈래와 무관하게 국내·KRW·`domesticPriceKrw` 입니다(EU·영국·`blocked` 도 막지 않음). 참이면 ADR-0012 2절 표를 따릅니다. `overseas` 는 en·ko 모두 엑심베이 USD 199 입니다. `kr` 은 en·ko 모두 국내입니다. `unknown` 은 en 이면 엑심베이이고 ko 면 국내입니다. `eu_uk` 는 `unavailable('eu_uk')`, `blocked` 는 `unavailable('blocked')` 입니다.
- A7: `startCheckout` 순서는 이렇습니다. 1) 입력 검사: `subjectId` 가 공백 제외 빈 문자열이거나 `product` 가 두 상품이 아니면 `rejected('invalid_input')`(store 를 부르지 않음). 2) `resolveSaleOffer(ctx, product)`: 판정은 결제 시작 요청의 나라(`ctx`)로 합니다. 3) `unavailable` 이면 `rejected('sale_unavailable')`. 4) `deps` 를 정합니다. 빼면 `getPurchaseStore()`·`getPortOneConfig()`·`crypto.randomUUID` 입니다. 이 해소는 판매 제안이 `sell` 인 뒤에만 합니다(판매 불가 요청이 설정 읽기나 저장소 연결을 건드리지 않음). 5) `config.channelKeys[offer.channel]` 이 `null` 이면 `rejected('channel_unavailable')`(throw 없음, store 호출 없음). 6) `store.createPending({ product, subjectId, paymentKey, payChannel, currency, amount }, now)` 를 한 번 부릅니다. throw 하면 `rejected('store_failed')` 입니다. 성공하면 `buildCheckoutParams(...)` 결과로 `ready{ purchaseId: record.id, checkout }` 입니다. `now` 는 `systemClock.now()`(`apps/web/server/time`)입니다. `paymentKey` 와 `checkout.paymentId` 는 `newPaymentId()` 한 번 호출 값으로 같습니다.
- A8: `buildCheckoutParams` 필드는 이렇습니다. `storeId = config.storeId`. `channelKey = config.channelKeys[offer.channel]`(null 이면 throw). `paymentId`. `orderName = findProduct(product, locale).name`(`@crossfate/narrate`, ko 는 이 에픽 전 이름과 같음). `totalAmount = toPortOneAmount(offer.currency, offer.amount)`. `currency = offer.currency`. `redirectUrl` 은 판정 2. 국내는 `payMethod: 'CARD'`·`customData = encodeCustomData(product, subjectId)`·`locale` 칸 없음. 엑심베이는 `locale`(en → `'EN_US'` · ko → `'KO_KR'`)·`customData = ''`·`payMethod` 없음입니다.
- A9: `checkoutStartOutcomeOf(state)` 는 `state.checkout` 이 있고 `currency` 칸이 있으면 `ready` 입니다. `state.error` 가 있으면 `rejected` 이고 code 는 `state.rejectCode ?? 'unknown'` 입니다. 둘 다 없으면 `rejected('unknown')` 입니다. `checkout` 이 있어도 `currency` 가 없는 값(기간 상품이 쓰던 옛 모양)은 `ready` 로 읽지 않고 `rejected('unknown')` 으로 둡니다. 이 함수를 쓰는 `CheckoutPayFlow` 는 판매 상품 둘의 결제만 그립니다.
- A10: `getSaleContext`(`access-country-source.ts`)는 이미 `isGlobalLaunchEnabled()` 를 `saleContextFor` 에 넘깁니다(Read 로 확인). 이 파일은 고치지 않습니다. `startCheckoutForTest`(`sale-screens.tsx`)도 이미 `saleContextFor`·`TEST_PORTONE_CONFIG`·순번 `newPaymentId` 로 채워져 있어 고치지 않습니다.
- A11: UI task 도 결함 수정 task 도 아닙니다. 새 화면·뷰가 없어 컨테이너 대안 절차와 근본 원인 표는 해당 없습니다. UI 명세 표 없음. brief 5절(UX 요지)은 화면 요소 명세뿐이며 이 task 가 그리는 요소가 없음을 확인했습니다.

## 2. 영향 파일

실재를 Read 나 `ls` 로 확인했습니다. 신규 테스트 파일의 디렉터리 `apps/web/server/global-launch/__tests__/` 는 새로 만듭니다. `server/payment/__tests__/` 는 TASK-2 가 이미 만들었습니다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/payment/channel.ts` | 수정 | `toPortOneAmount`·`fromPortOneAmount` 몸체(스텁이 0 반환). `formatMajorAmount` 는 TASK-2 가 채움 | read |
| `apps/web/server/payment/__tests__/channel-amount.test.ts` | 신규 | 단위 변환 시험(USD 199 → 199, KRW 1000 → 1000, 소수·음수 거절) | read |
| `apps/web/server/payment/portone-config.ts` | 수정 | `getPortOneConfig` 몸체. 상수 `TEST_*` 는 그대로 | read |
| `apps/web/lib/payment/env.ts` | 수정 | `readBoundEnv()` 추출(`readPaymentConfig` 와 공용) | qmd, read |
| `apps/web/.env.example` | 수정 | `PORTONE_EXIMBAY_CHANNEL_KEY=` 한 줄(빈 값, 비밀 아님) | read |
| `apps/web/server/payment/__tests__/portone-config.test.ts` | 신규 | 키 조합별 설정과 throw 경계 | read |
| `apps/web/server/global-launch/sale-offer.ts` | 수정 | 판매 제안 순수 함수 다섯 몸체. `USD_PRICE_MINOR`·타입은 그대로 | read |
| `apps/web/server/global-launch/__tests__/sale-offer.test.ts` | 신규 | 갈래 × 언어 × 상품 표, 스위치 거짓, 가격 줄, 쉼표 | read |
| `apps/web/server/payment/checkout-params.ts` | 수정 | `buildCheckoutParams` 몸체와 `customData` 필수화 | read |
| `apps/web/server/payment/__tests__/checkout-params.test.ts` | 신규 | 국내 요청이 이 에픽 전 `CheckoutForm` 값과 같은지, 엑심베이 요청 | read |
| `apps/web/server/global-launch/start-checkout.ts` | 수정 | `startCheckout` 순서 1~6 과 `deps` 기본값 | read |
| `apps/web/server/global-launch/__tests__/start-checkout.test.ts` | 신규 | 결과 코드·저장소 호출 수·V3 동치 시험·`getPortOneConfig` 호출 시점 | read |
| `apps/web/components/global-launch/checkout-start-outcome.ts` | 수정 | 두 함수 몸체 | read |
| `apps/web/components/global-launch/__tests__/checkout-start-outcome.test.ts` | 신규 | 상태 → 갈래 표 | read |
| `apps/web/server/global-launch/unlock-checkout.ts` | 신규 | `unlockReport` 가 부르는 판정 함수(국내 갈래 보존). 서버 액션 파일은 Next 런타임 없이 못 돌려 분리합니다(`lib/unlock.ts` 가 같은 이유로 분리됨) | read |
| `apps/web/server/global-launch/__tests__/unlock-checkout.test.ts` | 신규 | 갈래별 통과·거절 시험 | read |
| `apps/web/app/actions.ts` | 수정 | `FormState.checkout` 형 넓히기, `unlockReport` 에서 `unlockCore` 결과 뒤 `decideUnlockCheckout` 호출. `rejectCode` 칸은 TASK-0a 가 이미 뒀음 | qmd, read |
| `apps/web/components/global-launch/__tests__/sale-screens.tsx` | 수정 | `payButtonCount` 몸체만(시험 도움 모듈, 판정 5) | read |
| `apps/web/components/global-launch/__tests__/locale-screens.tsx` | 수정 | `hangulCount` 몸체만(판정 5) | read |

**fan-in 확인**: 공용 심볼 `FormState`(`app/actions.ts` export)는 `CheckoutForm.tsx`·`checkout-start-outcome.ts`·여러 시험이 읽습니다. 호환 전략: 새 칸 `rejectCode` 는 이미 있고 `checkout` 형은 합집합으로만 넓혀 기존 접근(`customData`·`totalAmount` 등)이 모두 유지됩니다(판정 4). graphify skip 사유: worktree 에서 graphify MCP 가 hook 으로 막혀 있습니다. `lib/payment/env.ts` 의 `readPaymentConfig` 호출자는 `lib/purchase.ts` 와 웹훅 라우트 둘로 알려져 있고(파일 머리 주석) 반환 동작은 바뀌지 않습니다.

**손대지 말 것**: `apps/web/lib/payment/config.ts`(`resolvePaymentConfig`·`pickPaymentEnv` 본문). `apps/web/lib/__tests__/` 의 기존 결제 시험(`paymentConfig`·`unlock`·`unlockGate`·`payment`·`paymentConfirm`·`paymentConsent`·`paymentWebhook*`·`purchase`·`checkoutCustomer`, V3 에서 고침 없이 통과해야 함). `apps/web/lib/unlock.ts`·`lib/purchase.ts`(`PaymentAdapter` 모양, 국내 결제창 값 생성). `apps/web/components/premium/CheckoutForm.tsx`(TASK-10). `apps/web/server/global-launch/access-country-source.ts`. `apps/web/server/purchases/*`(TASK-2). `apps/web/server/payment/settle-eximbay.ts`·`payment-lookup.ts`(TASK-4). `apps/web/components/global-launch/` 의 나머지 스텁(TASK-9·10). 인수 테스트 `integration_test/acceptance/global-launch/` 전체와 그 `support/`(TASK-0b 산출). `startCheckoutForTest`·`checkoutFlowScreenElement`·페이지 요소 함수.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 포트원 금액 단위 함수 | `apps/web/server/payment/channel.ts`, `apps/web/server/payment/__tests__/channel-amount.test.ts` | 새 단위 테스트(경계값·단위 변환): `toPortOneAmount USD 199 는 199 다`, `toPortOneAmount KRW 1000 은 1000 이다`, `fromPortOneAmount 는 toPortOneAmount 의 역이다`, `정수가 아니거나 음수면 RangeError`. `corepack pnpm exec vitest run apps/web/server/payment/__tests__/channel-amount.test.ts` |
| 2 | 포트원 설정 읽기 | `apps/web/server/payment/portone-config.ts`, `apps/web/lib/payment/env.ts`, `apps/web/.env.example`, `apps/web/server/payment/__tests__/portone-config.test.ts` | 새 단위 테스트(null 빈값): `국내 키만 있으면 eximbay 는 null`, `엑심베이 키가 빈 문자열이면 null`, `두 키 모두 있으면 둘 다 담긴다`, `국내 키가 없으면 엑심베이 키가 있어도 던진다`, `국내 키가 빈 문자열이면 던진다`, `스토어 아이디가 없으면 빈 문자열이다`, `env 를 빼면 바인딩 값이 process.env 보다 먼저다`. 기존 `paymentConfig.test.ts` 는 고침 없이 통과 |
| 3 | 판매 제안 순수 함수 | `apps/web/server/global-launch/sale-offer.ts`, `apps/web/server/global-launch/__tests__/sale-offer.test.ts` | 새 단위 테스트(판정 순서·경계값·단위 변환): `갈래 다섯 × 언어 둘 × 상품 둘의 제안이 ADR 표와 같다`, `스위치가 꺼지면 EU·영국도 국내 KRW 로 판다`, `domesticPriceKrw 는 ko 상품표 가격과 같다`, `saleContextFor 는 소문자 나라를 대문자로 바꾸고 모르는 값은 null 로 둔다`, `formatPriceLine 네 갈래`, `formatKrwDigits 1000 → 1,000 · 999 → 999 · 1234567 → 1,234,567 · 0 → 0` |
| 4 | 결제 요청 값 | `apps/web/server/payment/checkout-params.ts`, `apps/web/server/payment/__tests__/checkout-params.test.ts` | 새 단위 테스트: `국내 요청은 이 에픽 전 CheckoutForm 이 보내던 칸과 값이 같다`(storeId·channelKey·orderName·totalAmount·`currency: 'KRW'`·`payMethod: 'CARD'`·`customData` JSON·`redirectUrl` 경로. `locale` 칸 없음), `엑심베이 요청은 USD 199 와 en → EN_US · ko → KO_KR 이다`, `채널 키가 null 이면 throw 한다` |
| 5 | startCheckout 와 거절 코드 | `apps/web/server/global-launch/start-checkout.ts`, `apps/web/server/global-launch/__tests__/start-checkout.test.ts` | 새 단위 테스트: `판매 불가면 store 를 부르지 않고 sale_unavailable 이다`, `엑심베이 키가 없으면 throw 없이 channel_unavailable 이고 store 를 부르지 않는다`, `createPending 이 던지면 store_failed 이다`, `빈 subjectId 는 invalid_input 이다`, `ready 는 createPending 을 한 번만 부르고 paymentKey 가 checkout.paymentId 와 같다`, `paymentId 를 뺀 국내 checkout 이 globalLaunch:false 결과와 같다`(V3. KR 접속 스위치 켬과 아무 나라 스위치 끔을 같은 상품으로 견줌), `판매 불가 요청은 getPortOneConfig 를 부르지 않는다`(`vi.mock` 스파이). 인수 시험은 batch 8 이 끝나야 통과합니다 |
| 6 | 결제 시작 결과의 화면 갈래 | `apps/web/components/global-launch/checkout-start-outcome.ts`, `apps/web/components/global-launch/__tests__/checkout-start-outcome.test.ts` | 새 단위 테스트(null 빈값·판정 순서): `checkout 이 있으면 ready`, `error 와 rejectCode 가 있으면 그 code 로 rejected`, `error 만 있으면 unknown`, `둘 다 없으면 unknown`, `currency 없는 checkout 은 ready 가 아니다`, `checkoutStartOutcomeOfResult 는 ready·rejected 를 그대로 옮긴다`. 인수 `start-outcome.test.ts` 의 TC-048 줄은 `CheckoutPayFlow` 리듀서(TASK-10) 의존이라 이 task 합격선이 아닙니다 |
| 7 | unlockReport 연결 | `apps/web/server/global-launch/unlock-checkout.ts`, `apps/web/server/global-launch/__tests__/unlock-checkout.test.ts`, `apps/web/app/actions.ts` | 새 단위 테스트(판정 순서): `국내 판매면 startCheckout 을 부르지 않고 unlockCore 결제창 값에 KRW·CARD·redirectUrl 을 더해 낸다(paymentId·customData 불변)`, `EU·영국이면 rejected sale_unavailable 이고 store 호출이 없다`, `해외 판매 접속은 엑심베이 ready 이다`, `엑심베이 키 없음은 channel_unavailable 이다`, `스위치 꺼짐이면 어느 나라든 국내 갈래다`. `actions.ts` 는 `rejected` 를 `{ error, rejectCode }` 로, `ready` 를 `{ checkout }` 으로 옮깁니다. 기존 `unlock.test.ts`·`unlockGate.test.ts` 는 고침 없이 통과 |
| 8 | 인수 테스트 셈 도우미 | `apps/web/components/global-launch/__tests__/sale-screens.tsx`, `apps/web/components/global-launch/__tests__/locale-screens.tsx` | `payButtonCount` 는 `[data-ux-key="ux.open_to_unlock.04.pay_button"]` 와 `[data-ux-key$=".buy_button"]` 수의 합(`root.querySelectorAll`)입니다. `hangulCount` 는 `exclude` 부분 문자열을 지운 뒤 한글 자모·음절(U+1100~11FF, U+3130~318F, U+AC00~D7AF) 글자 수입니다. 도우미 자체 시험은 인수 테스트 `afterEach` 의 `expectHeads` 가 맡습니다. `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(011\|020\|033)"` 통과 |

batch 순서는 의존 순서입니다(1·2 → 3 → 4 → 5 → 6·7 → 8). 각 batch 는 2~4 파일이고 diff 는 200줄 안쪽을 목표로 합니다. batch 5 이후의 인수 테스트는 batch 8 전까지 `afterEach` 머리 단언 때문에 실패합니다. 스텁 현황이지 몸체 오류가 아닙니다.

`getPortOneConfig(` 예상 호출 자리(PR 본문 표로 옮깁니다):

| 호출 자리 | 감싸는 함수 | 요청 처리 안인가 | 비고 |
|---|---|---|---|
| `apps/web/server/global-launch/start-checkout.ts` 42행 | `startCheckout`(async, `deps` 기본값 해소 줄) | 예. 판매 제안이 `sell` 일 때만 호출합니다(판매 불가는 41행 앞에서 반환). 빌드·정적 생성이 부르지 않습니다 | 서버 액션 `unlockReport` → `decideUnlockCheckout` 경유 |
| `apps/web/server/global-launch/unlock-checkout.ts` | `decideUnlockCheckout`(async) | 호출 줄 없음. 엑심베이·판매 불가 갈래에서 `startCheckout` 에 넘길 뿐입니다 | 구현 뒤 호출 줄이 없어 표에서 뺍니다 |
| `apps/web/server/payment/portone-config.ts` 14행 | 정의 | 해당 없음(정의) | 모듈 최상위에서 호출하지 않습니다 |
| `apps/web/server/payment/__tests__/portone-config.test.ts`, 인수 `start-checkout.test.ts` | 시험 본문 | 해당 없음 | `getPortOneConfig({…})` 에 env 를 넘기는 시험 호출 |

구현 뒤 `apps/web` 의 `getPortOneConfig(` 실제 호출은 `start-checkout.ts` 한 곳뿐입니다(정의와 시험 제외).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5, 8 | integration | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(011\|020\|033)"`. US en·ko 두 상품 네 건이 엑심베이 채널 USD 199 · `EN_US`/`KO_KR` · 구매 기록 4행. EU·영국 38개 × 대소문자 × en·ko × 두 상품 304 조합이 모두 `sale_unavailable` 이고 저장소 0행. `PORTONE_CHANNEL_KEY` 만 든 설정과 `TEST_PORTONE_CONFIG_NO_EXIMBAY` 에서 KR·null ko 는 `ready` 이고 US·null en 은 throw 없이 `channel_unavailable` 이며 기록이 늘지 않음 | V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(011|020|033)"` 이 통과한다(US en·ko 두 상품 엑심베이 USD 199·`EN_US`/`KO_KR`, 38개 × en·ko × 두 상품 대소문자 152건 모두 `sale_unavailable` 이고 저장소 0행, 국내 키만 있는 설정과 `TEST_PORTONE_CONFIG_NO_EXIMBAY` 에서 KR·null ko 는 `ready` 이고 US·null en 은 throw 없이 `channel_unavailable`). | <!-- style-exempt: task V 원문 인용 -->
| V1 | 1, 2, 3, 4 | unit | 판매 제안 표 · 결제 요청 값 · 설정 읽기 · 금액 단위 단위 테스트(batch 1~4 의 새 테스트). 인수 테스트가 못 보는 경계(`formatKrwDigits` 자릿수, 스위치 거짓, `customData` 필수 칸)를 따로 닫음 | 위 V1 문구와 같다. 인수 테스트의 조합 수를 단위 테스트가 받쳐 준다 |
| V2 | 2, 5, 7 | static | `PORTONE_*` 환경 값 없이 `corepack pnpm build` 종료 코드 0. `rg -n "getPortOneConfig\(" apps/web` 호출 자리가 위 표와 같고 모두 요청 처리 함수 안. batch 5 의 `판매 불가 요청은 getPortOneConfig 를 부르지 않는다` 시험이 호출 시점을 단위로 받침 | V2 [static]: `corepack pnpm build` 를 `PORTONE_*` 환경 값 없이 돌려 종료 코드 0 이다(빌드·정적 생성이 `getPortOneConfig` 를 부르지 않는다, ADR-0015 7절 전제 a). `rg -n "getPortOneConfig\(" apps/web` 의 호출 자리가 모두 요청 처리 함수 안이라는 표가 PR 본문에 있다. | <!-- style-exempt: task V 원문 인용 -->
| V3 | 5, 7 | static | 기존 결제 시험(`apps/web/lib/__tests__/` 의 `paymentConfig`·`unlock`·`unlockGate`·`payment`·`paymentConfirm`·`paymentConsent`·`paymentWebhook*`·`purchase`·`checkoutCustomer`)이 파일을 고치지 않고 통과. 새 단위 테스트가 CIC-0001 의 `corepack pnpm test` 명령에서 통과 | V3 [static]: 기존 국내 결제 시작 테스트(`apps/web/lib/__tests__/` 의 결제 관련 파일)가 고침 없이 통과하고, 같은 상품의 `startCheckout` 국내 결과에서 `paymentId` 를 뺀 `checkout` 이 `globalLaunch: false` 결과와 같다는 단위 테스트가 CIC-0001 테스트 명령에서 통과한다. | <!-- style-exempt: task V 원문 인용 -->
| V3 | 5 | unit | 새 단위 테스트 `paymentId 를 뺀 국내 checkout 이 globalLaunch:false 결과와 같다` 한 건(KR 접속 스위치 켬 대 아무 나라 스위치 끔, 같은 상품, `paymentId` 제외 `toEqual`) | 위 V3 문구와 같다 |
| V4 | 전체 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/global-launch` 한 줄이 CIC-0001 다섯 명령과 CIC-0002 비교를 돌린다. 종료 코드 0이고 base 에서 통과하던 시험이 실패하지 않음 | V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다. | <!-- style-exempt: task V 원문 인용 -->

화면 동작 V 가 없습니다(이 task 는 화면을 그리지 않음). `device` 배정 없음. `out-of-scope` 없음.

## 5. 리스크·트레이드오프

- 리스크: 국내 갈래를 `startCheckout` 밖에 두면(판정 1) `startCheckout` 국내 경로가 운영에서는 쓰이지 않는 시험용 코드가 됩니다. 대응: 국내 결제창 값의 모양을 `buildCheckoutParams` 시험(batch 4)과 `decideUnlockCheckout` 시험(batch 7)이 `CheckoutForm` 이 보내던 값에 고정해 두 경로의 칸이 갈라지지 않게 합니다.
- 리스크: `crypto.randomUUID` 기본값은 Worker 에서 `node:crypto` 가 아닌 전역 Web Crypto 여야 합니다(AGENTS.md Worker 규칙). 대응: `deps.newPaymentId` 기본값을 전역 `crypto.randomUUID()` 로만 쓰고 `node:crypto` 를 import 하지 않습니다.
- 리스크: `getPortOneConfig` 를 모듈 최상위에 두면 `corepack pnpm build` 의 정적 수집 단계에서 던집니다(채널 키 없이 빌드하는 것이 전제 a). 대응: 호출을 `startCheckout` 본문 안 한 줄로 한정하고 batch 5 시험이 판매 불가 때 호출 0회를 단언합니다. V2 가 환경 값 없이 빌드해 확인합니다.
- 리스크: `createPending` 이 같은 (상품 · 대상) 결제 확인 전 행을 덮어씁니다(TASK-2 판정 1). 결제창을 닫고 다시 누르면 `paymentKey` 가 바뀐 새 결제 번호가 같은 행에 들어갑니다. 대응: `startCheckout` 은 그 동작에 기대고 따로 조회하지 않습니다. 시험은 같은 `subjectId` 로 두 번 호출해 행 수 1을 단언합니다(메모리 저장소).
- 리스크: `PortOneCheckoutParams.customData` 필수화로 TASK-0a 스텁 형과 달라집니다. 이를 읽는 시험 대역이 인수 테스트 안에 있으면 컴파일이 깨질 수 있습니다. 대응: 인수 테스트는 `result.checkout.channelKey/currency/totalAmount/locale/paymentId` 만 읽습니다(Read 로 확인). 그 밖의 소비자는 `checkout-start-outcome.ts` 뿐입니다.
- 리스크: 개발용 즉시 열기에서는 EU·영국 판정이 없습니다. 대응: 돈이 오가지 않는 경로이고 운영에는 `PAYMENT_MODE=dev` 를 두지 않습니다(AGENTS.md). 이 task 범위 밖이라 적어만 둡니다.
- 트레이드오프: `unlockCore` 가 결제창 값을 만든 뒤에 판매 제안을 판정하므로 EU·영국 요청도 한 번은 `unlockCore` 의 대상 존재 확인·환불 확인을 지납니다. 구매 기록·결제 요청 값은 만들지 않아 REQ-global-launch-011 은 지켜집니다. 판정을 앞으로 당기면 `unlockCore` 의 동의·대상 오류 순서가 바뀌어 기존 시험이 깨집니다.
- 검증 환경 한계: 이 문서를 쓴 세션은 시험을 실행하지 못했습니다. 지금 red 인 범위는 코드 Read 로 추정했습니다(스텁 몸체가 모두 비어 있음). 구현 워커가 batch 마다 실제로 돌려 확인합니다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 단위 충족 · unit apps/web/server/payment/__tests__/channel-amount.test.ts (게이트 래퍼 green) | skip: toPortOneAmount·fromPortOneAmount 는 호출하는 곳이 아직 없는 스텁이었고 caller 는 batch 4 의 checkout-params.ts 하나 | 안 돌림(래퍼만 허용). 스텁 몸체(0 반환)에서 USD 199 → 199 단언과 RangeError 단언이 실패한다고 코드로 확인 | 테스트: apps/web/server/payment/__tests__/channel-amount.test.ts ← V1 — 케이스 5개 / 경계값 2·단위 변환 3·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 단위 충족 · unit apps/web/server/payment/__tests__/portone-config.test.ts. V2 의 getPortOneConfig 는 함수 안에서만 읽음(모듈 최상위 호출 없음), build green | skip: getPortOneConfig 는 이 batch 가 처음 몸체를 채워 caller 0. readBoundEnv 는 신규 export, readPaymentConfig 반환은 그대로(기존 paymentConfig 시험 통과) | 안 돌림(래퍼만 허용). 스텁(빈 키 반환)에서는 throw 단언과 키 값 단언이 실패한다고 코드로 확인 | 테스트: apps/web/server/payment/__tests__/portone-config.test.ts ← V1 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 7·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>모킹: readBoundEnv ← V1(바인딩 우선 판정의 유일한 관측점, 1개)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 단위 충족 · unit apps/web/server/global-launch/__tests__/sale-offer.test.ts (갈래 5 × 언어 2 × 상품 2, 스위치 꺼짐, 가격 줄 네 갈래, 쉼표) | skip: 다섯 함수 모두 호출하는 곳이 아직 없는 스텁이었음(access-country-source.ts 의 saleContextFor 한 곳은 시그니처 불변) | 안 돌림(래퍼만 허용). 스텁(KRW 0·null·빈 문자열)에서는 USD 199·가격 줄·쉼표 단언이 모두 실패한다고 코드로 확인 | 테스트: apps/web/server/global-launch/__tests__/sale-offer.test.ts ← V1 — 케이스 28개(it.each 전개) / 경계값 4·단위 변환 4·판정 순서 14·null 빈값 6·화면 동작 0<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개(표 전개 제외), 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 단위 충족 · unit apps/web/server/payment/__tests__/checkout-params.test.ts. 국내 칸은 CheckoutForm.tsx 143~153행 값과 대조 | skip: buildCheckoutParams 는 호출하는 곳이 아직 없는 스텁. PortOneCheckoutParams.customData 필수화의 소비자는 checkout-start-outcome.ts 하나(타입 합집합이라 컴파일 green) | 안 돌림(래퍼만 허용). 스텁(빈 문자열 반환)에서는 모든 칸 단언이 실패한다고 코드로 확인 | 테스트: apps/web/server/payment/__tests__/checkout-params.test.ts ← V1 — 케이스 4개 / 경계값 0·단위 변환 1·판정 순서 1·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 4개(엑심베이 언어 둘 전개 포함), 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 integration 부분 충족 · TC-011·020·033 의 5건 중 4건 통과. 1건(033 의 리듀서 줄)은 checkoutPayReducer(TASK-10) 의존이라 실패. V1 unit 충족 · start-checkout.test.ts. V2 getPortOneConfig 호출은 start-checkout.ts 한 곳의 sell 판정 뒤이고 build green. V3 unit 충족 · `paymentId 를 뺀 국내 checkout 이 globalLaunch:false 결과와 같다`. 기존 lib/__tests__ 는 고침 없이 래퍼 green | skip: graphify-out/graph.json 없음. startCheckout 은 export 시그니처 불변(스텁 몸체만 채움). caller 는 sale-screens.tsx·인수 테스트·unlock-checkout.ts | 안 돌림(래퍼만 허용). 스텁(늘 store_failed)에서는 sale_unavailable·channel_unavailable·ready 단언이 실패한다. `판매 불가 요청은 …` 시험은 vi.fn 스파이 호출 수 0 을 보고 store 시험은 vi.spyOn(createPending) 호출 수를 본다고 코드로 확인 | 테스트: apps/web/server/global-launch/__tests__/start-checkout.test.ts ← V1·V2·V3 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 6·null 빈값 3·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>모킹: getPortOneConfig 스파이 ← V2, getPurchaseStore 스파이 ← V2 (호출 시점의 유일한 관측점 2개)<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 integration 의존 · start-outcome 인수 TC-048 줄은 TASK-10 몫. unit 충족 · checkout-start-outcome.test.ts | skip: 두 함수 모두 호출하는 곳이 인수 테스트뿐인 스텁이었음 | 안 돌림(래퍼만 허용). 스텁(늘 unknown)에서는 ready 단언과 code 전달 단언이 실패한다고 코드로 확인 | 테스트: apps/web/components/global-launch/__tests__/checkout-start-outcome.test.ts ← V1 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 4·화면 동작 2<br>테스트 이름: 제목 7개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 호출 자리 표 반영(위 3절). V3 기존 unlock·unlockGate 시험은 고침 없이 래퍼 green. unit 충족 · unlock-checkout.test.ts | graphify skip: graph.json 없음. FormState.checkout 은 합집합으로만 넓혀 기존 접근을 유지. 읽는 곳은 CheckoutForm·checkout-start-outcome·시험으로 Read 확인 | 안 돌림(래퍼만 허용). 국내 갈래를 늘 startCheckout 으로 보내면 국내 시험의 createPending 0회 단언과 paymentId pay-core 단언이 실패한다고 코드로 확인 | 테스트: apps/web/server/global-launch/__tests__/unlock-checkout.test.ts ← V1·V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 5·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>모킹: purchase-store 모듈 대체 1개(startCheckout 이 끌어오는 DB 연결을 막으며 판정과 무관)<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 integration 부분 충족 · afterEach 머리 단언(payButtonCount 2·0, hangulCount 1·1·0)이 통과해 TC-011·020·033 중 4건 green | skip: 시험 도움 모듈 몸체만 채움(export 시그니처 불변) | 안 돌림. 스텁(0 반환)에서는 머리 단언이 실패한다는 것이 문서 판정 5 의 전제 | 테스트: 미작성 — 시험 도움 모듈 몸체이고 인수 테스트 afterEach 의 expectHeads 가 단언한다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 스텁 현황(작성 시점): 몸체가 빈 것은 `channel.ts` 의 `toPortOneAmount`·`fromPortOneAmount`(0 반환), `portone-config.ts` 의 `getPortOneConfig`, `sale-offer.ts` 다섯 함수(`domesticPriceKrw` 0 · `saleContextFor` 늘 unknown · `resolveSaleOffer` 늘 KRW 0 · `formatPriceLine` null · `formatKrwDigits` 빈 문자열), `checkout-params.ts` 의 `buildCheckoutParams`, `start-checkout.ts` 의 `startCheckout`(늘 `store_failed`), `checkout-start-outcome.ts` 두 함수(늘 unknown), `sale-screens.tsx` 의 `payButtonCount`(0), `locale-screens.tsx` 의 `hangulCount`(0). 이미 채워진 것은 `formatMajorAmount`(TASK-2), `getSaleContext` 위임, `startCheckoutForTest`, `TEST_PORTONE_CONFIG`·`TEST_PORTONE_CONFIG_NO_EXIMBAY`, `FormState.rejectCode` 칸입니다.
- 지금 red 인 시험: `start-checkout.test.ts` 의 TC-011 · TC-020 · TC-033 `it` 다섯 개(011 하나, 020 하나, 033 셋) 전부입니다. 본문 단언이 스텁 때문에 실패하고 `afterEach` 의 `payButtonCount`·`hangulCount` 단언도 각 `it` 를 실패시킵니다. `checkout-price.test.ts`(TC-009·032·040)·`start-outcome.test.ts`(TC-034·048)·`offer-area.test.ts` 등은 화면 task(TASK-9·10)가 필요해 이 task 합격선이 아닙니다.
- 실행하지 못한 확인: 포트원 V2 USD 단위와 엑심베이 `customer` 문서 확인(TASK-0a 대응표 392행), 로컬 `ultra.config.json` 이 CI 와 같은지(393행). 둘 다 이 task 의 전제로만 둡니다.
- 결제 확인 전 행이 `isUnlocked` 로 열린 구매로 읽히는지는 이 task 에서 확인하지 않았습니다. 국내 갈래는 행을 만들지 않아 영향이 없습니다. 엑심베이 행의 열림 판정은 TASK-2·4 몫입니다.
