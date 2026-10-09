import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Purchase } from "../db/types";
import { readConsentedAt } from "../payment/consent";
import { readPaymentConfig } from "../payment/env";
import { encodeCustomData } from "../payment/verify";
import { findUnlockedPurchase, isUnlocked, paymentAdapter } from "../purchase";

// purchase.ts 가 Cloudflare 런타임을 불러오지 않게 저장소와 결제 설정 읽기를 대체한다.
// 저장소는 각 테스트가 정한 구매 행 하나만 돌려주고, 구매 기록 호출은 받은 인자를 모아 둔다.
const db = vi.hoisted(() => ({
  row: null as Purchase | null,
  recorded: [] as unknown[][],
}));

vi.mock("../db", () => ({
  store: () => ({
    findPurchase: async () => db.row,
    recordPurchase: async (...args: unknown[]) => {
      db.recorded.push(args);
    },
  }),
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

const CONSENTED_AT = "2026-10-10T03:04:05.000Z";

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

  // 확인 칸을 받은 요청과 구매를 기록하는 요청이 다르다. 결제창 값에 실린 시각이
  // 기록하는 쪽에서 같은 시각으로 읽혀야 서버 시각이 구매 행까지 간다.
  it("포트원 설정에서 동의 시각을 주고 결제를 준비하면 결제창 값에서 같은 시각을 읽을 수 있다", async () => {
    usePortone();
    db.row = null;
    const result = await paymentAdapter().prepare({ ...input, consentedAt: CONSENTED_AT });
    if (!result.ok || result.mode !== "window") throw new Error("결제창 값을 받지 못했다");
    const { paymentId, customData } = result.checkout;
    expect(await readConsentedAt("secret", { id: paymentId, customData })).toBe(CONSENTED_AT);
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

describe("개발용 결제 확인(confirm)", () => {
  beforeEach(() => {
    vi.mocked(readPaymentConfig).mockReturnValue({ mode: "dev" });
    db.recorded.length = 0;
  });

  // 개발용은 같은 요청 안에서 구매를 기록하므로 서명 없이 받은 시각을 기록 인자로 바로 넘긴다.
  it("동의 시각을 주고 결제를 확인하면 구매 기록 호출의 5번째 인자에 그 시각이 담긴다", async () => {
    await paymentAdapter().confirm({
      productId: "luck-deep",
      targetId: "abc",
      consentedAt: CONSENTED_AT,
    });
    expect(db.recorded).toEqual([["luck-deep", "abc", null, false, { consentedAt: CONSENTED_AT }]]);
  });

  // 시각이 없는 호출은 기존 호출 모양(5번째 인자 없음)을 그대로 지켜야 저장소가 빈 값을 받지 않는다.
  it("동의 시각 없이 결제를 확인하면 구매 기록 호출의 5번째 인자가 없다", async () => {
    await paymentAdapter().confirm({ productId: "luck-deep", targetId: "abc" });
    expect(db.recorded).toEqual([["luck-deep", "abc", null, false, undefined]]);
  });
});
