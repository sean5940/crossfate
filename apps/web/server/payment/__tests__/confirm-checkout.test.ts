import { describe, expect, it, vi } from "vitest";

import type { PaymentAdapter } from "@/lib/purchase";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { eximbayPendingRecord } from "@/server/purchases/__tests__/eximbay-fixtures";
import { purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";

import { confirmCheckoutPayment } from "../confirm-checkout";
import type { SettleEximbayResult } from "../settle-eximbay";

const INPUT = { productId: "luck-deep", targetId: "s1", paymentId: "pay-p1" } as const;

function setup(settled: SettleEximbayResult, record = eximbayPendingRecord({ id: "p1", product: "luck-deep", subjectId: "s1" })) {
  const settle = vi.fn(async () => settled);
  const confirm = vi.fn(async () => ({ ok: true }) as const);
  const adapter = () => ({ confirm }) as unknown as PaymentAdapter;
  const store = createMemoryPurchaseStore([record]);
  return { settle, confirm, deps: { store, settle, adapter } };
}

describe("confirmCheckoutPayment", () => {
  it("엑심베이 구매는 어댑터를 부르지 않고 구매 id 와 결제 번호로 대조 경로를 부른다", async () => {
    const { settle, confirm, deps } = setup({ status: "settled", paidAt: new Date() });

    const result = await confirmCheckoutPayment(INPUT, deps);

    expect(result).toEqual({ ok: true });
    expect(settle).toHaveBeenCalledWith({ purchaseId: "p1", paymentId: "pay-p1" });
    expect(confirm).not.toHaveBeenCalled();
  });

  it("엑심베이 구매가 이미 결제 확인됐다면 새로고침으로 보고 ok 를 낸다", async () => {
    const { deps } = setup({ status: "rejected", code: "already_settled" });

    expect(await confirmCheckoutPayment(INPUT, deps)).toEqual({ ok: true });
  });

  it.each(["amount_mismatch", "currency_mismatch", "payment_mismatch", "not_paid"] as const)(
    "엑심베이 대조가 %s 로 거절되면 재시도 없는 실패를 낸다",
    async (code) => {
      const { confirm, deps } = setup({ status: "rejected", code });

      expect(await confirmCheckoutPayment(INPUT, deps)).toEqual({ ok: false, retryable: false });
      expect(confirm).not.toHaveBeenCalled();
    },
  );

  it("엑심베이 구매에 결제 번호가 빈 문자열이면 대조 경로를 부르지 않고 실패를 낸다", async () => {
    const { settle, deps } = setup({ status: "settled", paidAt: new Date() });

    const result = await confirmCheckoutPayment({ ...INPUT, paymentId: "" }, deps);

    expect(result).toEqual({ ok: false, retryable: false });
    expect(settle).not.toHaveBeenCalled();
  });

  it("국내 구매는 대조 경로 없이 어댑터 결과를 그대로 돌려준다", async () => {
    const { settle, confirm, deps } = setup(
      { status: "rejected", code: "not_found" },
      purchaseRecord({ id: "d1", subjectId: "s1" }),
    );

    const result = await confirmCheckoutPayment(INPUT, deps);

    expect(result).toEqual({ ok: true });
    expect(confirm).toHaveBeenCalledWith(INPUT);
    expect(settle).not.toHaveBeenCalled();
  });

  it("구매 기록이 아직 없으면 어댑터로 간다", async () => {
    const { settle, confirm, deps } = setup(
      { status: "rejected", code: "not_found" },
      eximbayPendingRecord({ id: "p9", product: "luck-deep", subjectId: "다른-대상" }),
    );

    await confirmCheckoutPayment(INPUT, deps);

    expect(confirm).toHaveBeenCalledTimes(1);
    expect(settle).not.toHaveBeenCalled();
  });
});
