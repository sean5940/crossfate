// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { JSX } from "react";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { SaleMessages } from "./sale-messages";

export interface CheckoutUnavailableProps {
  product: PremiumProduct;
  messages: SaleMessages;
  termsHref: string;
  refundHref: string;
  termsLabel: string;
  refundLabel: string;
}

export function CheckoutUnavailable(props: CheckoutUnavailableProps): JSX.Element {
  void props;
  return <></>;
}
