/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이라 props 를 아직 읽지 않는다. 구현 task 가 제공 방법 칸을 그리게 만들면서 이 줄을 지운다. */
/**
 * 계약 내용 화면의 "제공 방법" 칸 하나를 그리는 컴포넌트다 (ADR-0004 6절 `ContractDeliveryMethod`).
 *
 * 지금은 스텁이라 아무것도 그리지 않는다(빈 Fragment). 칸 이름과 값을 어떤 태그로 그릴지는 `labelAs`·`valueAs` 로 받는다.
 * 지금 계약 내용 화면(`PurchaseReceipt`)은 `dl` 안에서 `dt`·`dd` 를 쓰므로 구현 task 는 그 둘을 기본으로 삼는다.
 */

import type { JSX } from "react";

import type { OpenStepContractMessages } from "./checkout-messages";

export interface ContractDeliveryMethodProps {
  messages: OpenStepContractMessages;
  labelAs?: "dt" | "th" | "span";
  valueAs?: "dd" | "td" | "p";
}

export function ContractDeliveryMethod(props: ContractDeliveryMethodProps): JSX.Element {
  return <></>;
}
