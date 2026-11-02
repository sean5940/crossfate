<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: global-launch
task-id: TASK-5
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/tasks/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 환불 스크립트가 엑심베이 달러 구매를 국내와 같은 판정으로 보고 구매 기록의 통화·금액 그대로 취소를 요청하며 채널별 결제 확인 건수 스크립트를 둔다

## 판정 요약

- 만드는 것: 세 가지다. 첫째 TS 환불 모듈이 취소 요청에 구매 기록의 `currency` 를 싣고 USD 취소는 보내기 전에 포트원 결제 통화를 `PaymentLookup` 으로 확인한다. 끝 JSON 줄에도 `currency` 를 싣는다. 둘째 운영자가 실제로 돌리는 `scripts/ops/refund*.mjs` 의 환불 출력이 달러 금액을 `US$1.99` 로 적는다. 셋째 새 운영 스크립트 `scripts/ops/count-purchases-by-channel.mjs` 가 채널별 결제 확인 건수와 환불 건수를 낸다. 판정(`decideRefund`)의 순서와 기간은 바꾸지 않는다. UI 는 없다.
- 지금 판정할 것:
  1. task 범위와 V3 가 부딪힌다. 범위 첫 항목(`tasks/TASK-5.md` 2절)과 ADR-0013 6절은 `decideRefund` 의 `refund` 갈래에 `currency` 를 더하라고 한다. 그런데 `decide-refund.test.ts` 의 134·140·205 행이 `toEqual({ kind: "refund", amount, inquiryAt })` 로 갈래 전체를 견주므로 칸이 늘면 그 기대 줄을 고쳐야 한다. V3 는 기대 줄 수정을 막는다(`cancel` 인자 단언만 예외). 기본값은 V3 를 지키는 쪽이다. `decideRefund` 를 건드리지 않고 `runRefund` 가 `purchase.currency` 를 직접 읽는다(결과의 `currency` 는 이미 이 값이다). 대가로 ADR 6절의 `RefundDecision.currency` 는 이 task 에서 안 생긴다. 반대로 가려면 세 기대 줄에 `currency: "KRW"` 만 더하도록 V3 를 넓혀야 한다.
  2. 같은 이유로 `RefundRunResult.currency` 도 필수로 조이지 않고 선택 칸으로 둔다(ADR 6절은 필수). `run-refund-output.test.ts` 의 `REFUNDED` 와 `refund-output.test.mjs` 의 환불 사례가 `currency` 없이 만든 결과라 필수로 조이면 그 사례를 고쳐야 한다. 선택 칸이면 두 사례의 줄과 JSON 이 전과 같다(`JSON.stringify` 가 `undefined` 칸을 뺀다). `runRefund` 는 늘 값을 채운다. `PaymentCanceller.cancel` 입력의 `currency` 만 필수로 조인다. 이때 `payment-canceller.test.ts` 의 `REQUEST` 한 줄에 `currency: "KRW"` 를 더한다(V3 가 허용하는 `cancel` 인자 칸 추가다).
  3. 운영자가 돌리는 도구는 `.mjs` 다. TS `runRefund` 와 `getPaymentCanceller` 는 `apps/web` 비시험 코드에서 부르는 곳이 없다(Grep). `refund-output.mjs` 는 환불 줄을 `${amount}원` 으로 고정해 두면 달러 환불이 `전액 199원 취소 요청함` 으로 찍힌다. 이 파일은 머리 주석이 "한쪽을 고치면 다른 쪽도 본다" 고 정한 사본이다. 기본값은 batch 2 를 더해 사본을 맞추는 것이다(task 범위 목록에 없는 확장이다). 반대로 가면 batch 2 를 빼야 한다. 그러면 V1 은 통과하지만 운영자가 보는 출력은 `199원` 으로 남는다.
  4. 통화 확인 범위. 기본값은 `currency !== "KRW"` 일 때만 `PaymentLookup` 으로 결제 통화를 읽는 것이다. KRW 취소는 전과 같이 포트원 호출 1회다. `payment-canceller.test.ts:57` 이 `fetch` 1회를 단언해서 KRW 에도 조회를 끼우면 V3 가 깨진다.
  5. 새 스크립트는 D1 대상으로 `--local` 또는 `--remote` 를 꼭 받는다(`refund.mjs` 와 같고 기본값이 없다). task V2 의 `node <경로> --channel eximbay` 는 단위 테스트가 `main(["--channel","eximbay","--local"], …)` 에 D1 대역을 넘기는 꼴로 돌린다.
