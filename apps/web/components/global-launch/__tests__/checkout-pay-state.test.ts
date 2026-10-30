import { describe, expect, it } from "vitest";

import {
  checkoutPayReducer,
  type CheckoutPayEvent,
  type CheckoutPayState,
} from "@/components/global-launch/checkout-pay-state";

const EVENTS: readonly CheckoutPayEvent[] = [
  { type: "press" },
  { type: "started" },
  { type: "start_rejected", code: "channel_unavailable" },
  { type: "start_rejected", code: "sale_unavailable" },
  { type: "window_failed" },
  { type: "window_cancelled" },
  { type: "window_paid" },
];

const phaseAfter = (state: CheckoutPayState, event: CheckoutPayEvent) => checkoutPayReducer(state, event).phase;

describe("checkoutPayReducer", () => {
  it("대기 중에 결제 버튼을 누르면 시작 중이 된다", () => {
    expect(phaseAfter({ phase: "idle" }, { type: "press" })).toBe("starting");
  });

  it("대기 중에 결제 버튼 누름 말고 다른 사건이 들어오면 그대로 대기 중이다", () => {
    const others = EVENTS.filter((event) => event.type !== "press");
    expect(others.map((event) => phaseAfter({ phase: "idle" }, event))).toEqual(others.map(() => "idle"));
  });

  it("시작 중이나 결제창이 열린 중에 결제 버튼을 또 눌러도 상태가 그대로다", () => {
    expect(phaseAfter({ phase: "starting" }, { type: "press" })).toBe("starting");
    expect(phaseAfter({ phase: "window_open" }, { type: "press" })).toBe("window_open");
  });

  it("시작이 받아들여지면 결제창이 열린 상태가 된다", () => {
    expect(phaseAfter({ phase: "starting" }, { type: "started" })).toBe("window_open");
  });

  it("시작이 sale_unavailable 로 거절되면 결제 불가 상태가 되고 그 밖의 코드는 실패가 된다", () => {
    expect(phaseAfter({ phase: "starting" }, { type: "start_rejected", code: "sale_unavailable" })).toBe("unavailable");
    expect(phaseAfter({ phase: "starting" }, { type: "start_rejected", code: "channel_unavailable" })).toBe("failed");
    expect(phaseAfter({ phase: "starting" }, { type: "start_rejected", code: "unknown" })).toBe("failed");
  });

  it("결제창이 열린 중에 결제가 실패하거나 손님이 취소하면 실패 상태가 된다", () => {
    expect(phaseAfter({ phase: "window_open" }, { type: "window_failed" })).toBe("failed");
    expect(phaseAfter({ phase: "window_open" }, { type: "window_cancelled" })).toBe("failed");
  });

  it("결제창이 열린 중에 결제가 끝나면 결제 완료 상태가 된다", () => {
    expect(phaseAfter({ phase: "window_open" }, { type: "window_paid" })).toBe("paid");
  });

  it("실패 상태에서 결제 버튼을 다시 누르면 시작 중이 된다", () => {
    expect(phaseAfter({ phase: "failed" }, { type: "press" })).toBe("starting");
  });

  it("결제 불가 상태는 어떤 사건이 들어와도 그대로다", () => {
    expect(EVENTS.map((event) => phaseAfter({ phase: "unavailable" }, event))).toEqual(EVENTS.map(() => "unavailable"));
  });

  it("결제 완료 상태는 어떤 사건이 들어와도 그대로다", () => {
    expect(EVENTS.map((event) => phaseAfter({ phase: "paid" }, event))).toEqual(EVENTS.map(() => "paid"));
  });
});
