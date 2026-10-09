import { describe, expect, it, vi } from "vitest";

import type { Purchase } from "../db/types";
import { readPaymentConfig } from "../payment/env";
import { encodeCustomData } from "../payment/verify";
import { findUnlockedPurchase, isUnlocked, paymentAdapter } from "../purchase";

// purchase.ts 가 Cloudflare 런타임을 불러오지 않게 저장소와 결제 설정 읽기를 대체한다.
// 저장소는 각 테스트가 정한 구매 행 하나만 돌려준다.
const db = vi.hoisted(() => ({ row: null as Purchase | null }));

vi.mock("../db", () => ({
  store: () => ({ findPurchase: async () => db.row }),
}));
vi.mock("../payment/env", () => ({ readPaymentConfig: vi.fn() }));

function purchase(overrides: Partial<Purchase> = {}): Purchase {
  return {
    id: "purchase-1",
    productId: "luck-deep",
    targetId: "abc",
    transactionId: null,
    paidAt: "2026-10-01T00:00:00.000Z",
    settled: true,
    amount: 1000,
    paymentId: "pay-1",
    refundedAt: null,
    consentedAt: null,
    ...overrides,
  };
}

describe("isUnlocked", () => {
  it("구매 행이 없는 대상은 거짓이다", async () => {
    db.row = null;
    expect(await isUnlocked("luck-deep", "abc")).toBe(false);
  });

  it("환불하지 않은 정산 구매는 참이다", async () => {
    db.row = purchase();
    expect(await isUnlocked("luck-deep", "abc")).toBe(true);
  });

  it("결제 아이디 없이 남은 무료 기간 기록은 참이다", async () => {
    db.row = purchase({ settled: false, paymentId: null, amount: null });
    expect(await isUnlocked("luck-deep", "abc")).toBe(true);
  });

  it("환불 시각이 채워진 구매는 거짓이다", async () => {
    db.row = purchase({ refundedAt: "2026-10-09T01:00:00.000Z" });
    expect(await isUnlocked("luck-deep", "abc")).toBe(false);
  });
});

describe("findUnlockedPurchase", () => {
  it("환불하지 않은 구매는 저장된 행을 그대로 돌려준다", async () => {
    const row = purchase();
    db.row = row;
    expect(await findUnlockedPurchase("luck-deep", "abc")).toBe(row);
  });

  it("환불 시각이 채워진 구매는 null 을 돌려준다", async () => {
    db.row = purchase({ refundedAt: "2026-10-09T01:00:00.000Z" });
    expect(await findUnlockedPurchase("luck-deep", "abc")).toBeNull();
  });
});

describe("결제 준비(prepare)", () => {
  const input = { productId: "luck-deep", targetId: "abc", orderName: "심층 리포트", amount: 1000 } as const;

  function usePortone() {
    vi.mocked(readPaymentConfig).mockReturnValue({
      mode: "portone",
      apiSecret: "secret",
      webhookSecret: "hook",
      storeId: "store-1",
      channelKey: "channel-1",
      channelType: "TEST",
    });
  }

  it("포트원 설정에서 환불한 대상이면 결제창 정보 없이 거절한다", async () => {
    usePortone();
    db.row = purchase({ refundedAt: "2026-10-09T01:00:00.000Z" });
    expect(await paymentAdapter().prepare(input)).toEqual({ ok: false });
  });

  it("포트원 설정에서 구매 행이 없는 대상이면 금액과 대상이 담긴 결제창 정보를 준다", async () => {
    usePortone();
    db.row = null;
    expect(await paymentAdapter().prepare(input)).toMatchObject({
      ok: true,
      mode: "window",
      checkout: { totalAmount: 1000, customData: encodeCustomData("luck-deep", "abc") },
    });
  });

  it("포트원 설정에서 무료 기간 기록만 있는 대상이면 결제창 정보를 준다", async () => {
    usePortone();
    db.row = purchase({ settled: false, paymentId: null, amount: null });
    expect(await paymentAdapter().prepare(input)).toMatchObject({ ok: true, mode: "window" });
  });

  it("개발용 설정에서 환불한 대상이면 거절한다", async () => {
    vi.mocked(readPaymentConfig).mockReturnValue({ mode: "dev" });
    db.row = purchase({ refundedAt: "2026-10-09T01:00:00.000Z" });
    expect(await paymentAdapter().prepare(input)).toEqual({ ok: false });
  });

  it("개발용 설정에서 구매 행이 없는 대상이면 결제창 없이 바로 연다", async () => {
    vi.mocked(readPaymentConfig).mockReturnValue({ mode: "dev" });
    db.row = null;
    expect(await paymentAdapter().prepare(input)).toEqual({ ok: true, mode: "instant" });
  });
});
