/**
 * 열어보기 화면의 UX Key 를 만드는 모듈이다 (ADR-0001 6절 `uxKey`·`UX_KEY_ATTR`·`screenOf`).
 *
 * `uxKey` 는 `ux.open_to_unlock.<NN>.<element>` 꼴을 내고 `UX_KEY_ATTR` 는 실제 속성 이름이다. `screenOf` 는 luck-deep 이면 `"01"`, match-deep 이면 `"02"` 를 돌려준다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { PremiumProduct } from "@/server/purchases/purchase-store";

export type OpenStepScreen = "01" | "02";

export type OpenStepElement =
  | "report_area"
  | "report_title"
  | "toc_heading"
  | "toc"
  | "toc_item"
  | "pre_open_notice"
  | "anyone_opens_notice"
  | "open_button"
  | "open_progress"
  | "open_error"
  | "section_title"
  | "section_body"
  | "match_paid_items"
  | "match_score"
  | "match_card"
  | "match_card_label"
  | "match_card_text"
  | "match_advice_heading"
  | "match_advice";

export function uxKey(screen: OpenStepScreen, element: OpenStepElement): string {
  return `ux.open_to_unlock.${screen}.${element}`;
}

/** 결제 화면 접힘 구간(epic-20261102 화면 04)의 요소 이름이다. */
export type CheckoutFoldElement = "notice_fold" | "notice_toggle" | "refund_link" | "restriction_sentence";

export function uxKeyCheckoutFold(element: CheckoutFoldElement): string {
  return `ux.epic_20261102.04.${element}`;
}

export const UX_KEY_ATTR = "data-ux-key";

export function screenOf(product: PremiumProduct): OpenStepScreen {
  return product === "match-deep" ? "02" : "01";
}