- 남은 위험: 판정 1·2·3 이 승인에서 뒤집히면 batch 와 시험 파일이 바뀐다. 포트원이 USD 결제의 부분 금액 취소를 받는지는 시험으로 못 보고 운영 첫 환불 때 운영자가 콘솔에서 본다(ADR-0013 3절 리스크). 이 task 의 시험은 요청 값만 본다. `scripts/ops` 환불은 포트원이 읽어 준 결제 금액을 그대로 취소 금액으로 쓰므로(`refund-run.mjs:169`) 달러 취소 금액 자체는 이미 맞고 고칠 것은 출력뿐이다. 인수 테스트 TC-018(`count-by-channel.test.ts`)은 TS 함수만 보고 새 스크립트는 안 본다. 스크립트는 `.mjs` 가 TS 를 import 하지 못해 SQL 한 문장을 사본으로 가진다(5절 리스크 4). 일치는 새 단위 테스트가 지킨다. graphify 는 worktree 에서 막혀 fan-in 을 Grep 으로 셌다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `RefundDecision.currency` 를 이 task 에서 더하나 | 승인자 | 기본값은 "안 더함(V3 준수)". 더하려면 `decide-refund.test.ts` 세 기대 줄 수정을 V3 예외로 허용 |
| `RefundRunResult.currency` 를 필수로 조이나 | 승인자 | 기본값은 "선택 칸 유지". 조이려면 `run-refund-output.test.ts`·`refund-output.test.mjs` 환불 사례에 `currency` 를 더하는 것을 허용 |
| `.mjs` 환불 출력 사본을 맞추는 batch 2 를 이 task 에 넣나 | 승인자 | 기본값은 "넣는다". 빼면 batch 2 를 지우고 운영자 출력이 `199원` 으로 남는 것을 받아들인다 |
| KRW 취소에도 통화 확인을 끼우나 | 승인자 | 기본값은 "USD 만". 끼우려면 `payment-canceller.test.ts` 의 `fetch` 1회 단언 두 곳을 고쳐야 한다(V3 위반) |

## 1. 가정·전제

