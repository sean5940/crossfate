// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
import type { AppLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface SaleMessages {
  productName: Record<PremiumProduct, string>;
  buyButton: string;
  unavailableNotice: string;
}

export const SALE_MESSAGES_EN: SaleMessages = {
  productName: { "luck-deep": "", "match-deep": "" },
  buyButton: "",
  unavailableNotice: "",
};

export const SALE_MESSAGES_KO: SaleMessages = {
  productName: { "luck-deep": "", "match-deep": "" },
  buyButton: "",
  unavailableNotice: "",
};

export function getSaleMessages(locale: AppLocale): SaleMessages {
  void locale;
  return SALE_MESSAGES_KO;
}
