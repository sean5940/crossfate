"use client";
// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { InputHTMLAttributes, JSX } from "react";

import type { OpenStepCheckoutMessages } from "@/components/open-step/checkout-messages";

import type { CheckoutPaymentMessages } from "./checkout-payment-messages";
import type { CheckoutStartOutcome } from "./checkout-start-outcome";
import type { PaymentWindowOpener } from "./payment-window";

export interface CheckoutPayFlowProps {
  checkoutMessages: OpenStepCheckoutMessages;
  consentInputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, "type">;
  messages: CheckoutPaymentMessages;
  unavailableMessage: string;
  start: () => Promise<CheckoutStartOutcome>;
  opener?: PaymentWindowOpener;
  onPaid: (result: { paymentId: string }) => void;
}

export function CheckoutPayFlow(props: CheckoutPayFlowProps): JSX.Element {
  void props;
  return <></>;
}
