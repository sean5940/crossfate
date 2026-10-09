import { describe, expect, it } from "vitest";

import { findUnrecordedPayments } from "./reconcile-core.mjs";

function portonePayment(id, overrides = {}) {
  return {
    id,
    status: "PAID",
    amount: { total: 1000 },
    currency: "KRW",
    channel: { type: "LIVE" },
    paidAt: "2026-10-08T01:02:03.000Z",
    customData: JSON.stringify({ p: "luck-deep", t: `target-${id}` }),
    ...overrides,
  };
}

function d1Row(paymentId, targetId = `target-${paymentId}`) {
  return { payment_id: paymentId, product_id: "luck-deep", target_id: targetId };
}

describe("D1 에 없는 포트원 결제 찾기", () => {
  // V4 본 시나리오. D1 에 없는 결제만 골라야 하고, 확인한 건수는 D1 에 있는 결제까지 센다.
  it("포트원 결제 세 건 중 D1 에 기록되지 않은 한 건만 찾고 확인한 건수는 세 건이다", () => {
    const result = findUnrecordedPayments(
      [portonePayment("pay-1"), portonePayment("pay-2"), portonePayment("pay-3")],
      [d1Row("pay-1"), d1Row("pay-2")],
    );

    expect(result.checked).toBe(3);
    expect(result.missing.map((item) => item.paymentId)).toEqual(["pay-3"]);
  });

  // 목록 조회 필터가 어긋나 취소·대기 결제가 섞여도 D1 에 없다는 이유로 이중 결제로 보고하면 안 된다.
  it("결제 완료가 아닌 결제는 D1 에 없어도 찾지 않고 세지 않는다", () => {
    const result = findUnrecordedPayments(
      [portonePayment("pay-1"), portonePayment("pay-2", { status: "CANCELLED" }), portonePayment("pay-3", { status: "READY" })],
      [d1Row("pay-1")],
    );

    expect(result.checked).toBe(1);
    expect(result.missing).toEqual([]);
  });

  // 페이지 경계에서 같은 결제가 두 번 올 수 있다. 두 번 세면 같은 결제의 취소 명령이 두 번 나온다.
  it("같은 결제 아이디가 두 번 와도 한 번만 센다", () => {
    const result = findUnrecordedPayments(
      [portonePayment("pay-1"), portonePayment("pay-3"), portonePayment("pay-3")],
      [d1Row("pay-1")],
    );

    expect(result.checked).toBe(2);
    expect(result.missing.map((item) => item.paymentId)).toEqual(["pay-3"]);
  });
});
