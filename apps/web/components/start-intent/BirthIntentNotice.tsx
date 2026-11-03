/**
 * 생년월일 입력 화면의 시작 표시 안내. 지금은 몸체 없는 스텁이라 아무것도 그리지 않는다.
 */
import type { StartIntentMessages } from "./messages";

export interface BirthIntentNoticeProps {
  messages: StartIntentMessages;
}

export function BirthIntentNotice(props: BirthIntentNoticeProps) {
  void props;
  return <></>;
}
