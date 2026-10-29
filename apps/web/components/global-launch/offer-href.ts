// 구매 버튼이 가는 주소를 한 곳에서 고른다. 결제 화면 라우트가 정해지면 이 파일만 고친다(TASK-10).
import type { Locale } from "@crossfate/narrate";

import { localePath } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface OfferCheckoutHrefInput {
  locale: Locale;
  product: PremiumProduct;
  subjectId: string;
  /** 같은 페이지에 결제 폼(`#paywall`)이 그려지는가. */
  paywallRendered: boolean;
}

export function offerCheckoutHref({ locale, product, subjectId, paywallRendered }: OfferCheckoutHrefInput): string {
  if (paywallRendered) return "#paywall";
  const base = product === "match-deep" ? "match" : "result";
  return localePath(locale, `/${base}/${subjectId}/checkout`);
}
