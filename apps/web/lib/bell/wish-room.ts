/** 소원줄을 서버와 주고받는 자리다. 브라우저에서 쓴다. 실패는 던지지 않고 값으로 알린다. */
import { isOwnWish } from "./own-wish";
import { BELL_WAIT_MS } from "./room";
import { SECRET_WISH, WISH_COUNT, WISH_LAST_DAY, WISH_SEASON, isWish } from "./wish";

const WISHES_API = "/api/bell/wishes";

export interface WishBoard {
  total: number;
  /** 최근에 걸린 차례. 글자 하나가 소원 번호 하나다. */
  recent: string;
  /** 소원 번호마다의 장수(1번이 맨 앞) */
  counts: readonly number[];
  /** 12월 31일 하루에 걸린 장수. 새해가 되기 전에는 null 이다. */
  eve: number | null;
}

/** `busy` 는 한 시간 상한이 찬 것이고 `off` 는 지금 줄을 쓸 수 없는 것이다. */
export type WishAnswer = WishBoard | "busy" | "off";

async function ask(init?: RequestInit): Promise<WishAnswer> {
  try {
    const response = await fetch(WISHES_API, { ...init, signal: AbortSignal.timeout(BELL_WAIT_MS) });
    if (response.status === 429) return "busy";
    if (!response.ok) return "off";
    const board = (await response.json()) as WishBoard;
    return typeof board.total === "number" && typeof board.recent === "string" && board.counts.length === WISH_COUNT ? board : "off";
  } catch {
    return "off";
  }
}

export function readWishes(): Promise<WishAnswer> {
  return ask();
}

/** 한 장 건다. 직접 쓴 소원도 번호만 보낸다. 돌아온 `total` 이 방금 건 장의 차례다. */
export function hangWish(wish: number): Promise<WishAnswer> {
  return ask({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ wish }) });
}

/** 내가 마지막으로 건 소원지다. 이 브라우저에만 남는다. */
export interface MyWish {
  wish: number;
  ordinal: number;
  /** 건 날(이 기기의 날짜) */
  day: string;
  /** 직접 쓴 글. 이 브라우저에만 남고 서버에는 보내지 않는다. */
  own?: string;
}

const MINE_KEY = `bell:wish:${WISH_SEASON}`;

export function localDay(now: Date): string {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** 소원지를 걸 수 있는 마지막 날이다. `localDay` 와 글자로 견준다. */
export const LAST_WISH_DAY = localDay(new Date(WISH_LAST_DAY.year, WISH_LAST_DAY.month - 1, WISH_LAST_DAY.day));

export function readMyWish(): MyWish | null {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(MINE_KEY) ?? "null") as Partial<MyWish> | null;
    if (saved === null || !isWish(saved.wish) || !Number.isInteger(saved.ordinal) || Number(saved.ordinal) < 1 || typeof saved.day !== "string") return null;
    const own = saved.wish === SECRET_WISH && isOwnWish(saved.own) ? saved.own : undefined;
    return { wish: saved.wish, ordinal: Number(saved.ordinal), day: saved.day, own };
  } catch {
    return null;
  }
}

export function writeMyWish(mine: MyWish): void {
  try {
    globalThis.localStorage?.setItem(MINE_KEY, JSON.stringify(mine));
  } catch {
    // 남기지 못하면 이번 방문 동안만 기억한다.
  }
}
