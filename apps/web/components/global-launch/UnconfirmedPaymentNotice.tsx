// 결제 미확인 안내와 문의처다. 시그니처는 ADR-0013 6절 그대로.
// 결제 다시 하기나 구매 버튼은 두지 않는다(UXDR-0014 2절).
import type { JSX } from "react";

import { NOTICE_BOX_CLASS } from "@/components/open-step/notice-style";

import type { UnconfirmedMessages } from "./unconfirmed-messages";
import { uxKeyGL } from "./ux-key";

export interface UnconfirmedPaymentNoticeProps {
  screen: "02" | "03";
  messages: UnconfirmedMessages;
  contact: string;
}

export function UnconfirmedPaymentNotice({ screen, messages, contact }: UnconfirmedPaymentNoticeProps): JSX.Element {
  return (
    <>
      <div role="status" className={`mt-6 ${NOTICE_BOX_CLASS}`} data-ux-key={uxKeyGL(screen, "unconfirmed_notice")}>
        {messages.notice}
      </div>
      <p className="mt-3 text-[15px] leading-relaxed break-keep" data-ux-key={uxKeyGL(screen, "unconfirmed_contact")}>
        {`${messages.contactLabel} ${contact}`}
      </p>
    </>
  );
}
