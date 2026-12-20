// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { StartCheckoutRejectCode } from "@/server/global-launch/start-checkout";

export type CheckoutPayState =
  | { phase: "idle" }
  | { phase: "starting" }
  | { phase: "window_open" }
  | { phase: "failed" }
  | { phase: "unavailable" }
  | { phase: "paid" };

export type CheckoutPayEvent =
  | { type: "press" }
  | { type: "started" }
  | { type: "start_rejected"; code: StartCheckoutRejectCode | "unknown" }
  | { type: "window_failed" }
  | { type: "window_cancelled" }
  | { type: "window_paid" };

export function checkoutPayReducer(state: CheckoutPayState, event: CheckoutPayEvent): CheckoutPayState {
  switch (state.phase) {
    case "idle":
    case "failed":
      return event.type === "press" ? { phase: "starting" } : state;
    case "starting":
      if (event.type === "started") return { phase: "window_open" };
      if (event.type === "start_rejected") {
        return event.code === "sale_unavailable" || event.code === "free_open"
          ? { phase: "unavailable" }
          : { phase: "failed" };
      }
      return state;
    case "window_open":
      if (event.type === "window_paid") return { phase: "paid" };
      if (event.type === "window_failed" || event.type === "window_cancelled") return { phase: "failed" };
      return state;
    case "unavailable":
    case "paid":
      return state;
  }
}
