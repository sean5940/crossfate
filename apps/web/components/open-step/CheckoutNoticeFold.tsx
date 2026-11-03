"use client";

/**
 * 결제 전 안내를 접고 펴는 컴포넌트의 스텁이다 (ADR-0023 6절 `CheckoutNoticeFold`).
 * 아직 아무것도 그리지 않는다. 접힘 구현은 TASK-4 가 맡는다.
 */

import type { JSX, ReactNode } from "react";

import type { CheckoutFoldMessages } from "./checkout-messages";

export interface CheckoutNoticeFoldProps {
  messages: CheckoutFoldMessages;
  children: ReactNode;
}

export function CheckoutNoticeFold(props: CheckoutNoticeFoldProps): JSX.Element {
  void props;
  return <></>;
}
