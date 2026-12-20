import { beforeEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@/i18n/messages";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import type { CheckoutRequest } from "./payment-requester";

// 서버 액션 모듈 경계의 배선 판정이라 추출할 수 없다. 대체한 모듈은 저장소·구매·소유권·기간 상품 시작·확인 조회다.
const mocks = vi.hoisted(() => ({
  getMatch: vi.fn(),
  getReading: vi.fn(),
  start: vi.fn(),
  precheck: vi.fn(),
  confirm: vi.fn(),
  fetchPayment: vi.fn(),
  revalidatePath: vi.fn(),
  readPaymentConfig: vi.fn(),
  adapterConfirm: vi.fn(),
}));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/store", () => ({
  getMatch: mocks.getMatch,
  getReading: mocks.getReading,
  saveMatch: vi.fn(),
  saveReading: vi.fn(),
  deleteReading: vi.fn(),
}));
vi.mock("@/lib/purchase", () => ({
  isUnlocked: vi.fn(),
  paymentAdapter: () => ({ prepare: async () => ({ ok: false }), confirm: mocks.adapterConfirm }),
}));
vi.mock("@/lib/ownership", () => ({ grantOwnership: vi.fn(), isOwner: vi.fn(), revokeOwnership: vi.fn() }));
vi.mock("@/lib/payment/portoneClient", () => ({ fetchPayment: mocks.fetchPayment }));
vi.mock("@/lib/payment/env", () => ({ readPaymentConfig: mocks.readPaymentConfig }));
// 결제 확인 시각을 2026-10-14 12:00 KST 로 둔다. 그 주의 열쇠는 2026-10-12 다.
vi.mock("@/server/time", () => ({ systemClock: { now: () => new Date("2026-10-14T03:00:00Z") } }));
vi.mock("@/server/fortune-calendar/start-purchase", () => ({
  startPeriodPurchase: mocks.start,
  precheckPeriodPayment: mocks.precheck,
  confirmPeriodPayment: mocks.confirm,
}));

import { confirmPayment, unlockReport } from "@/app/actions";

const ERRORS = getMessages("ko").ui.errors;
const CHECKOUT = { orderId: "order-1" } as unknown as CheckoutRequest;

function unlockForm(productId: string, targetId: string): FormData {
  const form = new FormData();
  form.set("locale", "ko");
  form.set("productId", productId);
  form.set("targetId", targetId);
  form.set("consent", "on");
  return form;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getMatch.mockResolvedValue(null);
  mocks.getReading.mockResolvedValue(null);
  mocks.readPaymentConfig.mockReturnValue({ mode: "dev" });
});

describe("unlockReport 의 기간 상품 갈래", () => {
  it.each(["week-deep", "year-deep"])("%s 를 저장소에 없는 대상으로 시작하면 시작을 부르지 않고 대상 없음 오류를 낸다", async (productId) => {
    const state = await unlockReport({}, unlockForm(productId, "missing-id"));

    expect(mocks.start).not.toHaveBeenCalled();
    expect(state).toEqual({ error: ERRORS.badProduct });
  });

  it("궁합이 있는 week-deep 시작은 시작을 한 번 부르고 결제 요청만 돌려준다", async () => {
    mocks.getMatch.mockResolvedValue({ id: "m-1" });
    mocks.start.mockResolvedValue({ status: "started", purchaseId: "p-1", periodKey: "2026-10-12", checkout: CHECKOUT });

    const state = await unlockReport({}, unlockForm("week-deep", "m-1"));

    expect(mocks.start).toHaveBeenCalledTimes(1);
    expect(state).toEqual({ checkout: CHECKOUT });
  });

  it("기간 상품이 아닌 luck-deep 은 시작 갈래를 타지 않는다", async () => {
    mocks.getReading.mockResolvedValue({ id: "r-1" });

    await unlockReport({}, unlockForm("luck-deep", "r-1"));

    expect(mocks.start).not.toHaveBeenCalled();
  });
});

