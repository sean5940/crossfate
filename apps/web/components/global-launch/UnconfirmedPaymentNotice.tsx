// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0013 6절 그대로.
import type { JSX } from "react";

import type { UnconfirmedMessages } from "./unconfirmed-messages";

export interface UnconfirmedPaymentNoticeProps {
  screen: "02" | "03";
  messages: UnconfirmedMessages;
  contact: string;
}

export function UnconfirmedPaymentNotice(props: UnconfirmedPaymentNoticeProps): JSX.Element {
  void props;
  return <></>;
}
