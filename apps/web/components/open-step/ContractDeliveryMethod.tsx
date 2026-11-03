/**
 * 계약 내용 화면의 "제공 방법" 칸 하나를 그리는 컴포넌트다 (ADR-0004 6절 `ContractDeliveryMethod`).
 *
 * 칸 이름과 값 두 요소를 Fragment 로 이어서 그린다. 어떤 태그로 그릴지는 `labelAs`·`valueAs` 로 받고,
 * 안 넘기면 계약 내용 화면(`PurchaseReceipt`)의 `dl` 안에서 쓰는 `dt`·`dd` 로 그린다.
 */

import type { JSX } from "react";

import type { OpenStepContractMessages } from "./checkout-messages";
import { UX_KEY_ATTR } from "./ux-key";

export interface ContractDeliveryMethodProps {
  messages: OpenStepContractMessages;
  labelAs?: "dt" | "th" | "span";
  valueAs?: "dd" | "td" | "p";
}

const UX_KEY_PREFIX = "ux.open_to_unlock.05";

export function ContractDeliveryMethod({
  messages,
  labelAs = "dt",
  valueAs = "dd",
}: ContractDeliveryMethodProps): JSX.Element {
  const Label = labelAs;
  const Value = valueAs;
  return (
    <>
      <Label
        {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.delivery_method_label` }}
        className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]"
      >
        {messages.deliveryMethodLabel}
      </Label>
      <Value
        {...{ [UX_KEY_ATTR]: `${UX_KEY_PREFIX}.delivery_method` }}
        className="min-w-0 break-keep [overflow-wrap:anywhere] text-[14px] leading-relaxed"
      >
        {messages.deliveryMethod}
      </Value>
    </>
  );
}