- A1: 선행 산출물은 실제 구현이다(읽어서 확인). `apps/web/server/payment/channel.ts` 의 `formatMajorAmount`(USD 199 는 `1.99` 이고 KRW 는 원 그대로)가 있다. `apps/web/server/purchases/count-by-channel.ts` 의 `countConfirmedByChannel` 은 `refunded_at` 을 읽어 `refunded` 건수를 낸다. 구매 기록 `currency`·`payChannel` 칸과 `apps/web/server/payment/payment-lookup.ts` 의 `createPortOneLookup(apiSecret, fetchImpl?)`·`toPaidPayment`(TASK-4)도 구현돼 있다. `PaidPayment.currency` 는 포트원 값을 대소문자 그대로 싣는다. `sqliteD1()`(`apps/web/lib/__tests__/sqliteD1.ts`)는 `migrations` 폴더의 파일을 전부 적용하므로 새 칸이 있는 `purchases` 표가 이미 만들어진다. `select` 에 대한 `run()` 은 `results` 를 돌려준다.
- A2: 환불 코드는 이미 일부 구현돼 있다. `formatRefundAmount(amount, currency)` 가 구현돼 있고 `format-refund-amount.test.ts` 가 두 값을 통과 중이다. `runRefund` 는 환불 결과에 `currency: purchase.currency` 를 싣고 `formatRefundOutcome` 은 `result.currency ?? "KRW"` 로 줄을 만든다. 없는 것은 셋이다. 하나는 `canceller.cancel({ paymentKey, amount, reason })` 에 `currency` 가 안 실리는 것이다. 또 하나는 `PaymentCanceller.cancel` 입력의 `currency` 가 선택 칸인 것이다. 마지막은 끝 JSON 환불 갈래에 `currency` 가 없는 것이다.
- A3: 취소 금액은 구매 기록의 `amount`(최소 단위)를 그대로 쓴다. 원화 환산은 어디에도 없다(ADR-0013 2절·AC-global-launch-021). USD 199 는 `{ amount: 199, currency: "USD" }` 로 나가고 포트원 본문은 전과 같은 `currentCancellableAmount: 199` 다. 요청 본문에 통화 칸을 새로 만들지 않는다(포트원 V2 취소는 결제에 묶인 통화로 받는다는 가정이고 운영 첫 환불 때 같이 본다).
- A4: 포트원 어댑터의 통화 확인은 USD 취소(`currency !== "KRW"`)에만 건다. 순서는 비밀 확인 → 통화 확인 → 취소 요청이다. 조회가 null 이거나 던지면 보내지 않고 `{ ok: false, message }` 로 끝낸다. 통화가 다를 때도 같다. 메시지에 비밀은 없다. 비밀이 없으면 전과 같은 `PORTONE_API_SECRET 이 비어 있다` 를 먼저 낸다. 조회기는 `getPaymentCanceller(deps?: { lookup?: PaymentLookup })` 로 주입할 수 있고 기본값은 `createPortOneLookup(apiSecret)` 이다. `payment-lookup.ts` 는 `@/lib/payment/env`(`@opennextjs/cloudflare`)를 끌어오므로 기존 `payment-canceller.test.ts` 의 모듈 로드가 깨지지 않게 USD 갈래 안에서 `await import("@/server/payment/payment-lookup")` 로 부른다(TASK-4 A5 와 같은 방식).
- A5: `.mjs` 환불은 `recordFromRow` 가 이미 `row.currency` 와 `row.pay_channel` 을 읽는다(`refund-decision.mjs:146`). 출력 사본 `formatRefundOutcome` 이 `result.currency` 를 받으면 되고 `runRefundFlow`(`refund-run.mjs:207`)는 포트원이 읽어 준 `payment.currency` 를 싣는다. 판정 함수(`refund-decision.mjs:120`)는 건드리지 않는다.
- A6: 새 스크립트는 `scripts/ops/count-purchases-by-channel.mjs` 다. TASK-0a 대응표는 진입점 디렉터리를 `scripts/ops/refund*.mjs` 자리까지만 정했고 파일 이름은 안 정했다. 인수 테스트도 이 경로를 import 하지 않는다(`count-by-channel.test.ts` 는 TS 함수만 부른다). 그래서 6절 진입점 이름 `count-purchases-by-channel` 을 그대로 쓴다. 꼴은 `refund.mjs` 와 같다(`export async function main(argv, env, factories)` 와 `import.meta.url` 진입 가드). D1 은 `refund-adapters.mjs` 의 `createWranglerD1({ target, wranglerEnv }).query(sql)` 로 읽는다.
- A7: 새 스크립트의 SQL 은 TS `countConfirmedByChannel` 과 같은 문장이다. `select id, currency, amount, refunded_at from purchases where settled = 1 and pay_channel = '<채널>' order by julianday(paid_at), id`. 채널은 `domestic` 과 `eximbay` 둘만 받는다. `wrangler --command` 에는 바인딩이 없어서 화이트리스트를 지난 값만 문자열에 넣는다. 금액 표기는 `formatMajorAmount` 의 `.mjs` 사본을 둔다.
- A8: 출력은 6절 진입점 명세대로다. `채널: <이름>` 줄과 `결제 확인 건수: N` 줄과 `그 가운데 환불: M` 줄이 먼저 오고 행마다 `<id> <currency> <amountMajor>` 가 오며 끝에 JSON 한 줄(`{ channel, count, refunded, purchases: [{ id, currency, amount, amountMajor }] }`)이 온다. 종료 코드는 정상 0 이고 사용법 오류와 D1 조회 실패는 1(`EXIT.USAGE`)이다.
- A9: 새 화면이 없는 task 다. 컨테이너 대안 검토는 해당 없다. 결함 수정 task 도 아니다.

## 2. 영향 파일

