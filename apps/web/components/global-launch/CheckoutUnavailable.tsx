// 판매 불가(EU·영국 등) 접속의 결제 화면이다. 상품 이름·결제 불가 안내·약관 링크만 그리고 결제 요소는 그리지 않는다.
// 시그니처는 ADR-0012 6절 그대로.
import Link from "next/link";
import type { JSX } from "react";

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

const LINK_CLASS = "text-[var(--color-muted)] underline underline-offset-4";

export function CheckoutUnavailable({
  product,
  messages,
  termsHref,
  refundHref,
  termsLabel,
  refundLabel,
}: CheckoutUnavailableProps): JSX.Element {
  return (
    <div>
      <h2 data-ux-key={uxKeyGL("04", "product_name")} className="font-display text-xl font-bold">
        {messages.productName[product]}
      </h2>
      <SaleUnavailableNotice screen="04" message={messages.unavailableNotice} />
      <p className="mt-3 flex justify-center gap-4 text-[11px]">
        <Link href={termsHref} data-ux-key={uxKeyGL("04", "terms_link")} className={LINK_CLASS}>
          {termsLabel}
        </Link>
        <Link href={refundHref} data-ux-key={uxKeyGL("04", "refund_link")} className={LINK_CLASS}>
          {refundLabel}
        </Link>
      </p>
    </div>
  );
}
