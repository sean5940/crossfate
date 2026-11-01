import { describe, expect, it } from "vitest";

import { explainSettleMiss } from "@/server/purchases/purchase-rules";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

const CONFIRMED_AT = new Date("2026-11-02T01:00:00.000Z");

// 엑심베이 결제 확인 전 구매에서 시작해 필요한 칸만 바꾼다.
function purchase(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return {
    id: "p-1",
    product: "luck-deep",
    subjectId: "s-1",
    amount: 199,
    paymentKey: "pay-1",
    paymentConfirmedAt: null,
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

describe("결제 확인 쓰기 실패 이유 판정", () => {
  // 앞 조건에 걸리면 뒤 조건은 보지 않으므로 순서가 바뀌면 같은 구매가 다른 이유를 받는다.
  // 이유가 겹치는 조합(국내이면서 결제 키 다름, 결제 확인됐으면서 결제 키 다름)을 함께 둔다.
  const cases: { name: string; record: PurchaseRecord | null; expected: ReturnType<typeof explainSettleMiss> }[] = [
    { name: "없는 구매는 not_found 이다", record: null, expected: "not_found" },
    {
      name: "국내 구매는 결제 키가 같아도 wrong_channel 이다",
      record: purchase({ payChannel: "domestic", currency: "KRW" }),
      expected: "wrong_channel",
    },
    {
      name: "국내 구매는 결제 키가 달라도 payment_mismatch 가 아니라 wrong_channel 이다",
      record: purchase({ payChannel: "domestic", paymentKey: "other" }),
      expected: "wrong_channel",
    },
    {
      name: "결제 확인 전 엑심베이 구매에 다른 결제 키가 오면 payment_mismatch 이다",
      record: purchase({ paymentKey: "other" }),
      expected: "payment_mismatch",
    },
    {
      name: "결제 확인된 엑심베이 구매에 다른 결제 키가 오면 already_settled 가 아니라 payment_mismatch 이다",
      record: purchase({ paymentKey: "other", paymentConfirmedAt: CONFIRMED_AT }),
      expected: "payment_mismatch",
    },
    {
      name: "결제 확인된 엑심베이 구매에 같은 결제 키가 오면 already_settled 이다",
      record: purchase({ paymentConfirmedAt: CONFIRMED_AT }),
      expected: "already_settled",
    },
    {
      name: "결제 확인 전 엑심베이 구매에 같은 결제 키가 오면 쓸 수 있어 null 이다",
      record: purchase(),
      expected: null,
    },
  ];

  it.each(cases)("$name", ({ record, expected }) => {
    expect(explainSettleMiss(record, "pay-1")).toBe(expected);
  });
});
