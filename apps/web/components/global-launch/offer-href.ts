// 구매 버튼이 가는 주소를 한 곳에서 고른다.
import type { Locale } from "@crossfate/narrate";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface OfferCheckoutHrefInput {
  locale: Locale;
  product: PremiumProduct;
  subjectId: string;
  /** 같은 페이지에 결제 폼(`#paywall`)이 그려지는가. */
  paywallRendered: boolean;
}

/**
 * luck-deep·match-deep 은 따로 된 결제 화면 없이 결과·궁합 페이지의 결제 폼(`#paywall`)에서 판다.
 * `/result|match/{id}/checkout` 은 한국어 전용 올해·이번 주 상세(year-deep·week-deep) 결제 화면이라
 * 다른 언어에서는 404 이고 한국어에서도 이 상품의 결제 화면이 아니다. 그래서 언어와 폼 유무에 상관없이 폼 자리를 가리킨다.
 * 폼이 없는 페이지(성별을 아직 안 받은 결과)는 한국어와 같이 그 자리에 성별 고르기가 있거나 아무것도 없다.
 */
export function offerCheckoutHref(input: OfferCheckoutHrefInput): string {
  void input;
  return "#paywall";
}
