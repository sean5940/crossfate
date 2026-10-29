import { describe, expect, it } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";
import type { PaymentCanceller } from "@/server/refund/payment-canceller";
import { formatRefundOutcome, runRefund } from "@/server/refund/run-refund";

const CONFIRMED_AT = new Date("2026-11-02T01:00:00.000Z");
const HOUR_MS = 60 * 60 * 1000;
const INQUIRY_AT = new Date(CONFIRMED_AT.getTime() + 5 * HOUR_MS);
const NOW = new Date(CONFIRMED_AT.getTime() + 10 * HOUR_MS);

// 결제가 확인됐고 아무 표시도 없는 엑심베이 달러 구매에서 시작해 필요한 칸만 바꾼다.
function purchase(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return {
    id: "p-usd",
    product: "luck-deep",
    subjectId: "s-1",
    amount: 199,
    paymentKey: "pay-usd",
    paymentConfirmedAt: CONFIRMED_AT,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    currency: "USD",
    payChannel: "eximbay",
    settleFailure: null,
    settleCheckedAt: null,
    ...overrides,
  };
}

type CancelInput = Parameters<PaymentCanceller["cancel"]>[0];

// 취소 요청에 넘어온 인자를 적어 두는 대역이다. 시계는 늘 NOW 를 돌려준다.
function run(record: PurchaseRecord) {
  const store = createMemoryPurchaseStore([record]);
  const cancelCalls: CancelInput[] = [];
  const canceller: PaymentCanceller = {
    cancel: async (input) => {
      cancelCalls.push(input);
      return { ok: true };
    },
  };
  const result = runRefund({ purchaseId: record.id, inquiryAt: INQUIRY_AT }, { store, canceller, clock: { now: () => NOW } });
  return { cancelCalls, result };
}

describe("달러 구매 환불", () => {
  it("열지 않은 달러 구매를 환불하면 구매 기록의 금액과 통화 그대로 취소를 한 번 요청한다", async () => {
    const { cancelCalls, result } = run(purchase());
    await result;

    expect(cancelCalls).toEqual([{ paymentKey: "pay-usd", amount: 199, currency: "USD", reason: "열람 전 환불 요청" }]);
  });

  it("열지 않은 달러 구매를 환불하면 출력 줄에 US$1.99 가 있고 끝 JSON 에 금액 199 와 통화 USD 가 있다", async () => {
    const { result } = run(purchase());

    const lines = formatRefundOutcome(await result);

    expect(lines[1]).toBe("환불: 전액 US$1.99 취소 요청함");
    expect(JSON.parse(lines[lines.length - 1] ?? "")).toMatchObject({ outcome: "refunded", amount: 199, currency: "USD" });
  });

  it("열지 않은 원화 구매를 환불하면 통화 KRW 로 취소를 요청하고 출력 줄은 원 단위다", async () => {
    const { cancelCalls, result } = run(purchase({ amount: 4900, currency: "KRW", payChannel: "domestic" }));

    const lines = formatRefundOutcome(await result);

    expect(cancelCalls).toEqual([{ paymentKey: "pay-usd", amount: 4900, currency: "KRW", reason: "열람 전 환불 요청" }]);
    expect(lines[1]).toBe("환불: 전액 4900원 취소 요청함");
  });
});
