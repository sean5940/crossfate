/**
 * 상품별 결제 화면 주소 (ADR-0029 6절). 부수 효과가 없다.
 * 스텁이라 빈 문자열을 낸다. 같은 주소에서 상품을 가르는 규칙은 구현 task 가 정한다.
 */
import type { AppLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export function premiumCheckoutPath(product: PremiumProduct, locale: AppLocale, subjectId: string): string {
  void product;
  void locale;
  void subjectId;
  return "";
}
