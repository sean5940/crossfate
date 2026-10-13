import { describe, expect, it } from "vitest";

import type { PurchaseRecord } from "@/server/purchases/purchase-store";
import { decideRefund, RefundInputError } from "@/server/refund/decide-refund";

const CONFIRMED_AT = new Date("2026-11-02T01:00:00.000Z");
const HOUR_MS = 60 * 60 * 1000;

// 결제 확인 시각에서 시간과 밀리초만큼 지난 시각이다. 음수면 결제 확인 앞이다.
function confirmedPlus(hours: number, extraMs = 0): Date {
  return new Date(CONFIRMED_AT.getTime() + hours * HOUR_MS + extraMs);
}

// 결제가 확인됐고 아무 표시도 없는 구매에서 시작해 필요한 칸만 바꾼다.
function purchase(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return {
    id: "p-1",
    product: "luck-deep",
    subjectId: "s-1",
    amount: 4900,
    paymentKey: "pay-1",
    paymentConfirmedAt: CONFIRMED_AT,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    ...overrides,
  };
}

// 던지지 않고 지나가면 undefined 라 호출한 쪽의 instanceof 단언에서 실패한다.
function thrownBy(run: () => unknown): unknown {
  try {
    run();
  } catch (caught) {
    return caught;
  }
  return undefined;
}

describe("환불 판정의 입력 오류", () => {
  // 앞 조건에 걸리면 뒤 조건은 보지 않으므로 순서가 바뀌면 같은 구매가 다른 오류를 받는다.
  // 입력 오류는 거절(열람함·기간 지남)보다 앞서야 하므로 열람 시각이 있는 구매도 표에 넣는다.
  const cases: { name: string; record: PurchaseRecord; inquiryAt: Date; code: RefundInputError["code"] }[] = [
    {
      name: "결제 확인 전 구매는 not_confirmed 를 던진다",
      record: purchase({ paymentConfirmedAt: null }),
      inquiryAt: confirmedPlus(1),
      code: "not_confirmed",
    },
    {
      name: "결제 확인 전이면서 환불 시각이 있는 구매는 not_confirmed 를 먼저 던진다",
      record: purchase({ paymentConfirmedAt: null, refundedAt: confirmedPlus(5) }),
      inquiryAt: confirmedPlus(1),
      code: "not_confirmed",
    },
    {
      name: "환불 시각이 있는 구매는 already_refunded 를 던진다",
      record: purchase({ refundedAt: confirmedPlus(5) }),
      inquiryAt: confirmedPlus(1),
      code: "already_refunded",
    },
    {
      name: "환불 시각이 있고 문의가 결제 확인보다 이르면 already_refunded 를 먼저 던진다",
      record: purchase({ refundedAt: confirmedPlus(5) }),
      inquiryAt: confirmedPlus(-1),
      code: "already_refunded",
    },
    {
      name: "환불 시각과 열람 시각이 함께 있으면 already_refunded 를 던진다",
      record: purchase({ refundedAt: confirmedPlus(5), openedAt: confirmedPlus(2) }),
      inquiryAt: confirmedPlus(3),
      code: "already_refunded",
    },
    {
      name: "문의가 결제 확인보다 1밀리초 이르면 inquiry_before_confirmation 을 던진다",
      record: purchase(),
      inquiryAt: confirmedPlus(0, -1),
      code: "inquiry_before_confirmation",
    },
    {
      name: "열람 시각이 있고 문의가 결제 확인보다 이르면 opened 거절이 아니라 inquiry_before_confirmation 을 던진다",
      record: purchase({ openedAt: confirmedPlus(2) }),
      inquiryAt: confirmedPlus(-1),
      code: "inquiry_before_confirmation",
    },
  ];

  it.each(cases)("$name", ({ record, inquiryAt, code }) => {
    const error = thrownBy(() => decideRefund(record, inquiryAt));

    expect(error).toBeInstanceOf(RefundInputError);
    expect((error as RefundInputError).code).toBe(code);
  });

  it("문의가 결제 확인보다 이르면 오류 메시지에 문의 시각과 결제 확인 시각이 +09:00 꼴로 나온다", () => {
    const error = thrownBy(() => decideRefund(purchase(), confirmedPlus(-1)));

    expect(error).toBeInstanceOf(RefundInputError);
    expect((error as RefundInputError).message).toContain("2026-11-02T09:00:00+09:00");
    expect((error as RefundInputError).message).toContain("2026-11-02T10:00:00+09:00");
  });
});

describe("열람 우선 판정", () => {
  // 열람 시각이 있으면 기간이나 문의 시각과 상관없이 열람함으로 거절한다.
  // 기간 판정이 먼저 오거나 문의와 열람의 앞뒤를 견주면 아래 셋 중 하나가 환불·기간 지남으로 바뀐다.
  it("기간 안이고 열람 시각이 문의보다 이르면 opened 거절을 돌려준다", () => {
    const record = purchase({ openedAt: confirmedPlus(1) });

    expect(decideRefund(record, confirmedPlus(2))).toEqual({ kind: "reject", reason: "opened", openedAt: confirmedPlus(1) });
  });

  it("기간 안이고 열람 시각이 문의보다 늦어도 opened 거절을 돌려준다", () => {
    const record = purchase({ openedAt: confirmedPlus(3) });

    expect(decideRefund(record, confirmedPlus(2))).toEqual({ kind: "reject", reason: "opened", openedAt: confirmedPlus(3) });
  });

  it("문의가 168시간을 넘겼어도 열람 시각이 있으면 opened 거절을 돌려준다", () => {
    const record = purchase({ openedAt: confirmedPlus(100) });

    expect(decideRefund(record, confirmedPlus(169))).toEqual({ kind: "reject", reason: "opened", openedAt: confirmedPlus(100) });
  });
});

describe("환불 기간 경계", () => {
  it("문의가 결제 확인과 같은 시각이면 환불을 돌려준다", () => {
    expect(decideRefund(purchase(), CONFIRMED_AT)).toEqual({ kind: "refund", amount: 4900, inquiryAt: CONFIRMED_AT });
  });

  it("문의가 결제 확인 168시간 정각이면 환불을 돌려준다", () => {
    expect(decideRefund(purchase(), confirmedPlus(168))).toEqual({
      kind: "refund",
      amount: 4900,
      inquiryAt: confirmedPlus(168),
    });
  });

  it("문의가 결제 확인 168시간을 1밀리초 넘기면 window_expired 거절과 네 시각을 돌려준다", () => {
    expect(decideRefund(purchase(), confirmedPlus(168, 1))).toEqual({
      kind: "reject",
      reason: "window_expired",
      paymentConfirmedAt: CONFIRMED_AT,
      windowEndsAt: confirmedPlus(168),
      windowLastSecond: confirmedPlus(168, -1000),
      inquiryAt: confirmedPlus(168, 1),
    });
  });

  // 처리 중 표시는 선점 단계에서 걸러낸다. 판정 함수에서 한 번 더 거절하면 같은 재진입을 두 곳에서 처리하게 된다.
  it("처리 중 표시가 있어도 기간 안이면 구매 금액 그대로 환불을 돌려준다", () => {
    const record = purchase({ amount: 9900, refundClaimedAt: confirmedPlus(5) });

    expect(decideRefund(record, confirmedPlus(2))).toEqual({ kind: "refund", amount: 9900, inquiryAt: confirmedPlus(2) });
  });
});
