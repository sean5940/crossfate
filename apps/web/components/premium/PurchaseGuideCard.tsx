/**
 * 결과·궁합 화면의 구매 안내 카드 (ADR-0029 6절). 서버 컴포넌트다.
 * 스텁이라 빈 Fragment 를 그린다. 카드 마크업은 구현 task 가 채운다.
 * 문구는 `i18n/epic-20261104-checkout.json` 에서 읽는다.
 */
import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import checkoutDictionary from "@/i18n/epic-20261104-checkout.json";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export type GuideScreen = "03" | "07";

export interface PurchaseGuideCardProps {
  screen: GuideScreen;
  product: PremiumProduct;
  href: string;
  name: string;
  intro: string;
  includes: readonly string[];
  priceLabel: string;
  buttonLabel: string;
}

export function PurchaseGuideCard(props: PurchaseGuideCardProps): JSX.Element {
  void props;
  return <></>;
}

export interface GuideCardMessages {
  buttonLabel: string;
}

type CheckoutDictionaryLocale = (typeof checkoutDictionary)["ko"];

const CHECKOUT_DICTIONARY: Readonly<Record<string, CheckoutDictionaryLocale>> = checkoutDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getGuideCardMessages(locale: AppLocale): GuideCardMessages {
  const messages = Object.hasOwn(CHECKOUT_DICTIONARY, locale) ? CHECKOUT_DICTIONARY[locale] : undefined;
  return (messages ?? checkoutDictionary.ko).guideCard;
}
