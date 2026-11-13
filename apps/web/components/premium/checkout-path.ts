/**
 * 상품별 결제 화면 주소 (ADR-0029 6절). 부수 효과가 없다.
 * luck-deep 은 결과 주소 아래, match-deep 은 궁합 주소 아래 결제 화면이다. 쿼리와 해시를 붙이지 않는다.
 * 같은 주소의 `?product=year-deep|week-deep` 는 기간 상품 결제 화면이 쓴다(`periodCheckoutPath`).
 */
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export function premiumCheckoutPath(product: PremiumProduct, locale: AppLocale, subjectId: string): string {
  const base = product === "luck-deep" ? "/result/" : "/match/";
  return publicPath(locale, base + subjectId + "/checkout");
}