실재를 Read·Glob·Grep 으로 확인한 경로만 적었다. 신규 파일은 같은 폴더 형제 파일의 실재로 위치를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/refund/payment-canceller.ts` | 수정 | `cancel` 입력 `currency` 필수화와 USD 취소 전 `PaymentLookup` 통화 확인 그리고 `getPaymentCanceller(deps?)` | read |
| `apps/web/server/refund/run-refund.ts` | 수정 | `canceller.cancel` 에 `currency: purchase.currency` 를 싣고 환불 갈래 끝 JSON 에 `currency` 를 더한다 | read |
| `apps/web/server/refund/__tests__/payment-canceller.test.ts` | 수정 | `REQUEST` 한 줄에 `currency: "KRW"` 만 더한다. 기존 기대값은 그대로 | read |
| `apps/web/server/refund/__tests__/payment-canceller-currency.test.ts` | 신규 | USD 통화 확인(일치·불일치·조회 null·조회 던짐)과 KRW 는 조회 0회 | qmd |
| `apps/web/server/refund/__tests__/run-refund-usd.test.ts` | 신규 | USD 구매의 `cancel` 인자와 출력 줄과 끝 JSON `currency` 그리고 KRW 구매의 `cancel` 인자 | qmd |
| `scripts/ops/refund-output.mjs` | 수정 | 환불 줄을 통화로 가르고 JSON 에 `currency` 를 싣는다(`undefined` 면 칸이 빠진다) | read |
| `scripts/ops/refund-run.mjs` | 수정 | 환불 결과에 `currency: payment.currency` | read |
| `scripts/ops/refund-output.test.mjs` | 수정 | USD 사례를 한 건 덧붙인다(TS 정본과 줄 배열이 같은지). 기존 사례는 그대로 | read |
| `scripts/ops/refund-run.test.mjs` | 수정 | USD 결제 환불이 `환불: 전액 US$1.99 취소 요청함` 을 내는 사례를 덧붙인다 | read |
| `scripts/ops/count-purchases-by-channel.mjs` | 신규 | 채널별 결제 확인 건수 스크립트 | read |
| `scripts/ops/count-purchases-by-channel.test.mjs` | 신규 | V2: 시험 DB 로 출력 줄·JSON·인자 오류를 보고 TS `countConfirmedByChannel` 과 결과가 같은지 견준다 | qmd |

확인만 하고 고치지 않는 파일: `apps/web/server/refund/decide-refund.ts`(판정 요약 1번 기본값)와 `apps/web/server/payment/channel.ts`와 `apps/web/server/payment/payment-lookup.ts`와 `apps/web/server/purchases/count-by-channel.ts` 그리고 `scripts/ops/refund-adapters.mjs`(`createWranglerD1` 재사용)와 `scripts/ops/refund-rules.mjs`(`EXIT` 재사용)와 `scripts/ops/refund-decision.mjs`다. 인수 테스트 `integration_test/acceptance/global-launch/refund-usd.test.ts`·`count-by-channel.test.ts`와 `support/` 는 수정 금지다. `integration_test/acceptance/open-to-unlock/support/{refund-harness,stubs}.ts` 도 읽기만 한다.

**손대지 말 것**: `decideRefund` 판정 순서·기간·문의 접수 시각(열람 다음 기간). open-to-unlock 환불 TC 와 `apps/web/server/refund/__tests__/{decide-refund,format-refund-amount,run-refund,run-refund-output}.test.ts` 의 기존 기대값. KRW 줄 `환불: 전액 <금액>원 취소 요청함` 과 실행 시각 첫 줄과 종료 코드. `scripts/ops` 환불의 판정·SQL 조립(`refund-rules.mjs`·`refund-decision.mjs`·`refund-adapters.mjs`). 결제 미확인 구매의 환불(콘솔 몫). 테스트 결제 빼기와 콘솔 대조(사람 몫, NFR-global-launch-02 `verification: manual`). 90일 체크리스트 행(TASK-11). 취소·부분 취소 웹훅(`lib/payment/webhookOutcome.ts`).

## 3. Commit 로드맵

각 batch 는 1 책임에 파일 5개 이하다. 앞 batch 는 뒤 batch 없이도 `typecheck` 와 `test` 가 통과해야 한다. 커밋 메시지는 한국어로 이유를 쓴다. SDLC 에픽 task 커밋이라 `skills/commit/SKILL.md` 규칙대로 `Refs: TASK-global-launch-5, REQ-global-launch-018` 줄을 `Co-Authored-By` 와 같은 마지막 문단에 둔다. NFR·TC 는 Refs 에 넣지 않고 본문 bullet 에 적는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 환불 취소 요청에 구매 기록의 통화를 싣고 달러 취소는 결제 통화를 확인한다 | `apps/web/server/refund/payment-canceller.ts`·`apps/web/server/refund/run-refund.ts`·`apps/web/server/refund/__tests__/payment-canceller.test.ts`·`apps/web/server/refund/__tests__/payment-canceller-currency.test.ts`·`apps/web/server/refund/__tests__/run-refund-usd.test.ts` | 새 테스트 두 파일(단위 변환과 판정 순서: 통화 일치·불일치·조회 null·KRW 조회 0회). `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-03[01]"` 와 `corepack pnpm exec vitest run apps/web/server/refund` |
| 2 | 운영 환불 스크립트의 환불 출력이 달러 금액을 US$ 로 적게 한다 | `scripts/ops/refund-output.mjs`·`scripts/ops/refund-run.mjs`·`scripts/ops/refund-output.test.mjs`·`scripts/ops/refund-run.test.mjs` | 두 테스트 파일에 USD 사례 추가(단위 변환). `corepack pnpm exec vitest run scripts/ops/refund` |
| 3 | 채널별 결제 확인 건수를 읽는 운영 스크립트를 둔다 | `scripts/ops/count-purchases-by-channel.mjs`·`scripts/ops/count-purchases-by-channel.test.mjs` | 새 테스트 파일(경계값: 환불 건수 구분·결제 확인 전 제외·국내 대조·인자 오류). `corepack pnpm exec vitest run scripts/ops/count-purchases-by-channel` |

