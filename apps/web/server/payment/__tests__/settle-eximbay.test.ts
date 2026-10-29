import { describe, expect, it } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { createFakePaymentLookup, eximbayPendingRecord } from "@/server/purchases/__tests__/eximbay-fixtures";
import { purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";

import type { PaidPayment } from "../payment-lookup";
import { checkEximbayPaid, settleEximbayPayment } from "../settle-eximbay";

const NOW = new Date("2026-11-03T03:00:00.000Z");
const clock = { now: () => NOW };

function paid(overrides: Partial<PaidPayment> = {}): PaidPayment {
  return { paymentId: "pay-p1", status: "PAID", total: 199, currency: "USD", ...overrides };
}

function setup(payment: PaidPayment | null, record = eximbayPendingRecord({ id: "p1", product: "luck-deep", subjectId: "s1" })) {
  const store = createMemoryPurchaseStore([record]);
  const lookup = createFakePaymentLookup(payment === null ? [] : [payment]);
  return { store, lookup, deps: { store, lookup, clock } };
}

describe("checkEximbayPaid", () => {
  it("199 USD 는 match 를 낸다", () => {
    expect(checkEximbayPaid({ total: 199, currency: "USD" })).toBe("match");
  });

  it("99 USD 는 amount_mismatch 를 낸다", () => {
    expect(checkEximbayPaid({ total: 99, currency: "USD" })).toBe("amount_mismatch");
  });

  it("금액이 199 여도 통화가 KRW 면 currency_mismatch 를 낸다", () => {
    expect(checkEximbayPaid({ total: 199, currency: "KRW" })).toBe("currency_mismatch");
  });

  it("통화가 소문자 usd 면 금액이 맞아도 currency_mismatch 를 낸다", () => {
    expect(checkEximbayPaid({ total: 199, currency: "usd" })).toBe("currency_mismatch");
  });

  it("금액도 통화도 틀리면 currency_mismatch 를 먼저 낸다", () => {
    expect(checkEximbayPaid({ total: 99, currency: "KRW" })).toBe("currency_mismatch");
  });
});

describe("settleEximbayPayment", () => {
  it("결제 번호가 구매의 결제 키와 다르면 payment_mismatch 로 거절하고 포트원을 부르지 않는다", async () => {
    const { store, lookup, deps } = setup(paid({ paymentId: "다른-결제" }));

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "다른-결제" }, deps);

    expect(result).toEqual({ status: "rejected", code: "payment_mismatch" });
    expect(lookup.calls).toEqual([]);
    expect((await store.findById("p1"))?.paymentConfirmedAt).toBeNull();
  });

  it("결제 키가 빈 구매에 빈 결제 번호가 와도 payment_mismatch 로 거절하고 포트원을 부르지 않는다", async () => {
    const record = eximbayPendingRecord({ id: "p1", product: "luck-deep", subjectId: "s1" });
    const { store, lookup, deps } = setup(paid({ paymentId: "" }), { ...record, paymentKey: "" });

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "" }, deps);

    expect(result).toEqual({ status: "rejected", code: "payment_mismatch" });
    expect(lookup.calls).toEqual([]);
    expect((await store.findById("p1"))?.paymentConfirmedAt).toBeNull();
  });

  it("이미 결제가 확인된 구매는 already_settled 로 거절하고 포트원을 부르지 않는다", async () => {
    const confirmed = { ...eximbayPendingRecord({ id: "p1", product: "luck-deep", subjectId: "s1" }), paymentConfirmedAt: new Date("2026-11-01T00:00:00.000Z") };
    const { lookup, deps } = setup(paid(), confirmed);

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "pay-p1" }, deps);

    expect(result).toEqual({ status: "rejected", code: "already_settled" });
    expect(lookup.calls).toEqual([]);
  });

  it("없는 구매는 not_found 로 거절한다", async () => {
    const { deps } = setup(paid());

    const result = await settleEximbayPayment({ purchaseId: "없는-구매", paymentId: "pay-p1" }, deps);

    expect(result).toEqual({ status: "rejected", code: "not_found" });
  });

  it("국내 결제 구매는 not_eximbay 로 거절하고 포트원을 부르지 않는다", async () => {
    const domestic = purchaseRecord({ id: "p1", paymentKey: "pay-p1", paymentConfirmedAt: null });
    const { lookup, deps } = setup(paid(), domestic);

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "pay-p1" }, deps);

    expect(result).toEqual({ status: "rejected", code: "not_eximbay" });
    expect(lookup.calls).toEqual([]);
  });

  it("포트원에 결제가 없으면 not_paid 로 거절하고 아무것도 기록하지 않는다", async () => {
    const { store, deps } = setup(null);

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "pay-p1" }, deps);
    const stored = await store.findById("p1");

    expect(result).toEqual({ status: "rejected", code: "not_paid" });
    expect(stored?.settleFailure).toBeNull();
    expect(stored?.settleCheckedAt).toBeNull();
  });

  it("결제가 취소 상태면 금액이 맞아도 not_paid 로 거절하고 결제 확인 시각을 쓰지 않는다", async () => {
    const { store, deps } = setup(paid({ status: "CANCELLED" }));

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "pay-p1" }, deps);

    expect(result).toEqual({ status: "rejected", code: "not_paid" });
    expect((await store.findById("p1"))?.paymentConfirmedAt).toBeNull();
  });

  it("199 USD 결제는 settled 를 낳고 지금 시각을 결제 확인 시각으로 남긴다", async () => {
    const { store, deps } = setup(paid());

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "pay-p1" }, deps);

    expect(result).toEqual({ status: "settled", paidAt: NOW });
    expect((await store.findById("p1"))?.paymentConfirmedAt).toEqual(NOW);
  });

  it("99 USD 결제는 amount_mismatch 로 거절하고 결제 확인 없이 미확인 이유와 점검 시각만 남긴다", async () => {
    const { store, deps } = setup(paid({ total: 99 }));

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "pay-p1" }, deps);
    const stored = await store.findById("p1");

    expect(result).toEqual({ status: "rejected", code: "amount_mismatch" });
    expect(stored?.paymentConfirmedAt).toBeNull();
    expect(stored?.settleFailure).toBe("amount_mismatch");
    expect(stored?.settleCheckedAt).toEqual(NOW);
  });

  it("199 KRW 결제는 currency_mismatch 로 거절하고 결제 확인 없이 미확인 이유를 남긴다", async () => {
    const { store, deps } = setup(paid({ currency: "KRW" }));

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "pay-p1" }, deps);
    const stored = await store.findById("p1");

    expect(result).toEqual({ status: "rejected", code: "currency_mismatch" });
    expect(stored?.paymentConfirmedAt).toBeNull();
    expect(stored?.settleFailure).toBe("currency_mismatch");
  });

  it("미확인으로 남은 구매에 같은 결제 키로 맞는 결제가 다시 오면 결제 확인하고 미확인 표시를 지운다", async () => {
    const failed = { ...eximbayPendingRecord({ id: "p1", product: "luck-deep", subjectId: "s1" }), settleFailure: "amount_mismatch" as const, settleCheckedAt: NOW };
    const { store, deps } = setup(paid(), failed);

    const result = await settleEximbayPayment({ purchaseId: "p1", paymentId: "pay-p1" }, deps);
    const stored = await store.findById("p1");

    expect(result).toEqual({ status: "settled", paidAt: NOW });
    expect(stored?.paymentConfirmedAt).toEqual(NOW);
    expect(stored?.settleFailure).toBeNull();
  });
});
