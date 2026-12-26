/** 초대 화면이 누구를 한 사람으로 세는지 정한다. 모인 화면과 첫 화면과 궁합 화면과 지우기가 같은 답을 쓴다. */
import type { BirthInput } from "@crossfate/engines";

import { cleanNickname } from "@/lib/nickname";
import type { MatchWithReadings, StoredReading } from "@/lib/store";

/** 한 화면에서 읽는 궁합 수다. 사람마다 체계를 모두 계산하므로 위를 막아 둔다. */
export const FRIEND_BOARD_LIMIT = 200;

/** 열쇠 차례만 다른 입력을 같다고 본다. */
function inputKey(input: BirthInput): string {
  const entries = Object.entries(input).filter(([, value]) => value !== undefined);
  return JSON.stringify(entries.sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** 두 번 넣은 사람을 한 사람으로 묶는 열쇠다. */
export function personKey({ nickname, input }: StoredReading): string {
  return JSON.stringify([cleanNickname(nickname) ?? null, inputKey(input)]);
}

/** `other` 가 내 링크를 시험하려고 내가 넣은 것인가. `owned` 는 이 브라우저가 만든 결과들이다. */
export function isMyTest(me: StoredReading, other: StoredReading, owned: ReadonlySet<string>): boolean {
  const mine = cleanNickname(me.nickname);
  const theirs = cleanNickname(other.nickname);
  if (mine !== undefined && mine === theirs && me.input.date === other.input.date) return true;
  return inputKey(me.input) === inputKey(other.input) && (!mine || !theirs || owned.has(other.id));
}

export interface Friend {
  match: MatchWithReadings;
  other: StoredReading;
  /** 내가 그 사람의 링크로 들어갔다. */
  invitedMe: boolean;
}

/** 나와 궁합을 본 사람들이다. 내 시험은 빼고 두 번 넣은 사람은 앞의 것만 남긴다. 차례는 `matches` 그대로다. */
export function friendsOf(me: StoredReading, matches: readonly MatchWithReadings[], owned: ReadonlySet<string>): Friend[] {
  const seen = new Set<string>();
  const friends: Friend[] = [];
  for (const match of matches) {
    const invitedMe = match.a.id !== me.id;
    const other = invitedMe ? match.a : match.b;
    if (isMyTest(me, other, owned)) continue;
    const person = personKey(other);
    if (seen.has(person)) continue;
    seen.add(person);
    friends.push({ match, other, invitedMe });
  }
  return friends;
}
