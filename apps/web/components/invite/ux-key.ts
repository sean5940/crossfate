/** 친구 궁합판이 더한 요소 이름이다. 01 은 초대 화면, 02 는 궁합 화면, 03 은 결과 화면과 첫 화면이다. */
interface FriendBoardUxKeyTable {
  "01": "lead" | "open_outside" | "own_link" | "slots" | "slot_note" | "my_result" | "people" | "person" | "nickname_hint" | "one_tap" | "one_tap_error" | "one_tap_other";
  "02": "guest_link" | "send" | "tell" | "open_board" | "delete_match";
  "03": "match_button" | "home_friends" | "home_result";
}

export function friendBoardUxKey<S extends keyof FriendBoardUxKeyTable>(screen: S, element: FriendBoardUxKeyTable[S]): string {
  return `ux.friend_board.${screen}.${element}`;
}
