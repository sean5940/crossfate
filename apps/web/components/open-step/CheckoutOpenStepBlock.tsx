/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이라 props 를 아직 읽지 않는다. 구현 task 가 결제 화면 요소를 그리게 만들면서 이 줄을 지운다. */
/**
 * 결제 화면에 들어가는 열어보기 요소 다섯을 그리는 컴포넌트다 (ADR-0004 6절 `CheckoutOpenStepBlock`).
 * 다섯은 제공 방법·청약철회 고지·누구나 열기 고지·동의 체크 칸·결제 버튼이다.
 *
 * 지금은 스텁이라 아무것도 그리지 않는다(빈 Fragment). 체크 칸과 버튼에 붙일 속성은 `consentInputProps`·`payButtonProps` 로 받는다.
 */

import type { ButtonHTMLAttributes, InputHTMLAttributes, JSX } from "react";

import type { OpenStepCheckoutMessages } from "./checkout-messages";

export interface CheckoutOpenStepBlockProps {
  messages: OpenStepCheckoutMessages;
  consentInputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, "type">;
  payButtonProps?: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;
}

export function CheckoutOpenStepBlock(props: CheckoutOpenStepBlockProps): JSX.Element {
  return <></>;
}
