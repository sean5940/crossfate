import { describe, expect, it } from "vitest";

import type { Purchase } from "../db";
import { CONTACT_EMAIL } from "../legal";
import { receiptFields, receiptForOwner } from "../receipt";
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
    consentedAt: null,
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

  // 열어보기 단계에서는 결제가 끝나도 열어보기를 눌러야 리포트가 열린다. 저절로 열린다고 쓰지 않는다.
  it("한국어 제공 방법 줄은 결제가 끝나면 이 화면에서 열어볼 수 있다고 적는다", () => {
    const delivery = valueOf(receiptFields(purchase(), PRODUCT, BUSINESS, "ko"), "delivery");
    expect(delivery).toBe("결제가 끝나면 이 화면에서 바로 열어볼 수 있어요. 결과 주소에서 언제든 다시 볼 수 있어요.");
    expect(delivery).not.toContain("열려요");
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

// 결과 주소를 공유받은 사람은 같은 화면을 열 수 있다. 결제 번호와 금액은 만든 사람만 본다.
describe("소유자에게만 보이는 계약 내용 줄", () => {
  it("결과를 만든 브라우저가 아니면 결제가 끝난 기록이어도 null 을 낸다", () => {
    expect(receiptForOwner(false, purchase(), PRODUCT, BUSINESS, "ko")).toBeNull();
  });

  it("결과를 만든 브라우저면 결제가 끝난 기록의 줄을 낸다", () => {
    expect(receiptForOwner(true, purchase(), PRODUCT, BUSINESS, "ko")).toEqual(
      receiptFields(purchase(), PRODUCT, BUSINESS, "ko"),
    );
  });

  it("구매 기록이 없으면 소유자여도 null 을 낸다", () => {
    expect(receiptForOwner(true, null, PRODUCT, BUSINESS, "ko")).toBeNull();
  });
});
