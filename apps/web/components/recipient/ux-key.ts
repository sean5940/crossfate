/** 받은 사람 화면이 더한 요소 이름이다. 01 은 개인 결과, 02 는 궁합이다. */
interface RecipientUxKeyTable {
  "01": "entry" | "match_button" | "own_reading" | "send_button";
  "02": "visitor_match" | "visitor_button" | "visitor_button_end" | "maker_invite" | "maker_button";
}

export function recipientUxKey<S extends keyof RecipientUxKeyTable>(screen: S, element: RecipientUxKeyTable[S]): string {
  return `ux.recipient_screens.${screen}.${element}`;
}
