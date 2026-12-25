/**
 * 소원줄의 요청 처리다. 소원 번호 하나만 받는다. 이름·글·쿠키를 받지 않고 접속 주소를 남기지 않는다.
 * 하루 한 장은 브라우저가 센다. 여기서는 한 사람이 쏟아 내는 것(`guard.ts`)과 사이트 전체의 한 시간 상한만 막는다.
 */
import { WISH_SEASON, isWish } from "@/lib/bell/wish";

import { tooMany } from "./guard";
import { isWishLineOn, isWishSeason } from "./switches";
import { getWishStore, type WishStore, type WishTally } from "./wish-store";

/** 한 시간에 걸 수 있는 소원지의 수다. 접속 주소마다 막는 것이 뚫렸을 때 DB 를 지키는 안전띠라 사이트 전체로 센다. */
export const WISHES_PER_HOUR = 20_000;
const KST_MS = 9 * 3_600_000;
/** 제야 하루에 걸린 장수는 해가 바뀐 뒤에 보인다. 한국 시각이다. */
const EVE = "2026-12-31";
const EVE_OVER = Date.UTC(2026, 11, 31, 15);

/** 한국 시각의 시간대다(`2026-12-31T23`). 분과 초는 남기지 않는다. */
export function wishHour(now: Date): string {
  return new Date(now.getTime() + KST_MS).toISOString().slice(0, 13);
}

function json(status: number, body: object): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

/** 스위치를 켜지 않은 곳에서는 없는 주소다. DB 에 닿기 전에 답한다. */
const off = () => json(404, { code: "not_found" });
/** 철이 끝났다. */
const closed = () => json(503, { code: "closed" });
const tooManyWishes = () => json(429, { code: "too_many_wishes" });

function failed(error: unknown): Response {
  // 표(`schema/bell_wishes.sql`)가 아직 없는 DB 다. 화면은 줄을 감추고 고르기·그림·보내기만 남긴다.
  if (error instanceof Error && /no such table/i.test(error.message)) {
    console.warn("[bell] 소원줄 표가 없습니다. schema/bell_wishes.sql 을 이관으로 적용해야 걸 수 있습니다");
    return json(503, { code: "no_table" });
  }
  console.error("[bell] 소원줄 저장소가 실패했습니다", error);
  return json(500, { code: "store_failed" });
}

/** 제야의 장수는 곁들이는 값이다. 읽지 못해도 이미 걸린 장을 실패로 답하지 않는다. */
async function board(tally: WishTally, store: WishStore, now: Date): Promise<Response> {
  let eve: number | null = null;
  if (now.getTime() >= EVE_OVER) {
    try {
      eve = await store.countOn(WISH_SEASON, EVE);
    } catch (error) {
      console.error("[bell] 제야에 걸린 장수를 읽지 못했습니다", error);
    }
  }
  return json(200, { ...tally, eve });
}

export async function handleReadWishes(store: WishStore = getWishStore(), now: Date = new Date()): Promise<Response> {
  if (!isWishLineOn()) return off();
  if (!isWishSeason(now)) return closed();
  try {
    return await board(await store.read(WISH_SEASON), store, now);
  } catch (error) {
    return failed(error);
  }
}

/** 다른 사이트의 화면이 방문자 대신 걸지 못하게 우리 화면에서 온 JSON 요청만 받는다. */
function refusal(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return json(403, { code: "forbidden" });
  const type = (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
  return type === "application/json" ? null : json(415, { code: "unsupported_media_type" });
}

export async function handleHangWish(request: Request, store: WishStore = getWishStore(), now: Date = new Date()): Promise<Response> {
  if (!isWishLineOn()) return off();
  const refused = refusal(request);
  if (refused !== null) return refused;
  if (!isWishSeason(now)) return closed();
  const body: unknown = await request.json().catch(() => null);
  const wish = typeof body === "object" && body !== null ? (body as Record<string, unknown>).wish : undefined;
  if (!isWish(wish)) return json(400, { code: "invalid_input" });
  if (await tooMany(request, "wish")) return tooManyWishes();
  try {
    const tally = await store.hang({ season: WISH_SEASON, wish, hour: wishHour(now), limit: WISHES_PER_HOUR });
    if (tally === null) {
      console.warn("[bell] 한 시간에 걸 수 있는 소원지를 다 걸었습니다");
      return tooManyWishes();
    }
    return await board(tally, store, now);
  } catch (error) {
    return failed(error);
  }
}
