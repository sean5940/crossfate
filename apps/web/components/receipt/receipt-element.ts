/**
 * 영수증 시험 진입점 (ADR-0029 6절). 저장소의 구매 기록으로 운영 `PurchaseReceipt` 를 그린다.
 * 소유자 확인(`receiptForOwner`)은 페이지가 하는 일이라 여기서는 거치지 않는다.
 * `opened` 는 렌더에 쓰지 않는다. 열기 전과 연 뒤의 영수증 문장이 같다(ADR-0029 2.6).
 */
import { createElement } from "react";
import type { JSX } from "react";

import { products } from "@crossfate/narrate";

import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { PurchaseReceipt } from "@/components/premium/PurchaseReceipt";
import { isEnabledLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { findUnlockedPurchase } from "@/lib/purchase";
import { receiptBusiness, receiptFields } from "@/lib/receipt";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export async function receiptElement(input: {
  product: PremiumProduct;
  subjectId: string;
  locale: string;
  opened: boolean;
}): Promise<JSX.Element> {
  const { locale } = input;
  if (!isEnabledLocale(locale)) throw new Error(`켜지 않은 언어입니다: ${locale}`);
  const purchase = await findUnlockedPurchase(input.product, input.subjectId);
  if (purchase === null) throw new Error(`열린 구매 기록이 없습니다: ${input.product} ${input.subjectId}`);
  const fields = receiptFields(purchase, products(locale)[input.product], receiptBusiness(locale), locale);
  if (fields === null) throw new Error(`영수증 줄을 만들지 못했습니다: ${input.product} ${input.subjectId}`);
  return withI18nProvider(locale, createElement(PurchaseReceipt, { fields, t: getMessages(locale).ui.receipt }));
}
