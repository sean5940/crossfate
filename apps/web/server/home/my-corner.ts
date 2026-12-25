/**
 * 결과를 만든 브라우저가 첫 화면에서 자기 것으로 돌아가는 길을 고른다.
 * 함께 쓰는 컴퓨터에서 남의 이름이 보이지 않게 닉네임과 생년월일은 내보내지 않는다.
 */
import "server-only";

import { hasFriendBoardCopy } from "@/i18n/friend-board";
import { mayHoldOwnership, ownedIdsFromCookieHeader } from "@/lib/ownership";
import { getReading, listMatchesOf } from "@/lib/store";
import { FRIEND_BOARD_LIMIT, friendsOf } from "@/server/invite/same-person";

export type MyCorner = { kind: "friends"; id: string; count: number } | { kind: "result"; id: string };

/** 뒤에서 이만큼만 읽는다. 브라우저는 먼저 만든 쿠키부터 보내므로 뒤쪽이 최근 결과다. */
const RECENT_RESULTS = 6;

/** 이 안에 못 읽으면 줄 없이 첫 화면을 낸다. */
const WAIT_MS = 700;

/** 처음 온 사람에게는 저장소도 서명도 부르지 않는다. 늦거나 실패하면 null 이고 던지지 않는다. */
export async function loadMyCorner(locale: string, readCookieHeader: () => Promise<string | null>): Promise<MyCorner | null> {
  if (!hasFriendBoardCopy(locale)) return null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const cookieHeader = await readCookieHeader();
    if (!mayHoldOwnership(cookieHeader)) return null;
    const late = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${WAIT_MS}ms 안에 읽지 못했다.`)), WAIT_MS);
    });
    return await Promise.race([pickCorner(cookieHeader), late]);
  } catch (error) {
    console.error("[home] 내 결과로 돌아가는 줄을 뺐다.", error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function pickCorner(cookieHeader: string | null): Promise<MyCorner | null> {
  const ids = await ownedIdsFromCookieHeader(cookieHeader);
  const owned = new Set(ids);
  const loaded = await Promise.all(
    [...owned].slice(-RECENT_RESULTS).map(async (id) => {
      const [me, matches] = await Promise.all([getReading(id), listMatchesOf(id, FRIEND_BOARD_LIMIT)]);
      return me === null ? null : { me, friends: friendsOf(me, matches, owned) };
    }),
  );
  const results = loaded.filter((result) => result !== null);

  // `friendsOf` 는 최근 것부터 내므로 첫 사람이 마지막으로 궁합을 본 때다.
  const gathered = latest(results, ({ friends }) => friends[0]?.match.createdAt);
  if (gathered) return { kind: "friends", id: gathered.me.id, count: gathered.friends.length };
  const newest = latest(results, ({ me }) => me.createdAt);
  return newest ? { kind: "result", id: newest.me.id } : null;
}

/** 시각이 가장 늦은 것이다. 시각이 없는 것은 뺀다. 같은 시각이면 뒤에 만든 쪽이다. */
function latest<T>(items: readonly T[], timeOf: (item: T) => string | undefined): T | undefined {
  let best: { item: T; time: string } | undefined;
  for (const item of items) {
    const time = timeOf(item);
    if (time !== undefined && (best === undefined || time >= best.time)) best = { item, time };
  }
  return best?.item;
}
