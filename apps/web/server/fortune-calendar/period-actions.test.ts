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
}));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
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
  paymentAdapter: () => ({ prepare: async () => ({ ok: false }) }),
}));
vi.mock("@/lib/ownership", () => ({ grantOwnership: vi.fn(), isOwner: vi.fn(), revokeOwnership: vi.fn() }));
vi.mock("@/lib/payment/portoneClient", () => ({ fetchPayment: mocks.fetchPayment }));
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
});