batch 1 상세:
- 첫 단계로 기존 `payment-canceller.test.ts` 를 그대로 돌려 모듈 로드가 되는지 본다(5절 리스크 3).
- `PaymentCanceller.cancel` 입력을 `{ paymentKey: string; amount: number; currency: Currency; reason: string }` 으로 조이고 스텁 주석("선택 칸이다")을 지운다.
- `getPaymentCanceller(deps: { lookup?: PaymentLookup } = {})`. `cancel` 안 순서는 비밀 확인(전과 같음) 다음 `if (currency !== "KRW")` 조회와 통화 비교 다음 전과 같은 fetch 다. 통화 비교는 `paid.currency !== currency` 로 글자 그대로 견준다.
- `runRefund` 는 `canceller.cancel({ paymentKey: purchase.paymentKey, amount: decision.amount, currency: purchase.currency, reason: CANCEL_REASON })` 를 부른다. 금액은 `decision.amount`(= `purchase.amount`) 그대로다.
- `formatRefundOutcome` 환불 갈래 JSON 에 `currency: result.currency` 한 칸을 더한다. 값이 `undefined` 면 직렬화에서 빠져 기존 사례의 JSON 이 안 바뀐다. 줄은 이미 `formatRefundAmount(result.amount, result.currency ?? "KRW")` 라 손대지 않는다.
- `run-refund-usd.test.ts` 는 `apps/web` 안에서 `run-refund.test.ts` 의 `purchase()`·`setup()` 도우미 꼴(`:19~52`)을 따라 만든다. `apps/web` 테스트가 `integration_test` 를 import 하지 않는 기존 경계를 지킨다.

batch 2 상세:
- `formatRefundOutcome` 환불 줄은 `result.currency === "USD"` 면 `US$` 뒤에 주 단위 문자열을, 아니면 전과 같이 `${amount}원` 을 쓴다. 주 단위 문자열은 `(amount / 100).toFixed(2)` 를 쓰지 않고 정수 나눗셈과 `padStart` 로 `formatMajorAmount` 와 같은 값을 만든다(부동소수 오차를 피한다). 파일 머리에 TS 정본 `formatMajorAmount` 와 `formatRefundAmount` 를 가리키는 "한쪽을 고치면 다른 쪽도 본다" 문장을 더한다.
- `refund-run.mjs:207` 의 `refunded` 객체에 `currency: payment.currency` 를 더한다. `--orphan` 은 이 줄에 닿기 전에 반환하므로 영향이 없다.
- 시험은 `refund-output.test.mjs` 에 USD 사례(`amount: 199`·`currency: "USD"`)를 덧붙여 TS 정본의 줄 배열과 같은지 본다. `refund-run.test.mjs` 에는 USD 결제 대역(`currency: "USD"`·`amount.total: 199`)으로 돌려 `환불: 전액 US$1.99 취소 요청함` 과 `currentCancellableAmount: 199` 를 단언한다. 기존 사례는 한 줄도 바꾸지 않는다.

