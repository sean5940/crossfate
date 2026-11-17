import koUi from "@/i18n/ko/ui.json";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

/** luck-deep 결제 화면이 지금 보이는 미성년자 안내 글이다. JSON 값을 그대로 가져와 두 글이 따로 바뀌지 않게 한다. */
export const MINOR_CANCEL_NOTICE_KO: string = koUi.paywall.minorsNote;

/**
 * 기간 상품 결제 화면에 넣을 미성년자 안내 글이다. 개인 결과를 사는 year-deep 만 luck-deep 과 같은 글을 받는다.
 * 궁합(week-deep)과 그룹(group-deep)은 null 이라 블록에 안내를 더하지 않는다. 결과의 나이는 보지 않는다.
 * 이 파일은 ui.json 을 불러오므로 server 컴포넌트에서만 부른다.
 */
export function periodCheckoutMinorNotice(product: PeriodProduct): string | null {
  return product === "year-deep" ? MINOR_CANCEL_NOTICE_KO : null;
}
