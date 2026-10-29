// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { FormState } from "@/app/actions";
import type { StartCheckoutRejectCode, StartCheckoutResult } from "@/server/global-launch/start-checkout";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

export type CheckoutStartOutcome =
  | { kind: "ready"; checkout: PortOneCheckoutParams }
  | { kind: "rejected"; code: StartCheckoutRejectCode | "unknown" };

export function checkoutStartOutcomeOf(state: FormState): CheckoutStartOutcome {
  void state;
  return { kind: "rejected", code: "unknown" };
}

export function checkoutStartOutcomeOfResult(result: StartCheckoutResult): CheckoutStartOutcome {
  void result;
  return { kind: "rejected", code: "unknown" };
}
