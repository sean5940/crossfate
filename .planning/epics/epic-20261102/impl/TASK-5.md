<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-03
last-reviewed: 2026-11-03
status: draft
epic-key: epic-20261102
task-id: TASK-5
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/tasks/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 결제 화면이 그려질 때 checkout_view 를, 동의 칸을 통과해 결제창을 열기 직전에 purchase_button_click 을 보내고 GA4 가 막혀도 결제창 열기를 300ms 안에 이어간다

## 판정 요약

- 만드는 것: luck-deep·match-deep 결제 구획(`SaleCheckoutForm`)이 그려질 때 `<TrackOnMount event="checkout_view" params={{ product }} />` 를 한 번 단다. `CheckoutPayFlow` 에는 선택 prop `trackedProduct` 를 더한다. 결제 시작이 `ready` 를 낸 뒤 결제창을 여는 호출은 `openCheckoutWithTracking(product, …)` 로 감싼다. 감싼 호출은 Promise 로 결과를 기다려 지금의 `paid`·`cancelled`·`failed` 갈래와 throw 처리가 그대로 돌게 한다. 화면 배치·문구는 바꾸지 않는다.
- 지금 판정할 것:
  1. `checkout_view` 자리가 task 2절 첫 글머리와 다르다. task 와 TASK-0a 대응표는 결제 화면이 `result/[id]/checkout`·`match/[id]/checkout` 별도 주소라고 적었다. 실제로 그 route 는 기간 상품(year-deep 등)의 결제 화면이며 `PeriodCheckoutSection` 을 그린다(`result/[id]/checkout/page.tsx` 33~41행). luck-deep·match-deep 결제 구획은 결과 페이지(`result/[id]/page.tsx` 399행)와 궁합 페이지(`match/[id]/page.tsx` 265행) 안 `Paywall` 블록이다. ADR-0024 2.4 의 「결제 화면이 결과·궁합 페이지 안 블록이면 그 블록이 그려질 때 한 번」 갈래를 따른다. 그래서 이벤트는 `SaleCheckoutForm` 마운트 때 한 번 나간다. 블록이 스크롤로 화면에 들어왔는지는 보지 않는다. 인수 시험(TC-024)이 마운트 한 번을 기대하므로 이 방향으로 간다.
  2. 판매 불가 결제 구획(`sale.kind === "unavailable"`, EU·영국 등)은 `SaleCheckoutForm` 을 거치지 않아 `checkout_view` 가 나가지 않는다. 살 수 없는 화면은 결제 화면으로 세지 않는다는 가정이다. 시험이 이 갈래를 보지 않는다(TC-025 거절 케이스는 그릴 때 KR 이고 시작 때 GB 라 판매 구획이 그려진다).
  3. 결제창 열기가 GA4 응답 대기 때문에 최대 300ms 늦어진다. task V2 와 ADR-0024 2.4 가 요구한 값이다. 결제 시작 서버 호출이 이미 사용자 클릭 뒤 비동기라 이 지연이 새 제약(팝업 차단 등)을 만들지 않는다고 본다.
- 남은 위험: (a) 결제창을 여는 경로를 감싸는 high risk 변경이다. `next` 가 두 번 불리면 결제창이 두 번 열린다. `trackEventThen` 의 한 번 보장(`done` 플래그)에 기대며 감싼 쪽은 `resolve` 를 한 번만 부르는 구조라 이중 개방이 나지 않는다. (b) 옛 갈래 `LegacyCheckoutForm` 은 이벤트를 달지 않는다. 운영 결과·궁합 페이지는 항상 `sale` 을 넘기므로 luck-deep·match-deep 은 `SaleCheckoutForm` 으로만 간다고 본다(`CheckoutForm.tsx` 64~66행. 기간 상품과 `initialPhase` 시험만 옛 갈래). (c) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(skipped_format=1)를 냈다. task 의 「검증 기준」 V 줄이 `- [ ] V1 [widget]:` 꼴이라 스크립트가 V 를 못 읽었다. 배정은 task 의 V1~V4 를 손으로 대조해 모두 4절에 넣었다. graphify 도 쓰지 못했다(5절). (d) V4 의 CIC-0001 다섯 명령 전체와 base 대비 회귀는 워커의 `gate_verify.sh` 가 돌려야 알 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `checkout_view` 를 task 가 가정한 별도 결제 주소가 아니라 결과·궁합 페이지 안 `SaleCheckoutForm` 마운트로 단다(위 1번). 블록이 화면 아래에 있어도 페이지를 열면 나간다 | 오케스트레이터(무인 모드면 기본 채택) | 기본은 마운트 시점 채택. 스크롤로 화면에 들어올 때 보내려면 ADR-0024 2.4 와 TC-024(마운트 직후 1건 기대)를 먼저 고쳐야 한다 |

