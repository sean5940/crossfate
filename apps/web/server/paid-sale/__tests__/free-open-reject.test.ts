// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { startPeriodCheckout } from "@/server/fortune-calendar/period-checkout";
import type { SaleContext } from "@/server/global-launch/sale-offer";
import { startCheckout, type StartCheckoutDeps } from "@/server/global-launch/start-checkout";
import { checkoutPayReducer } from "@/components/global-launch/checkout-pay-state";

import { FREE_OPEN, isFreeOpen } from "../free-open";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

/** 무료 열기 스위치를 대역하지 않고 실제 값으로 결제 시작 함수를 부른다(ADR-0069 2.8). */
describe("무료 열기 동안 결제 시작 거절", () => {
  it("스위치는 켜져 있고 판정 함수도 참이다", () => {
    expect([FREE_OPEN, isFreeOpen()]).toEqual([true, true]);
  });

  it("startCheckout 은 구매 기록을 만들기 전에 free_open 으로 거절한다", async () => {
    const createPending = vi.fn();
    const newPaymentId = vi.fn(() => "pay-1");
    const deps = {
      store: { createPending },
      config: { channelKeys: { domestic: "ch", eximbay: "ch" } },
      newPaymentId,
    } as unknown as StartCheckoutDeps;

    const result = await startCheckout(
      { product: "luck-deep", subjectId: "reading-1", locale: "ko" },
      {} as SaleContext,
      deps,
    );

    expect(result).toEqual({ status: "rejected", code: "free_open" });
    expect([createPending.mock.calls.length, newPaymentId.mock.calls.length]).toEqual([0, 0]);
  });

  it("startPeriodCheckout 은 대상 조회와 구매 시작 없이 free_open 으로 거절한다", async () => {
    const targetExists = vi.fn(async () => true);
    const start = vi.fn();

    const result = await startPeriodCheckout(
      { productId: "year-deep", targetId: "reading-1", locale: "ko", consent: true },
      { targetExists, start },
    );

    expect(result).toEqual({ ok: false, error: "free_open" });
    expect([targetExists.mock.calls.length, start.mock.calls.length]).toEqual([0, 0]);
  });

  it("결제 버튼 상태는 free_open 거절을 판매 없음으로 받는다", () => {
    expect(checkoutPayReducer({ phase: "starting" }, { type: "start_rejected", code: "free_open" })).toEqual({
      phase: "unavailable",
    });
  });
});
