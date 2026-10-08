import { describe, expect, it } from "vitest";

import type { Purchase } from "../db";
import { CONTACT_EMAIL } from "../legal";
import { receiptFields } from "../receipt";
import { getMessages } from "../../i18n/messages";

const PRODUCT = { name: "인생 흐름 상세 리포트" };
const BUSINESS = { company: "제이콤비네이터(J-Combinator)" };

function purchase(over: Partial<Purchase> = {}): Purchase {
  return {
    id: "p1",
    productId: "luck-deep",
    targetId: "abc",
    transactionId: "tx-1",
    paidAt: "2026-10-08T03:07:00.000Z",
    settled: true,
    amount: 1000,
    paymentId: "pay-1",
    refundedAt: null,
    ...over,
  };
}

function valueOf(fields: ReturnType<typeof receiptFields>, key: string) {
  return fields?.find((f) => f.key === key)?.value;
}

describe("계약 내용 줄", () => {
  it("결제가 끝난 기록이면 상호 상품명 금액 결제 시각 거래번호 제공 방법 철회 조건 문의 메일 줄을 낸다", () => {
    const ui = getMessages("ko").ui;
    expect(receiptFields(purchase(), PRODUCT, BUSINESS, "ko")).toEqual([
      { key: "company", value: BUSINESS.company },
      { key: "product", value: PRODUCT.name },
      { key: "amount", value: "1,000원" },
      { key: "paidAt", value: "2026-10-08 12:07" },
      { key: "paymentNo", value: "pay-1" },
      { key: "delivery", value: ui.receipt.deliveryValue },
      { key: "withdrawal", value: ui.paywall.withdrawalNote },
      { key: "contact", value: CONTACT_EMAIL },
    ]);
  });

  it("UTC 14시 59분에 결제한 기록은 같은 날 한국 시각 23시 59분으로 찍힌다", () => {
    const fields = receiptFields(
      purchase({ paidAt: "2026-10-08T14:59:00.000Z" }),
      PRODUCT,
      BUSINESS,
      "ko",
    );
    expect(valueOf(fields, "paidAt")).toBe("2026-10-08 23:59");
  });

  it("UTC 15시 정각에 결제한 기록은 다음 날 한국 시각 0시 0분으로 찍힌다", () => {
    const fields = receiptFields(
      purchase({ paidAt: "2026-10-08T15:00:00.000Z" }),
      PRODUCT,
      BUSINESS,
      "ko",
    );
    expect(valueOf(fields, "paidAt")).toBe("2026-10-09 00:00");
  });

  it("결제가 끝나지 않은 기록(settled 거짓)이면 결제 아이디와 금액이 있어도 null 을 낸다", () => {
    expect(receiptFields(purchase({ settled: false }), PRODUCT, BUSINESS, "ko")).toBeNull();
  });

  it("결제 아이디가 없는 기록이면 null 을 낸다", () => {
    expect(receiptFields(purchase({ paymentId: null }), PRODUCT, BUSINESS, "ko")).toBeNull();
  });

  it("환불된 기록이면 null 을 낸다", () => {
    const refunded = purchase({ refundedAt: "2026-10-09T01:00:00.000Z" });
    expect(receiptFields(refunded, PRODUCT, BUSINESS, "ko")).toBeNull();
  });

  it("금액이 비어 있는 기록이면 null 을 낸다", () => {
    expect(receiptFields(purchase({ amount: null }), PRODUCT, BUSINESS, "ko")).toBeNull();
  });
});
