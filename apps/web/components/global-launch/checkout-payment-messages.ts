// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { AppLocale } from "@/i18n/config";

export interface CheckoutPaymentMessages {
  progress: string;
  error: string;
}

export const CHECKOUT_PAYMENT_MESSAGES_EN: CheckoutPaymentMessages = { progress: "", error: "" };

export function getCheckoutPaymentMessages(locale: AppLocale): CheckoutPaymentMessages {
  void locale;
  return CHECKOUT_PAYMENT_MESSAGES_EN;
}