describe("confirmPayment 의 기간 상품 갈래", () => {
  it.each(["week-deep", "year-deep", "group-deep"])("%s 가 이미 확정된 구매면 승인 조회 없이 결제 실패 오류를 낸다", async (productId) => {
    mocks.precheck.mockResolvedValue({
      status: "already_settled",
      purchase: { id: "pay-1", product: productId, subjectId: "s-1" } as PurchaseRecord,
    });

    const state = await confirmPayment({ paymentId: "pay-1", productId, targetId: "s-1", locale: "ko" });

    expect(mocks.fetchPayment).not.toHaveBeenCalled();
    expect(mocks.confirm).not.toHaveBeenCalled();
    expect(state).toEqual({ error: ERRORS.payFailed });
  });

  it("결제 대행사 설정이 없어 승인되지 않으면 확정하지 않고 결제 실패 오류를 낸다", async () => {
    const purchase = { id: "pay-1", product: "week-deep", subjectId: "s-1" } as PurchaseRecord;
    mocks.precheck.mockResolvedValue({ status: "approvable", purchase });

    const state = await confirmPayment({ paymentId: "pay-1", productId: "week-deep", targetId: "s-1", locale: "ko" });

    expect(mocks.confirm).not.toHaveBeenCalled();
    expect(state).toEqual({ error: ERRORS.payFailed });
  });

  // PC 결제창은 결제 화면 주소에 그대로 남는다. 확인이 끝나면 모바일 복귀와 같은 산 기간 자리로 보내야 한다.
  it.each([
    ["week-deep", "m-1", "2026-10-12", "/ko/match/m-1?paid=week:2026-10-12"],
    ["year-deep", "r-1", "2026", "/ko/result/r-1?paid=year:2026"],
    ["week-deep", "m-1", "2026-10-05", "/ko/match/m-1?paid=week:2026-10-05&week=2026-10-05"],
  ])("%s 결제가 확인되면 산 기간 자리 주소(%s·%s)를 돌려준다", async (productId, targetId, periodKey, expected) => {
    const purchase = {
      id: "pay-1",
      product: productId,
      subjectId: targetId,
      periodKey,
      amount: 1000,
    } as PurchaseRecord;
    mocks.precheck.mockResolvedValue({ status: "approvable", purchase });
    mocks.readPaymentConfig.mockReturnValue({
      mode: "portone",
      apiSecret: "secret",
      channelKey: "ch-1",
      channelType: "TEST",
    });
    mocks.fetchPayment.mockResolvedValue({
      ok: true,
      payment: {
        id: "pay-1",
        status: "PAID",
        channel: { type: "TEST", key: "ch-1" },
        currency: "KRW",
        amount: { total: 1000, paid: 1000, cancelled: 0 },
      },
    });
    mocks.confirm.mockResolvedValue({ status: "settled", purchase });

    const state = await confirmPayment({ paymentId: "pay-1", productId, targetId, locale: "ko" });

    expect(mocks.confirm).toHaveBeenCalledTimes(1);
    expect(state).toEqual({ redirectTo: expected });
  });

  it.each([
    ["luck-deep", "r-1"],
    ["match-deep", "m-1"],
  ])("%s 결제 확인 성공 반환값에는 redirectTo 키가 없다", async (productId, targetId) => {
    mocks.adapterConfirm.mockResolvedValue({ ok: true });

    const state = await confirmPayment({ paymentId: "pay-1", productId, targetId, locale: "ko" });

    expect(mocks.adapterConfirm).toHaveBeenCalledTimes(1);
    expect(state).not.toHaveProperty("redirectTo");
    expect(state).toEqual({});
  });

  it("기간 상품 결제 확인 실패 반환값에는 redirectTo 키가 없다", async () => {
    mocks.precheck.mockResolvedValue({
      status: "already_settled",
      purchase: { id: "pay-1", product: "week-deep", subjectId: "m-1", periodKey: "2026-10-12" } as PurchaseRecord,
    });

    const state = await confirmPayment({ paymentId: "pay-1", productId: "week-deep", targetId: "m-1", locale: "ko" });

    expect(state).toEqual({ error: ERRORS.payFailed });
    expect(state).not.toHaveProperty("redirectTo");
  });
});
