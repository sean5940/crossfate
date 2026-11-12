/**
 * 결제 화면 본문 (ADR-0029 6절). 서버 컴포넌트이고 결제 화면 route 두 곳이 그린다.
 * 스텁이라 빈 Fragment 를 그린다. 블록 순서는 `CHECKOUT_BLOCK_ORDER` 가 ADR 값이다.
 */
import type { ComponentProps, JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface CheckoutScreenProps {
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  now: Date;
  productName: string;
  priceLabel: string;
  minorNotice: string;
  intro: string | null;
  preview: { title: string; desc: string; excerpt: JSX.Element };
  buyerFields: JSX.Element | null;
  statusSlot: JSX.Element | null;
  consentInputProps?: ComponentProps<"input">;
  payButtonProps?: ComponentProps<"button">;
}

export function CheckoutScreen(props: CheckoutScreenProps): JSX.Element {
  void props;
  return <></>;
}

/** Key 요소가 문서에 나오는 순서다. */
export const CHECKOUT_BLOCK_ORDER = [
  "ux.epic_20261104.04.product_info",
  "ux.epic_20261104.04.preview_card",
  "ux.epic_20261102.04.notice_fold",
  "ux.epic_20261102.04.refund_link",
  "ux.epic_20261102.04.restriction_sentence",
  "ux.open_to_unlock.04.consent_label",
  "ux.open_to_unlock.04.pay_button",
] as const;
