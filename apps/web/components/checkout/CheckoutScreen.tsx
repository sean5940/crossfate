/**
 * 결제 화면 본문 (ADR-0029 6절). 서버 컴포넌트이고 결제 화면 route 두 곳이 그린다.
 * 상품 정보 → 미리보기 카드 → `children`(결제 폼: 접힘부터 결제 버튼까지) 순서로 한 덩어리를 그린다.
 * 덩어리 바깥 틀에는 테두리·바탕을 두지 않는다. 상자는 미리보기 카드와 제한 사실 띠 둘뿐이다.
 *
 * ADR 6절의 `buyerFields`·`statusSlot`·`consentInputProps`·`payButtonProps` 는 폼의 클라이언트 상태에서 나와
 * 서버 컴포넌트가 미리 만들 수 없다. 그래서 이 컴포넌트는 폼을 `children` 으로 받는다(impl 판정 2).
 * 블록 순서는 `CHECKOUT_BLOCK_ORDER` 가 ADR 값이다.
 */
import type { JSX, ReactNode } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { card } from "@/components/ui";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { epicUxKey } from "./ux-key";

export interface CheckoutScreenProps {
  product: PremiumProduct;
  productName: string;
  priceLabel: string;
  minorNotice: string;
  intro: string | null;
  preview: { title: string; desc: string; excerpt: JSX.Element };
  /** 결제 폼. 접힘·환불 링크·구매자 칸·제한 사실·동의 칸·결제 버튼·상태 표시를 그린다. */
  children: ReactNode;
}

export function CheckoutScreen({
  product,
  productName,
  priceLabel,
  minorNotice,
  intro,
  preview,
  children,
}: CheckoutScreenProps): JSX.Element {
  return (
    <section data-ux-key={epicUxKey("04", "checkout_block")}>
      <TrackOnMount event="checkout_view" params={{ product }} />

      <div data-ux-key={epicUxKey("04", "product_info")}>
        <h1
          data-ux-key={epicUxKey("04", "product_name")}
          className="font-display text-3xl break-keep text-[var(--color-gold-soft)]"
        >
          {productName}
        </h1>
        {intro !== null && <p className="mt-3 text-base leading-relaxed text-[var(--color-text)]">{intro}</p>}
        <p data-ux-key={epicUxKey("04", "price")} className="mt-4 text-2xl font-bold break-keep text-[var(--color-gold-soft)]">
          {priceLabel}
        </p>
        <p data-ux-key={AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice} className="mt-2 text-base leading-relaxed text-[var(--color-muted)]">
          {minorNotice}
        </p>
      </div>

      <div data-ux-key={epicUxKey("04", "preview_card")} className={`${card} mt-6 p-5`}>
        <h2 className="font-display text-xl break-keep text-[var(--color-text)]">{preview.title}</h2>
        <p data-ux-key={epicUxKey("04", "preview_desc")} className="mt-1 text-sm leading-relaxed text-[var(--color-muted)]">
          {preview.desc}
        </p>
        <div className="mt-4">{preview.excerpt}</div>
      </div>

      <div className="mt-6">{children}</div>
    </section>
  );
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
