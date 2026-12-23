/**
 * 결제 화면 본문 (ADR-0029 6절). 서버 컴포넌트이고 결제 화면 route 두 곳이 그린다.
 * 상품 정보 → 미리보기 카드 → `children`(결제 폼: 접힘부터 결제 버튼까지) 순서로 한 덩어리를 그린다.
 * 셋은 솔기로 이은 조각이고 조각 안에는 상자를 더 그리지 않는다.
 *
 * ADR 6절의 `buyerFields`·`statusSlot`·`consentInputProps`·`payButtonProps` 는 폼의 클라이언트 상태에서 나와
 * 서버 컴포넌트가 미리 만들 수 없다. 그래서 이 컴포넌트는 폼을 `children` 으로 받는다(impl 판정 2).
 * 블록 순서는 `CHECKOUT_BLOCK_ORDER` 가 ADR 값이다.
 */
import type { JSX, ReactNode } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Patch, patchClass } from "@/components/ui/Patch";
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
    <section
      data-ux-key={epicUxKey("04", "checkout_block")}
      className="grid grid-cols-1 gap-[2px] bg-(--kr-seam-line) p-[2px]"
    >
      <TrackOnMount event="checkout_view" params={{ product }} />

      <div data-ui="patch" data-ux-key={epicUxKey("04", "product_info")} className={patchClass("kr-yeonchija")}>
        <h1 data-ux-key={epicUxKey("04", "product_name")} className={`${KR_HEADLINE} break-keep`}>
          {productName}
        </h1>
        {intro !== null && <p className={`${KR_BODY} mt-3`}>{intro}</p>}
        <p data-ux-key={epicUxKey("04", "price")} className={`${KR_HEADLINE} mt-4 break-keep`}>
          {priceLabel}
        </p>
        <p data-ux-key={AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice} className={`${KR_BODY} mt-2 text-(--kr-text-muted)`}>
          {minorNotice}
        </p>
      </div>

      <div data-ui="patch" data-ux-key={epicUxKey("04", "preview_card")} className={patchClass("kr-saemosi")}>
        <h2 className={`${KR_BRAND} break-keep`}>{preview.title}</h2>
        <p data-ux-key={epicUxKey("04", "preview_desc")} className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>
          {preview.desc}
        </p>
        <div className="mt-4">{preview.excerpt}</div>
      </div>

      <Patch tone="kr-saemosi">{children}</Patch>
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
