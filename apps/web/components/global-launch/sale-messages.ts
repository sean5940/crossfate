// 시그니처는 ADR-0012 6절 그대로. 구매 버튼 문구만 상품별로 갈라 matchBuyButton 을 더했다(화면 명세 3절).
// 값은 i18n/sale.json 에서 읽는다. ui.json 에 넣으면 아홉 언어 사전이 같은 키를 요구해 별도 파일로 뒀다.
import type { AppLocale } from "@/i18n/config";
import saleDictionary from "@/i18n/sale.json";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface SaleMessages {
  productName: Record<PremiumProduct, string>;
  buyButton: string;
  matchBuyButton: string;
  unavailableNotice: string;
}

export const SALE_MESSAGES_EN: SaleMessages = saleDictionary.en;

export const SALE_MESSAGES_KO: SaleMessages = saleDictionary.ko;

/** en 이면 영어 문구를 내고 그 밖의 언어는 한국어로 물러선다(`getMessages` 와 같은 규칙). */
export function getSaleMessages(locale: AppLocale): SaleMessages {
  return locale === "en" ? SALE_MESSAGES_EN : SALE_MESSAGES_KO;
}
