// 판매 불가(EU·영국 등) 접속의 결제 화면이다. 상품 이름·결제 불가 안내·약관 링크만 그리고 결제 요소는 그리지 않는다.
// 시그니처는 ADR-0012 6절 그대로.
import type { JSX } from "react";

import { KR_BRAND } from "@/components/newyear/kr-ui";
import { CHECKOUT_LINK_CLASS } from "@/components/open-step/notice-style";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { SaleMessages } from "./sale-messages";
import { SaleUnavailableNotice } from "./SaleUnavailableNotice";
import { uxKeyGL } from "./ux-key";

export interface CheckoutUnavailableProps {
  product: PremiumProduct;
  messages: SaleMessages;
  termsHref: string;
  refundHref: string;
  termsLabel: string;
  refundLabel: string;
}

export function CheckoutUnavailable({
  product,
  messages,
  termsHref,
  refundHref,
  termsLabel,
  refundLabel,
}: CheckoutUnavailableProps): JSX.Element {
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-saemosi">
        <h2 data-ux-key={uxKeyGL("04", "product_name")} className={`${KR_BRAND} break-keep`}>
          {messages.productName[product]}
        </h2>
        <SaleUnavailableNotice screen="04" message={messages.unavailableNotice} />
        <p className="mt-3 flex flex-wrap justify-center gap-x-4">
          <Link href={termsHref} data-ux-key={uxKeyGL("04", "terms_link")} className={CHECKOUT_LINK_CLASS}>
            {termsLabel}
          </Link>
          <Link href={refundHref} data-ux-key={uxKeyGL("04", "refund_link")} className={CHECKOUT_LINK_CLASS}>
            {refundLabel}
          </Link>
        </p>
      </Patch>
    </PatchGrid>
  );
}
