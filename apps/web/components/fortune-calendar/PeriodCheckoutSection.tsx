/**
 * 세 상품 결제 화면 한 구획이다. 결제 화면 route 와 시험 진입점(`periodCheckoutScreenElement`)이 같이 그린다.
 * 문구는 지금 기간 키로 만들고 폼은 기존 `CheckoutForm` 에 `period` 를 넘겨 그린다.
 */

import type { FormState } from "@/app/actions";
import { periodCheckoutMinorNotice } from "@/components/checkout/minor-notice";
import { CheckoutForm } from "@/components/premium/CheckoutForm";
import { PatchGrid, patchClass } from "@/components/ui/Patch";
import { PERIOD_PRODUCT_PRICE, periodKeyOf } from "@/server/fortune-calendar/products";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

import { periodCheckoutMessagesKo } from "./messages";

export interface PeriodCheckoutSectionProps {
  product: PeriodProduct;
  subjectId: string;
  locale: string;
  now: Date;
  live: boolean;
  payerName?: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
}

export function PeriodCheckoutSection({ product, subjectId, now, live, payerName, action }: PeriodCheckoutSectionProps) {
  // 무료 열기 동안은 결제 구획을 그리지 않는다(ADR-0069 2.8).
  if (isFreeOpen()) return null;
  const messages = periodCheckoutMessagesKo(product, periodKeyOf(product, now));
  return (
    <PatchGrid columns={1}>
      {/* 결제 구획에는 `data-ux-key` 밖의 `data-*` 를 두지 않아 `Patch` 대신 모양만 빌린다. */}
      <div className={patchClass("kr-saemosi")}>
        <CheckoutForm
          product={{ id: product, priceLabel: `${PERIOD_PRODUCT_PRICE.toLocaleString("en-US")}원` }}
          targetId={subjectId}
          action={action}
          live={live}
          payerName={payerName}
          period={{ product, messages, minorNotice: periodCheckoutMinorNotice(product) }}
        />
      </div>
    </PatchGrid>
  );
}
