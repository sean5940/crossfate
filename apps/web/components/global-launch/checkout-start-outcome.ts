// 시그니처는 ADR-0012 6절 그대로.
import type { FormState } from "@/app/actions";
import type { StartCheckoutRejectCode, StartCheckoutResult } from "@/server/global-launch/start-checkout";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

export type CheckoutStartOutcome =
  | { kind: "ready"; checkout: PortOneCheckoutParams }
  | { kind: "rejected"; code: StartCheckoutRejectCode | "unknown" };

export function checkoutStartOutcomeOf(state: FormState): CheckoutStartOutcome {
  // ADR-0012 6절: checkout 값이 있으면 currency 칸이 없어도 ready 로 읽는다.
  if (state.checkout) return { kind: "ready", checkout: state.checkout as PortOneCheckoutParams };
  if (state.error) return { kind: "rejected", code: state.rejectCode ?? "unknown" };
  return { kind: "rejected", code: "unknown" };
}

export function checkoutStartOutcomeOfResult(result: StartCheckoutResult): CheckoutStartOutcome {
  return result.status === "ready"
    ? { kind: "ready", checkout: result.checkout }
    : { kind: "rejected", code: result.code };
}
