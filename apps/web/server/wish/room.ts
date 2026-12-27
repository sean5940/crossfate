/**
 * 걸린 1,000원 소원지를 읽고 같이 빌고 신고하고 내리는 요청의 처리다.
 * 판매 스위치를 보지 않는다. 이미 건 소원지는 판매를 꺼도 약속한 날까지 걸려 있어야 한다.
 * 누가 빌었고 누가 신고했는지는 저장하지 않는다.
 */
import { ownsWish } from "@/lib/ownership";
import { WISH_LINE_END } from "@/lib/wish/product";
import { praysTooOften, tooMany } from "@/server/bell/guard";
import { json, refusal } from "@/server/bell/request";

import { getPaidWishStore } from "./get-wish-store";
import { busy, failed, isWishId, isWishKey, notFound, readBody } from "./http";
import { sheetOf, type WishSheet } from "./view";
import type { PaidWishStore, WishOnLine, WishTarget } from "./wish-store";

/** 한 번에 보내는 종이의 끝이다. */
const LINE_LIMIT = 200;

export interface WishLineAnswer {
  wishes: WishOnLine[];
}
export interface WishPrayAnswer {
  prayed: number;
}
/** `hidden` 이 거짓이면 이미 확인을 마친 글이라 가리지 않았다. */
export interface WishReportAnswer {
  hidden: boolean;
}

interface RoomDeps {
  store?: PaidWishStore;
  now?: Date;
}

export async function handleReadLine({ store, now = new Date() }: RoomDeps = {}): Promise<Response> {
  if (now >= WISH_LINE_END) return json(200, { wishes: [] } satisfies WishLineAnswer);
  try {
    return json(200, { wishes: await (store ?? getPaidWishStore()).line(LINE_LIMIT) } satisfies WishLineAnswer);
  } catch (error) {
    return failed("줄 읽기", error);
  }
}

export async function handleReadWish(request: Request, key: string, { store, now = new Date() }: RoomDeps = {}): Promise<Response> {
  if (!isWishKey(key)) return notFound();
  try {
    const wish = await (store ?? getPaidWishStore()).findByKey(key);
    if (wish === null) return notFound();
    const mine = await ownsWish(wish.id, request.headers.get("cookie"));
    return json(200, sheetOf(wish, mine, now) satisfies WishSheet);
  } catch (error) {
    return failed("소원지 읽기", error);
  }
}

/** 쓴 사람이 내린다. 이미 내려간 소원지면 지금 상태를 준다. */
export async function handleTakeDown(request: Request, key: string, { store, now = new Date() }: RoomDeps = {}): Promise<Response> {
  const refused = refusal(request);
  if (refused) return refused;
  if (!isWishKey(key)) return notFound();
  try {
    const wishes = store ?? getPaidWishStore();
    const wish = await wishes.findByKey(key);
    if (wish === null) return notFound();
    if (!(await ownsWish(wish.id, request.headers.get("cookie")))) return json(403, { code: "not_owner" });
    await wishes.takeDown(wish.id);
    const after = await wishes.findById(wish.id);
    return after === null ? notFound() : json(200, sheetOf(after, true, now) satisfies WishSheet);
  } catch (error) {
    return failed("소원지 내리기", error);
  }
}

/** 본문에 줄의 번호나 링크의 열쇠 가운데 하나만 받는다. */
function targetOf({ id, key }: Record<string, unknown>): WishTarget | null {
  if (key === undefined) return isWishId(id) ? { id } : null;
  return id === undefined && isWishKey(key) ? { key } : null;
}

async function onTarget(
  request: Request,
  { action, where, now = new Date() }: { action: "pray" | "report"; where: string; now?: Date },
  act: (target: WishTarget, now: Date) => Promise<object | null>,
): Promise<Response> {
  const refused = refusal(request);
  if (refused) return refused;
  if (await tooMany(request, action)) return busy();
  const target = targetOf(await readBody(request));
  if (target === null) return json(400, { code: "invalid_input" });
  if (action === "pray" && (await praysTooOften(request, "id" in target ? target.id : target.key))) return busy();
  if (now >= WISH_LINE_END) return notFound();
  try {
    const done = await act(target, now);
    return done === null ? notFound() : json(200, done);
  } catch (error) {
    return failed(where, error);
  }
}

export function handlePray(request: Request, { store, now }: RoomDeps = {}): Promise<Response> {
  return onTarget(request, { action: "pray", where: "같이 빌기", now }, async (target): Promise<WishPrayAnswer | null> => {
    const prayed = await (store ?? getPaidWishStore()).pray(target);
    return prayed === null ? null : { prayed };
  });
}

export function handleReport(request: Request, { store, now }: RoomDeps = {}): Promise<Response> {
  return onTarget(request, { action: "report", where: "신고", now }, (target, at): Promise<WishReportAnswer | null> =>
    (store ?? getPaidWishStore()).report(target, at),
  );
}
