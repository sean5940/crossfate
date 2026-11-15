import koUi from "@/i18n/ko/ui.json";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

/** luck-deep 결제 화면이 지금 보이는 미성년자 안내 글이다. JSON 값을 그대로 가져와 두 글이 따로 바뀌지 않게 한다. */
export const MINOR_CANCEL_NOTICE_KO: string = koUi.paywall.minorsNote;

/** 뼈대라 어느 상품에도 안내를 주지 않는다. */
export function periodCheckoutMinorNotice(product: PeriodProduct): string | null {
  void product;
  return null;
}
