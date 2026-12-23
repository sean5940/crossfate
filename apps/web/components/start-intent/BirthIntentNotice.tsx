/**
 * 생년월일 입력 화면의 시작 표시 안내. 카드에서 넘어온 사람에게 지금 무엇을 하는 중인지 알린다.
 */
import { KR_BODY, KR_BRAND } from "@/components/newyear/kr-ui";

import type { StartIntentMessages } from "./messages";

export interface BirthIntentNoticeProps {
  messages: StartIntentMessages;
}

const KEY = "ux.epic_20261102.02";

export function BirthIntentNotice({ messages }: BirthIntentNoticeProps) {
  return (
    <div>
      <h2 data-ux-key={`${KEY}.intent_title`} className={KR_BRAND}>
        {messages.birthTitle}
      </h2>
      <p
        data-ux-key={`${KEY}.intent_lead`}
        className={`mt-1 ${KR_BODY} text-(--kr-text-muted)`}
      >
        {messages.birthLead}
      </p>
    </div>
  );
}
