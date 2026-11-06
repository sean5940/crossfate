// 구매 버튼이 가는 주소를 한 곳에서 고른다.
import type { Locale } from "@crossfate/narrate";

import { GENDER_PICK_ANCHOR } from "@/components/gender-pick-anchor";
import { localePath } from "@/i18n/config";
import { withStartIntent } from "@/lib/start-intent";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface OfferCheckoutHrefInput {
  locale: Locale;
  product: PremiumProduct;
  subjectId: string;
  /** 같은 페이지에 결제 폼(`#paywall`)이 그려지는가. */
  paywallRendered: boolean;
  /** 같은 페이지에 성별 고르기(`#gender-pick`)가 그려지는가. 결과 페이지만 넘긴다. */
  genderPickRendered?: boolean;
}

/**
 * luck-deep·match-deep 은 따로 된 결제 화면 없이 결과·궁합 페이지의 결제 폼(`#paywall`)에서 판다.
 * `/result|match/{id}/checkout` 은 한국어 전용 올해·이번 주 상세(year-deep·week-deep) 결제 화면이라 이 상품에는 쓰지 않는다.
 * 폼이 없으면 성별 고르기 자리로 보낸다. 둘 다 없는 페이지(성별 없이 만든 남의 결과 등)에서 빈 앵커를 가리키면
 * 눌러도 아무 일이 없으므로 생년월일 입력 화면으로 보내 자기 결과에서 사게 한다. 궁합 상품이면 궁합 시작 표시를 잇는다.
 */
export function offerCheckoutHref(input: OfferCheckoutHrefInput): string {
  if (input.paywallRendered) return "#paywall";
  if (input.genderPickRendered === true) return `#${GENDER_PICK_ANCHOR}`;
  const birth = localePath(input.locale, "/birth");
  return input.product === "match-deep" ? withStartIntent(birth, "match") : birth;
}