## 1. 가정·전제

- A1: 컨테이너 대안은 해당 없음. 새 화면이나 모달을 만들지 않고 기존 결제 구획에 이벤트만 단다. 별도 주소 route 를 새로 만들지 않는다.
- A2: 결제 구획은 `Paywall` → `CheckoutForm` → `SaleCheckoutForm` → `CheckoutPayFlow` 로 이어진다. 시험 진입점 `checkoutFlowScreenElement`(`global-launch/__tests__/sale-screens.tsx`)는 `checkoutScreenElement`(`open-step/__tests__/premium-screens.tsx`)를 거쳐 같은 `Paywall` 을 그린다. `phase` 를 고르지 않으면 `sale` 이 붙어 `SaleCheckoutForm` 갈래를 탄다. 그래서 운영 코드의 두 자리가 시험에 그대로 든다.
- A3: `CheckoutPayFlow` 를 쓰는 운영 코드는 `SaleCheckoutForm` 하나뿐이다(qmd lex 결과: 운영 1곳과 시험 `checkout-pay-flow.test.tsx`). `SaleCheckoutForm` 은 `CheckoutForm` 한 곳이 `!legacy.period && initialPhase === undefined && sale.kind === "sell"` 일 때만 쓴다. 기간 상품 결제(`group/[id]/checkout` 포함)는 `PeriodCheckoutSection` 이라 `CheckoutPayFlow` 에 오지 않는다. 그룹 결제는 이 task 에서 손대지 않는다.
- A4: 상품 값은 `SaleCheckoutForm` 이 `product.id` 에서 좁힌다. `product.id` 가 `luck-deep` 또는 `match-deep` 이면 그 값이고 아니면 `undefined` 다. `undefined` 면 `checkout_view` 도 달지 않고 `CheckoutPayFlow` 는 이벤트 없이 바로 연다. `events.ts`(TASK-2 소관)는 건드리지 않는다.
- A5: `openCheckoutWithTracking(product, open)` 의 `open` 은 void 콜백이다. `CheckoutPayFlow.run()` 은 결과를 기다려야 하므로 `new Promise` 로 감싸 `open` 콜백 안에서 `resolve(opener.open(checkout))` 를 부른다. `opener.open` 이 동기로 던지면 `reject` 로 돌려 기존 `catch` 가 `failed`/`unknown` 으로 처리한다. 비동기 거부도 같다. `next` 가 한 번만 불리므로 `resolve`/`reject` 도 한 번이다.
- A6: 상태 기계(`checkoutPayReducer`)·`start` 호출 한 번 규칙·`runningRef` 이중 누름 방지·`beforeStart` 는 그대로다. `dispatch({ type: "started" })` 도 이벤트 감쌈 앞의 자리 그대로라 진행 중 표시는 300ms 대기 동안 이미 보인다.
- A7: `purchase_button_click` 은 `started` 뒤(결제 시작이 `ready`)에만 나간다. 동의 칸이 비면 버튼이 `disabled` 라 이 자리에 오지 않는다. 결제 시작 거절(`rejected`)도 이 자리에 오지 않는다. 별도 가드를 더하지 않는다.
- A8: `TrackOnMount`(TASK-2)는 ref 로 마운트 한 번만 보낸다. `SaleCheckoutForm` 안 상태 변화(`starting`·`confirming`·`agreed`)로 다시 그려져도 같은 인스턴스라 다시 나지 않는다. 안내 접힘 토글(`CheckoutNoticeFold` 의 `useState`)도 무관하다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/premium/SaleCheckoutForm.tsx` | 수정 | luck-deep·match-deep 일 때 `TrackOnMount`(`checkout_view`)를 달고 `CheckoutPayFlow` 에 `trackedProduct` 를 넘긴다. `product.id` 를 `CheckoutProduct` 로 좁히는 지역 값 하나 | qmd, read |
| `apps/web/components/global-launch/CheckoutPayFlow.tsx` | 수정 | 선택 prop `trackedProduct?: CheckoutProduct` 추가. `run()` 의 결제창 열기(100행)를 `openCheckoutWithTracking` 으로 감싸는 지역 함수로 바꾼다. 나머지 흐름은 그대로 | qmd, read |
| `apps/web/components/global-launch/__tests__/checkout-pay-flow-tracking.test.tsx` | 신규 | 감싼 호출이 새로 쓴 판정(결제창이 던질 때 실패 처리, `trackedProduct` 가 없을 때 이벤트 없음)을 단위로 고정 | read |
| `apps/web/lib/analytics/client.ts` | 읽기 전용 | `openCheckoutWithTracking`·`trackEvent`·`trackEventThen` 을 import 해 쓴다. 고치지 않는다 | read |
| `apps/web/components/analytics/TrackOnMount.tsx` | 읽기 전용 | `checkout_view` 를 다는 컴포넌트. 고치지 않는다 | read |
| `apps/web/lib/analytics/events.ts` | 읽기 전용 | `CheckoutProduct` 타입을 import 한다. 고치지 않는다 | read |

**손대지 말 것**: `apps/web/components/Paywall.tsx`(unavailable 갈래·고정 막대), `apps/web/components/premium/CheckoutForm.tsx`(`LegacyCheckoutForm` 결제창 열기 effect 포함), `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`·`CheckoutNoticeFold.tsx`(TASK-4 배치), `apps/web/components/global-launch/checkout-pay-state.ts`(리듀서), `apps/web/lib/analytics/*`(TASK-2), 결제 대행 요청 값을 만드는 서버 쪽(`startCheckout`·`withDomesticDefaults`·`withOverseasCustomer`)과 결제 확인·복귀, `test/acceptance/**` 와 `integration_test/acceptance/**`, 기존 `checkout-pay-flow.test.tsx`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결제 구획이 그려질 때 checkout_view 를 한 번 보낸다 | `apps/web/components/premium/SaleCheckoutForm.tsx` | `corepack pnpm exec vitest run test/acceptance/epic-20261102/checkout-events.test.tsx -t "TC-epic-20261102-024"` 가 통과한다. 기존 결제 흐름 시험이 안 깨진다 |
| 2 | 결제 시작 뒤 결제창을 열기 전에 purchase_button_click 을 보내고 300ms 안에 이어간다 | `apps/web/components/global-launch/CheckoutPayFlow.tsx`, `apps/web/components/premium/SaleCheckoutForm.tsx`, `apps/web/components/global-launch/__tests__/checkout-pay-flow-tracking.test.tsx` | `corepack pnpm exec vitest run test/acceptance/epic-20261102` 와 `corepack pnpm exec vitest run apps/web/components/global-launch/__tests__` 가 통과한다 |

두 batch 의 verification_commands 는 같다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102`. 인수 테스트 확인용으로 `corepack pnpm exec vitest run test/acceptance/epic-20261102` 를 함께 돌려도 된다.

batch 2 가 판정을 새로 쓰는 부분은 `trackedProduct` 가 없을 때의 분기(null 빈값)와 결제창이 동기로 던질 때의 실패 처리, 이벤트가 결제창 호출보다 앞이라는 순서(판정 순서)다. 앞 둘은 새 단위 시험 파일이 받고 그 파일이 batch 2 포함 파일에 든다. 순서는 인수 시험 TC-025 가 이미 단언한다.

batch 1 은 파일 1개이고 batch 2 는 파일 3개다. 변경 줄 수는 합쳐 100줄 안쪽이다. batch 1 에서 `SaleCheckoutForm` 에 지역 값(`trackedProduct`)을 만든다. batch 2 는 같은 값을 `CheckoutPayFlow` 에 넘기므로 batch 1 위에서 이어진다.

구현 메모(워커용 최소 안내이며 코드는 워커가 쓴다):

- `SaleCheckoutForm`: `const trackedProduct: CheckoutProduct | undefined = product.id === "luck-deep" || product.id === "match-deep" ? product.id : undefined;` 를 만든다. 폼 안 첫 자리에 `{trackedProduct && <TrackOnMount event="checkout_view" params={{ product: trackedProduct }} />}` 를 둔다. `TrackOnMount` 는 `null` 을 그리므로 DOM 이 바뀌지 않는다(golden 비교에 영향 없음).
- `CheckoutPayFlow`: `run()` 안에서 `const payment = opener ?? getPaymentWindowOpener();` 를 잡는다. `trackedProduct` 가 있으면 `new Promise<PaymentWindowResult>((resolve, reject) => openCheckoutWithTracking(trackedProduct, () => { try { resolve(payment.open(outcome.checkout)); } catch (error) { reject(error); } }))` 를 `await` 한다. 없으면 `payment.open(outcome.checkout)` 를 기존 `try`/`catch` 안에서 `await` 한다. `PaymentWindowResult` 타입은 `./payment-window` 에서 가져온다(이미 `PaymentWindowOpener` 를 가져오는 줄에 더한다). `getPaymentWindowOpener()` 호출 시점은 기존과 같게 `started` 뒤 결제창 열기 직전이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | widget | `test/acceptance/epic-20261102/checkout-events.test.tsx` 의 TC-024 두 상품: 결제 구획을 그린 뒤 `checkout_view` 1건(매개변수 `{ product }`)이고 안내 접힘을 펼쳤다 접어도 1건이며 `purchase_button_click`·`home_` 이벤트는 0건 | V1 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-024(상품마다 `checkout_view` 정확히 1건, 접힘 조작에 늘지 않음, 다른 이벤트 0)와 TC-epic-20261102-025(빈 동의 칸 0건·결제창 0, 채우면 1건이고 `opener.open` 보다 앞, 결제 시작 오류면 0건·결제창 0)의 테스트가 모두 통과한다. |
| V1 | 2 | widget | 같은 파일 TC-025 세 케이스: 동의 칸을 비운 채 누르면 `purchase_button_click` 과 `opener.calls` 모두 0. 체크하고 누르면 `purchase_button_click` 1건(매개변수 `{ product }`)이고 기록기에서 `gtag.purchase_button_click` 이 `opener.open` 보다 앞. 서버 시작 거절(`startCountry: "GB"`)이면 둘 다 0 | V1 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-024(상품마다 `checkout_view` 정확히 1건, 접힘 조작에 늘지 않음, 다른 이벤트 0)와 TC-epic-20261102-025(빈 동의 칸 0건·결제창 0, 채우면 1건이고 `opener.open` 보다 앞, 결제 시작 오류면 0건·결제창 0)의 테스트가 모두 통과한다. |
| V1 | 2 | widget | `apps/web/components/global-launch/__tests__/checkout-pay-flow-tracking.test.tsx`: `trackedProduct` 없이 눌러도 결제창 1번이고 `purchase_button_click` 0건. `trackedProduct` 가 있고 `opener.open` 이 던져도 실패 안내가 뜨고 결제창 호출은 1번 | V1 [widget]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-024(상품마다 `checkout_view` 정확히 1건, 접힘 조작에 늘지 않음, 다른 이벤트 0)와 TC-epic-20261102-025(빈 동의 칸 0건·결제창 0, 채우면 1건이고 `opener.open` 보다 앞, 결제 시작 오류면 0건·결제창 0)의 테스트가 모두 통과한다. |
| V2 | 2 | widget | `test/acceptance/epic-20261102/ga4-privacy.test.tsx` TC-026: 메인·카드 셋·결제 흐름을 돌린 뒤 이벤트 차례가 `home_view`, `home_card_click` 셋, `checkout_view`, `purchase_button_click` 이다. 사용자 정의 키는 허용 키만 나가고 `config` 의 `send_page_view` 는 false 이며 `page_location` 은 `https://crossfate.app/result/_` 다. 수집 문자열 S 에 생년월일·출생지·RID·MID·OID 가 0번 든다. 같은 파일의 `sanitizePageUrl` 표 케이스 | V2 [widget]: 같은 실행에서 TC-epic-20261102-026(허용 셋 밖 사용자 정의 매개변수 0, 수집 문자열 S 에 생년월일·출생지·RID·MID·OID 0번, config 의 `send_page_view` false·`page_location` `https://crossfate.app/result/_`, `sanitizePageUrl` 표)과 TC-epic-20261102-027(측정 ID 없음·차단·throw 세 경우 모두 카드 이동 1번·결제창 1번, 차단은 300ms 뒤 1번, 잡히지 않은 오류 0)의 테스트가 모두 통과한다. |
| V2 | 2 | widget | `test/acceptance/epic-20261102/ga4-failure.test.tsx` TC-027 세 케이스: 측정 ID 없음과 gtag 가 던짐은 결제창 호출이 바로 1번이다. 콜백 없이 막히면 `advanceTimersByTimeAsync(0)` 뒤 0번이고 300ms 뒤 1번이며 더 옮겨도 1번이다. 잡히지 않은 오류는 0 | V2 [widget]: 같은 실행에서 TC-epic-20261102-026(허용 셋 밖 사용자 정의 매개변수 0, 수집 문자열 S 에 생년월일·출생지·RID·MID·OID 0번, config 의 `send_page_view` false·`page_location` `https://crossfate.app/result/_`, `sanitizePageUrl` 표)과 TC-epic-20261102-027(측정 ID 없음·차단·throw 세 경우 모두 카드 이동 1번·결제창 1번, 차단은 300ms 뒤 1번, 잡히지 않은 오류 0)의 테스트가 모두 통과한다. |
| V3 | 2 | widget | `test/acceptance/epic-20261102/golden-unchanged.test.tsx` 의 TC-019·020(GA4 대역 없이 결제창 1번. 결제 요청 인자와 실패·다시 시도 불변). 이 task 의 `[golden]` 표기는 게이트 값이 아니라 골든 TC 를 뜻한다. vitest 로 렌더해 단언하므로 `widget` 으로 적는다 | V3 [golden]: 같은 실행에서 TC-epic-20261102-019·020 의 테스트가 여전히 통과한다(이벤트 감쌈이 결제 요청 인자와 실패·다시 시도를 바꾸지 않았다). |
| V4 | 1, 2 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` 가 CIC-0001 다섯 명령을 순서대로 돌려 모두 종료 코드 0 이다. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다(global-launch 결제 흐름 시험 `checkout-pay-flow.test.tsx` 포함) | V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(global-launch 결제 흐름 시험 포함). |

## 5. 리스크·트레이드오프

- 리스크 1 (결제창 이중 개방): `trackEventThen` 의 `finish` 가 `done` 플래그로 `next` 를 한 번만 부른다(`client.ts` 118~123행). 대응: `CheckoutPayFlow` 쪽은 `next` 콜백 안에서만 `resolve`/`reject` 를 부르고 별도 타이머를 두지 않는다. TC-027 「더 옮겨도 1번」이 지킨다.
- 리스크 2 (감싼 호출 안 throw): `payment.open` 이 동기로 던지면 Promise 생성자 바깥으로 새어 `trackEventThen` 의 `finish` 안에서 터질 수 있다. 대응: `next` 콜백을 `try`/`catch` 로 감싸 `reject` 로 돌린다(위 구현 메모). 새 단위 시험이 이 갈래를 고정한다.
- 리스크 3 (결제창 지연 300ms): GA4 가 허용돼 있는데 응답이 없으면 결제창이 300ms 늦다. 대응: 상한이 `ANALYTICS_HANDOFF_TIMEOUT_MS` 로 고정이라 늘지 않는다. 동의가 없거나 거부이거나 gtag 가 없으면 지연 없이 바로 열린다(ADR-0024 2.4 `trackEventThen`).
- 리스크 4 (PII): 이벤트에는 `product` 한 값만 실린다. `trackEvent` 가 `sanitizeEventParams` 와 `sanitizePageUrl` 을 거치므로 이 task 가 새 값을 싣지 않는다. TC-026 이 수집 문자열에서 생년월일·RID·MID·OID 를 검사한다.
- 리스크 5 (옛 갈래): `LegacyCheckoutForm` 은 이벤트가 없다. 기간 상품 결제는 이 에픽 지표 밖이다(`ANALYTICS_PARAM_VALUES.product` 가 luck-deep·match-deep 뿐). 운영의 luck-deep·match-deep 은 항상 `sale` 이 붙는다. `sale` 없이 `Paywall` 을 그리는 새 호출이 생기면 이벤트가 빠진다.
- 공용 심볼 fan-in: `CheckoutPayFlow`(export 컴포넌트) 호출처는 qmd lex 로 운영 1곳(`SaleCheckoutForm`)과 시험 1곳이다. 새 prop 은 선택이라 기존 호출은 그대로 컴파일·동작한다. caller 5 이하라 batch 분할이나 호환 전략 추가가 필요 없다. graphify skip 사유: worktree 라 graphify MCP 가 막혀 있고 `.planning/graphify-out/graph.json` 이 없다. 위 caller 수는 qmd lex 한 번과 `SaleCheckoutForm`·`CheckoutForm` 직접 읽기로 얻은 것이며 대조군 질의는 하지 못했다. `SaleCheckoutForm` 은 `CheckoutForm.tsx` 한 곳에서만 쓰인다고 읽었다.
- 도구 제약: 이 세션의 Bash 가 일부 명령을 거부했고 재귀 grep 은 hook 이 막았다. 영향 파일은 단일 파일 Read 와 qmd 로 확인했다. 표의 경로는 모두 Read 로 실재를 확인했거나(신규 시험 파일 제외) 신규 파일이다.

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
| 1 | V1(checkout_view 쪽) 충족 · widget test/acceptance/epic-20261102/checkout-events.test.tsx TC-024 두 상품 green. V1 의 TC-025 purchase_button_click 쪽은 batch 2 몫(체크 뒤 클릭 케이스 red 는 예상대로). V4 충족 · static gate_verify.sh 다섯 명령 green(GATE_VERIFY_RESULT=green checks=5 sha=995012c3) | skip: worktree 라 graphify MCP 차단. 공용 심볼 변경 없음(SaleCheckoutForm 의 export·props 불변, 지역 값과 import 만 추가) | 안 돌림: 이 worktree 에서 git stash 금지라 되돌려 보지 않았다. TC-024 가 이벤트 한 줄 없이는 checkout_view 1건을 낼 수 없는 구조라 판별자는 TC-024 자체다 | 테스트: 미작성 — 분석 이벤트를 보낼지 가르는 판정은 test-conventions 「쓰지 않는 것」 대상이고 인수 TC-024 가 이미 동작을 단언한다<br>테스트 이름: 새 제목 0개, 점검 대상 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(purchase_button_click 쪽) 충족 · widget test/acceptance/epic-20261102/checkout-events.test.tsx TC-025 세 케이스 green, widget apps/web/components/global-launch/__tests__/checkout-pay-flow-tracking.test.tsx 3건 green. V2 충족 · widget ga4-privacy.test.tsx TC-026, ga4-failure.test.tsx TC-027 green. V3 충족 · widget golden-unchanged.test.tsx TC-019·020 green. V4 충족 · static gate_verify.sh 다섯 명령 green(GATE_VERIFY_RESULT=green checks=5 sha=12ea1938, 첫 실행은 usd-reference-pages 한 건이 JSON 읽기 경합으로 빨갛다가 재실행에서 green) | skip: worktree 라 graphify MCP 차단. CheckoutPayFlow 에 선택 prop trackedProduct 추가(필수 아님이라 기존 호출 호환). 호출처는 qmd 로 얻은 운영 1곳(SaleCheckoutForm)과 시험 1곳(checkout-pay-flow.test.tsx)이라 5 이하 | 안 돌림: 이 worktree 에서 git stash 금지라 되돌려 보지 않았다. 판별자는 TC-025(체크 뒤 gtag.purchase_button_click 이 opener.open 보다 앞)와 새 시험의 gtag 1건 단언이다 | 테스트: apps/web/components/global-launch/__tests__/checkout-pay-flow-tracking.test.tsx ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 2<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 제목 1(대상 상품 없음)은 null 빈값 갈래, 제목 2는 제목 1의 양성 대조, 제목 3은 결제창이 동기로 던질 때 실패 처리로 가는 화면 동작이다. 이벤트를 보낼지 가르는 판정 자체는 인수 TC-025 가 단언하고 여기서는 결제창 호출 수와 실패 처리를 본다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 신규 시험 파일(`checkout-pay-flow-tracking.test.tsx`)은 기존 `checkout-pay-flow.test.tsx` 의 `// @vitest-environment jsdom` 머리와 `mount` 모양을 따른다. GA4 대역과 측정 ID 설정은 `apps/web/lib/analytics/__tests__/client.test.ts` 와 `gtag-probe.ts`(`installGtagProbe`)가 쓰는 방식을 따른다. 테스트 이름과 주석은 한국어로 쓴다. 인수 시험(`test/acceptance/**`)은 고치지 않는다.
- TASK-4 impl 문서 A2 도 결제 화면을 별도 주소라고 적었으나 이 task 가 확인한 사실은 위 1번이다. TASK-0a 대응표의 「결제 화면」 행은 기간 상품 route 를 가리킨 것으로 보이며 정정은 이 task 범위 밖이다.
