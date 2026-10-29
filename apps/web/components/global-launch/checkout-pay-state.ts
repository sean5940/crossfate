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
  void event;
  return state;
}
