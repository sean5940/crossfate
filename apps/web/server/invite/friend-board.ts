/**
 * 초대 링크 하나로 모인 궁합을 만든 사람에게 보일 꼴로 만든다.
 * 상대의 생년월일과 결과 아이디는 밖으로 내보내지 않는다. 이름과 갈래와 궁합 아이디만 나간다.
 * 예외는 `elsewhere` 하나다. 내가 시험 삼아 넣은 링크의 아이디라 이 브라우저가 이미 아는 값이다.
 */
import { crossRead } from "@crossfate/axes";
import { computeAll, type BirthInput } from "@crossfate/engines";
import { matchRead, pickBoard, type BoardAxis, type BoardLine } from "@crossfate/match";
import { honor, type Locale } from "@crossfate/narrate";

import { cleanNickname } from "@/lib/nickname";
import { ownedIdsFromCookieHeader } from "@/lib/ownership";
import { listMatchesOf, type MatchWithReadings, type StoredReading } from "@/lib/store";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";

/** 한 화면에서 읽는 궁합 수다. 사람마다 체계를 모두 계산하므로 위를 막아 둔다. */
export const FRIEND_BOARD_LIMIT = 200;

export interface FriendBoardPerson {
  matchId: string;
  name: string;
  line: BoardLine;
}

export interface FriendBoard {
  /** 최근에 본 사람부터다. 내 시험은 빼고 두 번 넣은 사람은 한 번만 센다. */
  people: FriendBoardPerson[];
  slots: { axis: BoardAxis; names: string[] }[];
  /** 읽을 수 있는 만큼 꽉 채워 읽었다. 더 오래된 궁합은 셈에 들지 않는다. */
  capped: boolean;
  /**
   * 내 시험만 있고 그 가운데 다른 결과의 링크에 넣은 것이 있을 때 그 결과 아이디다.
   * 카카오톡에서 자기 링크를 연 사람은 친구가 모인 화면이 따로 있어 그리로 안내한다.
   */
  elsewhere: string | null;
}

/** 이름을 비운 사람을 부르는 말이다. 화면 언어의 글을 받는다. */
export interface FriendBoardNames {
  locale: Locale;
  someone: string;
  inviter: string;
}

/** 열쇠 차례만 다른 입력을 같다고 본다. */
function inputKey(input: BirthInput): string {
  const entries = Object.entries(input).filter(([, value]) => value !== undefined);
  return JSON.stringify(entries.sort(([a], [b]) => (a < b ? -1 : 1)));
}

export function isMyTest(me: StoredReading, other: StoredReading, owned: ReadonlySet<string>): boolean {
  const mine = cleanNickname(me.nickname);
  const theirs = cleanNickname(other.nickname);
  if (mine !== undefined && mine === theirs && me.input.date === other.input.date) return true;
  return inputKey(me.input) === inputKey(other.input) && (!mine || !theirs || owned.has(other.id));
}

/** 겹치는 이름 뒤에 번호를 붙인다. 먼저 본 사람이 1 이고 이미 있는 이름과 같아지는 번호는 건너뛴다. */
function numberSameNames(newestFirst: readonly string[]): string[] {
  const taken = new Set(newestFirst);
  const next = new Map<string, number>();
  const oldestFirst = [...newestFirst].reverse();
  return oldestFirst
    .map((name) => {
      if (oldestFirst.indexOf(name) === oldestFirst.lastIndexOf(name)) return name;
      let n = next.get(name) ?? 1;
      while (taken.has(`${name} ${n}`)) n += 1;
      next.set(name, n + 1);
      return `${name} ${n}`;
    })
    .reverse();
}

/** `matches` 는 저장소가 낸 차례(최근 것부터) 그대로 받는다. */
export function buildFriendBoard(
  me: StoredReading,
  matches: readonly MatchWithReadings[],
  owned: ReadonlySet<string>,
  names: FriendBoardNames,
): FriendBoard {
  const seen = new Set<string>();
  const kept: { match: MatchWithReadings; other: StoredReading; invitedMe: boolean }[] = [];
  let testedAt: string | null = null;
  for (const match of matches) {
    const invitedMe = match.a.id !== me.id;
    const other = invitedMe ? match.a : match.b;
    if (isMyTest(me, other, owned)) {
      if (invitedMe) testedAt ??= match.a.id;
      continue;
    }
    const person = JSON.stringify([cleanNickname(other.nickname) ?? null, inputKey(other.input)]);
    if (seen.has(person)) continue;
    seen.add(person);
    kept.push({ match, other, invitedMe });
  }

  const shown = numberSameNames(
    kept.map(({ other, invitedMe }) => {
      const nickname = cleanNickname(other.nickname);
      if (nickname) return honor(nickname, names.locale);
      return invitedMe ? names.inviter : names.someone;
    }),
  );
  const nameOf = new Map(kept.map(({ match }, i) => [match.id, shown[i]!]));

  const mine = crossRead(computeAll(me.input, FIXED_READING_REFERENCE_TIME));
  const picked = pickBoard(
    kept.map(({ match, other }) => ({
      id: match.id,
      createdAt: match.createdAt,
      reading: matchRead(mine, crossRead(computeAll(other.input, FIXED_READING_REFERENCE_TIME))),
    })),
  );

  return {
    people: kept.map(({ match }) => ({ matchId: match.id, name: nameOf.get(match.id)!, line: picked.lines[match.id]! })),
    slots: picked.slots.map(({ axis, ids }) => ({ axis, names: ids.map((id) => nameOf.get(id)!) })),
    capped: matches.length >= FRIEND_BOARD_LIMIT,
    elsewhere: kept.length === 0 ? testedAt : null,
  };
}

/** 읽지 못하면 null 이다. 목록이 없어도 보내기와 폼은 쓸 수 있어 화면을 죽이지 않는다. */
export async function loadFriendBoard(me: StoredReading, names: FriendBoardNames): Promise<FriendBoard | null> {
  try {
    const [matches, cookie] = await Promise.all([listMatchesOf(me.id, FRIEND_BOARD_LIMIT), readRequestCookieHeader()]);
    return buildFriendBoard(me, matches, new Set(await ownedIdsFromCookieHeader(cookie)), names);
  } catch (error) {
    console.error("[friend-board] 모인 궁합을 읽지 못했다.", error);
    return null;
  }
}
