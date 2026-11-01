// 시그니처는 ADR-0013 6절 그대로. `customData` 만 필수 칸으로 조였다.
import { findProduct } from "@crossfate/narrate";

import type { AppLocale } from "@/i18n/config";
import { encodeCustomData } from "@/lib/payment/verify";
import type { SaleOffer } from "@/server/global-launch/sale-offer";

import { toPortOneAmount, type Currency } from "./channel";
import type { PortOneConfig } from "./portone-config";

// payMethod·customData·customer 는 ADR 6절 주석대로 이 에픽 전 국내 요청(CheckoutForm)이 보내던 칸을 옮긴 칸이다.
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
  /** 국내는 `encodeCustomData` 값이고 엑심베이는 빈 문자열이다. 결제 폼이 빈 문자열을 "없음" 으로 읽는다. */
  customData: string;
  /** 브라우저가 구매자 칸 값으로 채운다. 해외 판매(엑심베이)는 전화번호 없이 이름·이메일만 싣는다. */
  customer?: { fullName: string; phoneNumber?: string; email: string };
}

/**
 * 결제창에 넘길 요청 값을 만든다. `redirectUrl` 은 경로만 담고 브라우저가 `location.origin` 을 앞에 붙인다.
 * 국내 칸은 이 에픽 전 `CheckoutForm` 이 보내던 값과 같다.
 */
export function buildCheckoutParams(
  input: { offer: Extract<SaleOffer, { kind: "sell" }>; paymentId: string; subjectId: string; locale: AppLocale },
  config: PortOneConfig,
): PortOneCheckoutParams {
  const { offer, paymentId, subjectId, locale } = input;
  const channelKey = config.channelKeys[offer.channel];
  if (channelKey === null) {
    throw new Error(`${offer.channel} 채널 키가 없습니다`);
  }
  const product = findProduct(offer.product, locale);
  if (!product) {
    throw new Error(`모르는 상품입니다: ${offer.product}`);
  }
  const common = {
    storeId: config.storeId,
    channelKey,
    paymentId,
    orderName: product.name,
    totalAmount: toPortOneAmount(offer.currency, offer.amount),
    currency: offer.currency,
    redirectUrl: `/api/payment/return/${locale}/${offer.product}/${encodeURIComponent(subjectId)}`,
  };
  if (offer.channel === "domestic") {
    // 영어 화면은 KG이니시스 결제창도 영어(EN_US)로 연다. 한국어는 이 에픽 전처럼 locale 칸 없이 보낸다.
    return {
      ...common,
      payMethod: "CARD",
      ...(locale === "en" ? { locale: "EN_US" as const } : {}),
      customData: encodeCustomData(offer.product, subjectId),
    };
  }
  return { ...common, locale: locale === "en" ? "EN_US" : "KO_KR", customData: "" };
}