batch 3 상세:
- 인자 파서는 `--channel <domestic|eximbay>` 를 필수로 받고 `--local`·`--remote` 중 정확히 하나를 필수로 받으며 `--env <이름>` 은 선택이다. 모르는 인자와 값 없는 `--channel` 과 화이트리스트 밖 값은 `{ exitCode: EXIT.USAGE, lines: [메시지, ...USAGE] }` 로 돌려준다.
- `main(argv, env, factories = {})` 는 `factories.createWranglerD1` 로 D1 을 주입받는다. 운영 기본값은 `createWranglerD1` 이다.
- 시험은 `sqliteD1()` 에 `numberedD1`(`apps/web/lib/__tests__/numberedD1`)을 씌운 `createD1PurchaseStore` 로 엑심베이 결제 확인 2건과 결제 확인 전 1건과 국내 1건을 만든다. 결제 확인 2건 중 1건은 `claimRefund` 와 `completeRefund` 로 환불한다(`refund-adapters.test.mjs` 의 import 꼴과 같다). 스크립트에는 `{ query: async (sql) => (await raw.prepare(sql).run()).results }` 꼴의 대역을 넘긴다.
- 단언은 `채널: eximbay`·`결제 확인 건수: 2`·`그 가운데 환불: 1`·행 줄 `<id> USD 1.99` 두 개·끝 JSON 이다. 같은 DB 에서 TS `countConfirmedByChannel(numberedD1(raw), "eximbay")` 의 `count`·`refunded`·`purchases` 가 JSON 과 같은지도 본다. `domestic` 은 건수 1이고 행은 `KRW` 금액 `9900` 그대로다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-03[01]"`. TC-030 은 열지 않은 기간 안 USD 구매로 `cancel` 1회 `{ amount: 199, currency: "USD" }` 와 KRW 호출 0회와 환불 시각과 `환불: 전액 US$1.99 취소 요청함` 과 JSON `currency: "USD"` 를 본다. TC-031 은 연 구매와 기간 지난 구매의 거절과 취소 0회와 기록 무변경과 국내 구매와 같은 거절 갈래를 본다 | `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-03[01]"` 이 통과한다(`cancel` 1회 `{ amount: 199, currency: 'USD' }`·KRW 호출 0회·환불 시각·출력 줄·JSON `currency`, `formatRefundAmount` 두 값, 연 구매·기간 지난 구매 거절과 행 무변경, 국내 같은 꼴과 `decideRefund` 갈래 같음). |
| V1 | 1 | unit | `payment-canceller-currency.test.ts` 와 `run-refund-usd.test.ts`. 조회기 대역으로 통화 일치는 취소 fetch 1회이고 불일치·조회 null·조회 던짐은 fetch 0회와 `ok: false` 다. KRW 는 조회 0회다. `runRefund` 가 USD 구매에 `cancel` 인자 `{ paymentKey, amount: 199, currency: "USD" }` 를 넘긴다 | 위 V1 행과 같은 문구다. 인수 테스트가 못 보는 통화 불일치 분기를 단위로 받는다 |
| V2 | 3 | unit | `count-purchases-by-channel.test.mjs`. batch 3 상세의 시험 DB 로 `main` 을 돌려 `결제 확인 건수: 2`·`그 가운데 환불: 1`·행 줄·끝 JSON 을 단언한다. `--channel` 없음과 `--channel foo` 와 `--local`·`--remote` 없음은 종료 코드 1이다 | `node <스크립트 경로> --channel eximbay` 를 시험 DB(`sqliteD1()` 에 엑심베이 결제 확인 2건·환불 1건)로 돌리는 단위 테스트가 출력 줄 `결제 확인 건수: 2`·`그 가운데 환불: 1` 과 끝 JSON 을 단언하고 CIC-0001 테스트 명령에서 통과한다. `--channel` 이 없거나 값이 둘 밖이면 종료 코드가 0 이 아니다. |
| V2 | 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/global-launch-TASK-4` 가 CIC-0001 테스트 명령에서 위 테스트를 포함해 통과한다 | 위 V2 행과 같은 문구다 |
| V3 | 1 | static | `corepack pnpm exec vitest run apps/web/server/refund` 가 통과한다. `git diff origin/feat/global-launch-TASK-4 -- apps/web/server/refund/__tests__` 에서 지워진 줄이 `payment-canceller.test.ts` 의 `REQUEST` 한 줄(`currency` 칸을 더한 쪽)뿐이고 나머지는 추가 줄이다 | 기존 `apps/web/server/refund/__tests__/*` 가 기존 칸의 기대값을 고치지 않고 통과한다(diff 에서 지운 기대 줄이 없다. `cancel` 인자 단언에 `currency` 칸이 더해지는 것만 허용, 테스트 계획 5절). |
| V4 | 1~3 | static | 각 batch 끝과 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/global-launch-TASK-4` 한 줄을 돌린다. CIC-0001 다섯 명령과 CIC-0002 비교를 이 래퍼가 돈다 | CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고 CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다. |

## 5. 리스크·트레이드오프

- 리스크 1(범위와 V3 충돌): `decideRefund` 에 `currency` 를 안 더하면 ADR-0013 6절의 `RefundDecision` 시그니처와 달라진다. 소비처가 `runRefund` 하나뿐이고 그쪽은 구매 기록을 직접 읽으므로 동작 차이는 없다. 대응은 판정 요약 1번에서 승인을 받는 것이다. 승인 전에는 `decide-refund.ts` 를 열지 않는다.
- 리스크 2(fan-in): 바뀌는 공용 심볼은 `PaymentCanceller.cancel` 입력 타입과 `getPaymentCanceller` 다. Grep 으로 `apps/web` 비시험 코드를 센 결과 `PaymentCanceller` 타입을 받는 곳은 `run-refund.ts` 1곳이고 `getPaymentCanceller` 를 부르는 곳은 0곳이다(선언 파일 제외). 0곳이라는 결과는 대조군이 필요해서 같은 방식으로 `runRefund(` 를 셌더니 같은 파일의 선언 1곳만 잡혀 호출처가 없다는 것은 두 심볼에서 같게 나온다. 호출하는 곳은 시험뿐이다. 시험 쪽에서 `cancel` 입력을 만드는 곳은 `payment-canceller.test.ts` 의 `REQUEST` 이고 인수 `support/stubs.ts` 의 `countingCanceller` 는 입력을 받아 적기만 해서 타입 조임의 영향이 없다. caller 가 5 이하라 batch 분할은 필요 없다. graphify skip 사유는 worktree 에서 막혀 Grep 으로 대신한 것이다.
- 리스크 3(모듈 로드): `payment-canceller.ts` 가 `payment-lookup.ts` 를 정적으로 import 하면 `@opennextjs/cloudflare` 가 기존 `payment-canceller.test.ts` 모듈 로드에서 깨질 수 있다. 대응은 USD 갈래 안의 동적 `import()` 다(A4). 워커는 batch 1 첫 단계로 기존 시험을 먼저 돌려 확인한다.
- 리스크 4(사본 드리프트): `.mjs` 는 TS 를 import 하지 못해 `formatMajorAmount` 의 금액 표기와 `countConfirmedByChannel` 의 SQL 한 문장을 사본으로 가진다. 대응은 사본 파일 머리에 "한쪽을 고치면 다른 쪽도 본다" 를 적는 것(`refund-output.mjs` 방식)과 단위 테스트가 같은 DB 에서 두 구현의 출력을 견주는 것이다(batch 2·3).
- 리스크 5(통화 대소문자): 포트원이 `usd` 로 돌려주면 글자 그대로 견주는 확인이 취소를 막는다. TASK-4 `toPaidPayment` 도 같은 방침이라 일관된다. 막혀도 취소가 안 나갈 뿐 돈은 안 움직이므로 실패 쪽으로 안전하다. 그대로 둔다.
- 리스크 6(범위 밖): `refund-run.mjs` 는 `row.amount` 가 아니라 포트원 `payment.amount.total` 로 취소한다. USD 결제에서 `total` 이 최소 단위(199)라는 것은 ADR-0013 2절 가정이다. 틀리면 `channel.ts` 의 `toPortOneAmount`·`fromPortOneAmount` 만 바꾸는 설계라서 TASK-3 쪽을 먼저 본다. 이 task 에서는 고치지 않는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 미실행 신호다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸은 V별 충족 여부와 실제로 돌린 게이트다. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit)`
`테스트` 칸은 `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration integration_test/acceptance/global-launch/refund-usd.test.ts (TC-030·031 포함 3건 통과) + unit payment-canceller-currency.test.ts·run-refund-usd.test.ts<br>V3 충족 · static gate_verify.sh green (기존 테스트 기대 줄 수정 없음, payment-canceller.test.ts 는 REQUEST 한 줄에 currency 칸만 더함)<br>V4 충족 · gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: worktree 라 MCP 막힘. 구현 문서 5절 리스크 2 의 Grep 집계 그대로 caller 1곳(run-refund.ts, getPaymentCanceller 호출 0곳) | 미실행 — 기존 판별 테스트를 되돌려 다시 돌리는 래퍼 회차를 쓰지 않았다. 통화 비교를 지우면 불일치 테스트가, currency 인자 전달을 지우면 run-refund-usd 첫 테스트가 깨지는 구조다 | 테스트: payment-canceller-currency.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 2(통화 일치·불일치)·판정 순서 2(비밀 확인 먼저·KRW 조회 생략)·null 빈값 2(조회 null·조회 던짐)·화면 동작 0<br>테스트: run-refund-usd.test.ts ← V1 — 케이스 3개 / 경계값 0·단위 변환 3·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · unit scripts/ops/refund-output.test.mjs·refund-run.test.mjs (달러 환불 줄 `US$1.99`, JSON `currency`, 취소 금액 199)<br>V3 충족 · static gate_verify.sh green (기존 사례·기대값 변경 없음, 사례 추가만)<br>V4 충족 · gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: export 공용 심볼 변경 없음(`formatRefundOutcome` 시그니처 그대로, 결과 칸 `currency` 는 선택으로 읽음). 내부 `formatRefundAmount` 는 export 하지 않음 | 미실행 — 래퍼 회차를 되돌리기에 쓰지 않았다. 달러 분기를 지우면 달러 사례 두 개가 `199원` 으로 깨지고 `currency` 전달을 지우면 refund-run 달러 시험이 깨지는 구조다 | 테스트: scripts/ops/refund-output.test.mjs ← V1 — 케이스 2개 / 경계값 0·단위 변환 2·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트: scripts/ops/refund-run.test.mjs ← V1 — 케이스 1개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응(센트 한 자리 채움은 별도 케이스)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · unit scripts/ops/count-purchases-by-channel.test.mjs (건수 2·환불 1·행 줄·끝 JSON 단언, TS countConfirmedByChannel 과 JSON 일치, 인자 오류 5종과 조회 실패는 종료 코드 0 아님)<br>V2 충족 · static gate_verify.sh 가 CIC-0001 테스트 명령에서 위 파일을 포함해 통과(기본 vitest include 가 *.test.mjs 를 잡는다)<br>V4 충족 · gate_verify.sh GATE_VERIFY_RESULT=green checks=5 | skip: export 공용 심볼 변경 없음(신규 파일의 main 만 export, 기존 caller 없음) | 미실행 — 래퍼 회차를 되돌리기에 쓰지 않았다. 환불 칸 판정을 지우면 환불 1건 단언이, SQL 의 settled 조건을 지우면 건수 2 단언이 깨지는 구조다 | 테스트: scripts/ops/count-purchases-by-channel.test.mjs ← V2 — 케이스 10개 / 경계값 3·단위 변환 2·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 10개, 인자 오류는 it.each 5행이 케이스 5개이며 전제만 다른 같은 결과(종료 코드 0 아님)라 시나리오 4개로 센다 — 각 행이 다른 검증 분기를 문다<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 환불된 구매도 결제 확인된 구매라 세고 `refunded` 건수를 따로 낸다(ADR-0013 2절 「세기」). 새 스크립트는 건수 줄 `그 가운데 환불: M` 을 따로 내고 행 줄에는 환불 여부 칸을 넣지 않는다(명세 행 꼴 `<id> <currency> <amountMajor>` 유지).
- task frontmatter 의 `tested-by` 는 TC-global-launch-031 을 건수 스크립트의 시험처럼 적었다. 인수 테스트 파일 기준 031 은 "거절되는 달러 결제 환불" 이고 건수 TC 는 TC-global-launch-018(TASK-2 몫이며 TS 함수만 본다)이다. 새 스크립트를 보는 TC 는 없고 V2 단위 테스트가 대신한다.
- TC-global-launch-031 의 거절 판정은 이 에픽 전부터 있던 동작이라 스텁 위에서도 통과한다(인수 테스트 머리 주석). 이 task 가 그 통과를 깨지 않는지를 V1 에서 본다.
- 포트원이 USD 결제에 부분 금액 취소를 받는지는 운영 첫 환불 때 운영자가 콘솔에서 본다(task 3절). 이 문서는 대역으로 요청 값만 시험한다.
