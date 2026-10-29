// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0013 6절 그대로.
import type { AppLocale } from "@/i18n/config";
import type { SaleOffer } from "@/server/global-launch/sale-offer";

import type { Currency } from "./channel";
import type { PortOneConfig } from "./portone-config";

// payMethod·customData·customer 는 ADR 6절 주석대로 이 에픽 전 국내 요청(CheckoutForm)이 보내던 칸을 옮긴 선택 칸이다.
export interface PortOneCheckoutParams {
  storeId: string;
  channelKey: string;
  paymentId: string;
  orderName: string;
  totalAmount: number;
  currency: Currency;
  locale?: "EN_US" | "KO_KR";
  redirectUrl: string;
  payMethod?: "CARD";
  customData?: string;
  customer?: { fullName: string; phoneNumber: string; email: string };
}

export function buildCheckoutParams(
  input: { offer: Extract<SaleOffer, { kind: "sell" }>; paymentId: string; subjectId: string; locale: AppLocale },
  config: PortOneConfig,
): PortOneCheckoutParams {
  void input;
  void config;
  return { storeId: "", channelKey: "", paymentId: "", orderName: "", totalAmount: 0, currency: "KRW", redirectUrl: "" };
}
