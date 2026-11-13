/**
 * 상품별 결제 화면의 문구 (UX-epic-20261104-04). `i18n/epic-20261104-checkout.json` 의 `checkout` 칸을 읽는다.
 */
import type { AppLocale } from "@/i18n/config";
import checkoutDictionary from "@/i18n/epic-20261104-checkout.json";

export interface CheckoutScreenMessages {
  loading: string;
  previewTitle: string;
  previewDesc: string;
  foldClose: string;
  foldDeliveryHeading: string;
}

type CheckoutDictionaryLocale = (typeof checkoutDictionary)["ko"];

const CHECKOUT_DICTIONARY: Readonly<Record<string, CheckoutDictionaryLocale>> = checkoutDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getCheckoutScreenMessages(locale: AppLocale): CheckoutScreenMessages {
  const messages = Object.hasOwn(CHECKOUT_DICTIONARY, locale) ? CHECKOUT_DICTIONARY[locale] : undefined;
  return (messages ?? checkoutDictionary.ko).checkout;
}
