/**
 * 소원줄의 요청 처리다. 소원 번호 하나만 받는다. 이름·글·쿠키·IP 를 받지도 남기지도 않는다.
 * 하루 한 장은 브라우저가 세므로 여기서는 사이트 전체의 한 시간 상한만 지킨다.
 */
import { WISH_SEASON, isWish } from "@/lib/bell/wish";

import { isWishLineOpen } from "./wish-switch";
import { getWishStore, type WishStore, type WishTally } from "./wish-store";

/** 한 시간에 걸 수 있는 소원지의 수다. 누가 거는지 가리지 않고 사이트 전체로 센다. */
export const WISHES_PER_HOUR = 2_000;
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

const closed = () => json(503, { code: "closed" });

function failed(error: unknown): Response {
  // 이관 0016 을 아직 적용하지 않은 DB 다. 화면은 줄을 감추고 고르기·그림·보내기만 남긴다.
  if (error instanceof Error && /no such table/i.test(error.message)) return closed();
  console.error("[bell] 소원줄 저장소가 실패했습니다", error);
  return json(500, { code: "store_failed" });
}

async function board(tally: WishTally, store: WishStore, now: Date): Promise<Response> {
  const eve = now.getTime() >= EVE_OVER ? await store.countOn(WISH_SEASON, EVE) : null;
  return json(200, { ...tally, eve });
}

export async function handleReadWishes(store: WishStore = getWishStore(), now: Date = new Date()): Promise<Response> {
  if (!isWishLineOpen(now)) return closed();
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
  const refused = refusal(request);
  if (refused !== null) return refused;
  if (!isWishLineOpen(now)) return closed();
  const body: unknown = await request.json().catch(() => null);
  const wish = typeof body === "object" && body !== null ? (body as Record<string, unknown>).wish : undefined;
  if (!isWish(wish)) return json(400, { code: "invalid_input" });
  try {
    const tally = await store.hang({ season: WISH_SEASON, wish, hour: wishHour(now), limit: WISHES_PER_HOUR });
    if (tally === null) {
      console.warn("[bell] 한 시간에 걸 수 있는 소원지를 다 걸었습니다");
      return json(429, { code: "too_many_wishes" });
    }
    return await board(tally, store, now);
  } catch (error) {
    return failed(error);
  }
}
