/**
 * 세 상품 결제 화면 블록의 스텁이다 (ADR-0006 6절 `PeriodCheckoutBlock`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때 `input type="hidden"` 과 `data-ux-key` 밖의 `data-*` 를 내지 않는다.
 */

import type React from "react";

import type { PeriodProduct } from "@/server/purchases/purchase-store";

import type { PeriodCheckoutMessages } from "./messages";

export interface PeriodCheckoutBlockProps {
  product: PeriodProduct;
  messages: PeriodCheckoutMessages;
  consentInputProps?: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">;
  payButtonProps?: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">;
}

export function PeriodCheckoutBlock(_props: PeriodCheckoutBlockProps) {
  return <div />;
}
