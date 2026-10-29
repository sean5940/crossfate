// 시그니처는 ADR-0012 6절 그대로.
import type { FormState } from "@/app/actions";
import type { StartCheckoutRejectCode, StartCheckoutResult } from "@/server/global-launch/start-checkout";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

export type CheckoutStartOutcome =
  | { kind: "ready"; checkout: PortOneCheckoutParams }
  | { kind: "rejected"; code: StartCheckoutRejectCode | "unknown" };

export function checkoutStartOutcomeOf(state: FormState): CheckoutStartOutcome {
  // 기간 상품이 쓰던 옛 모양(currency 칸 없음)은 판매 상품 둘의 결제 값이 아니라 ready 로 읽지 않는다.
  if (state.checkout && "currency" in state.checkout) return { kind: "ready", checkout: state.checkout };
  if (state.error) return { kind: "rejected", code: state.rejectCode ?? "unknown" };
  return { kind: "rejected", code: "unknown" };
}

export function checkoutStartOutcomeOfResult(result: StartCheckoutResult): CheckoutStartOutcome {
  return result.status === "ready"
    ? { kind: "ready", checkout: result.checkout }
    : { kind: "rejected", code: result.code };
}
