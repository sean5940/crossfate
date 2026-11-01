// 결제 시작 뒤 진행 중 표시와 실패 안내 문구. 시그니처는 ADR-0012 6절 그대로.
import type { AppLocale } from "@/i18n/config";
import koUi from "@/i18n/ko/ui.json";

export interface CheckoutPaymentMessages {
  progress: string;
  error: string;
}

/** UX-global-launch-04 3절 영어 값이다. */
export const CHECKOUT_PAYMENT_MESSAGES_EN: CheckoutPaymentMessages = {
  progress: "Opening the payment window…",
  error: "Payment was not completed. Tap Pay now to try again.",
};

const CHECKOUT_PAYMENT_MESSAGES_KO: CheckoutPaymentMessages = {
  progress: koUi.paywall.pending,
  error: koUi.paywall.payFailedNote,
};

export function getCheckoutPaymentMessages(locale: AppLocale): CheckoutPaymentMessages {
  return locale === "en" ? CHECKOUT_PAYMENT_MESSAGES_EN : CHECKOUT_PAYMENT_MESSAGES_KO;
}
