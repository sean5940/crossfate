import { products } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { getOpenStepContractMessages } from "../../components/open-step/checkout-messages";
import type { Purchase } from "../db";
import { BUSINESS as LEGAL_BUSINESS, BUSINESS_EN, CONTACT_EMAIL } from "../legal";
import { receiptBusiness, receiptFields, receiptForOwner } from "../receipt";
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
      { key: "delivery", value: getOpenStepContractMessages("ko").deliveryMethod },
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

// 해외 결제(엑심베이)는 USD 최소 단위(센트)로 기록된다. 199 를 원화로 찍으면 "199원" 이 나온다.
describe("결제 통화로 찍는 금액", () => {
  it("USD 199 로 기록된 결제는 영어 화면에서 US$1.99 로 찍힌다", () => {
    const fields = receiptFields(purchase({ amount: 199, currency: "USD" }), PRODUCT, BUSINESS, "en");
    expect(valueOf(fields, "amount")).toBe("US$1.99");
  });

  it("USD 결제는 한국어 화면에서도 원화가 아니라 US$1.99 로 찍힌다", () => {
    const fields = receiptFields(purchase({ amount: 199, currency: "USD" }), PRODUCT, BUSINESS, "ko");
    expect(valueOf(fields, "amount")).toBe("US$1.99");
  });

  it("통화 칸이 비어 있는 옛 기록과 KRW 기록은 한국어 화면에서 지금처럼 1,000원으로 찍힌다", () => {
    expect(valueOf(receiptFields(purchase(), PRODUCT, BUSINESS, "ko"), "amount")).toBe("1,000원");
    expect(valueOf(receiptFields(purchase({ currency: "KRW" }), PRODUCT, BUSINESS, "ko"), "amount")).toBe("1,000원");
  });

  it("KRW 결제는 영어 화면에서 판매 제안 가격 줄과 같은 ₩1,000 으로 찍힌다", () => {
    const fields = receiptFields(purchase({ currency: "KRW" }), PRODUCT, BUSINESS, "en");
    expect(valueOf(fields, "amount")).toBe("₩1,000");
  });

  // 계약 내용은 실제 청구 금액이 주인공이다. 결제 화면의 달러 참고(About US$2)는 영수증에 옮기지 않는다.
  // 달러를 함께 적으면 청구 금액이 둘로 읽히고 카드 명세서의 환산 금액과도 어긋나기 때문이다(2026-11-01).
  it("해외 원화 2,900원 결제는 영어 화면에서 ₩2,900 만 찍히고 달러가 없다", () => {
    const en = receiptFields(purchase({ amount: 2900, currency: "KRW" }), PRODUCT, BUSINESS, "en");
    expect(valueOf(en, "amount")).toBe("₩2,900");
    expect(en?.map((f) => f.value).join(" ")).not.toContain("US$");
    expect(valueOf(receiptFields(purchase({ amount: 2900, currency: "KRW" }), PRODUCT, BUSINESS, "ko"), "amount")).toBe(
      "2,900원",
    );
  });
});

// 영어 영수증에 한국어 상호와 한국어 제공 방법 문장이 섞여 나온 결함을 막는다.
describe("영어 계약 내용 줄", () => {
  const HANGUL = /[ㄱ-ㆎ가-힣]/;

  it("영어 화면은 영문 상호를 쓰고 그 밖의 언어는 한국어 상호를 쓴다", () => {
    expect(receiptBusiness("en")).toBe(BUSINESS_EN);
    expect(receiptBusiness("ko")).toBe(LEGAL_BUSINESS);
  });

  it.each(["luck-deep", "match-deep"] as const)("%s 영어 USD 영수증의 모든 줄에 한글이 없다", (productId) => {
    const product = products("en")[productId];
    const fields = receiptForOwner(
      true,
      purchase({ productId, amount: 199, currency: "USD" }),
      product,
      receiptBusiness("en"),
      "en",
    );
    expect(fields).not.toBeNull();
    for (const field of fields ?? []) {
      expect(field.value, `${field.key} 줄`).not.toMatch(HANGUL);
    }
    expect(valueOf(fields, "company")).toBe(BUSINESS_EN.company);
    expect(valueOf(fields, "delivery")).toBe(getOpenStepContractMessages("en").deliveryMethod);
  });

  it("영어 제공 방법 칸 이름과 값에 한글이 없다", () => {
    const messages = getOpenStepContractMessages("en");
    expect(messages.deliveryMethodLabel).not.toMatch(HANGUL);
    expect(messages.deliveryMethod).not.toMatch(HANGUL);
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
