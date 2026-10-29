// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { JSX, ReactNode } from "react";

import type { AppLocale } from "@/i18n/config";
import type { SaleOffer } from "@/server/global-launch/sale-offer";

import type { SaleMessages } from "./sale-messages";

export interface OfferAreaProps {
  offer: SaleOffer;
  locale: AppLocale;
  messages: SaleMessages;
  checkoutHref: string;
  legacyKoPrice?: ReactNode;
}

export function OfferArea(props: OfferAreaProps): JSX.Element {
  void props;
  return <></>;
}
