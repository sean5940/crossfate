/**
 * 1,000원 소원지의 결제를 시작하고 PC 에서 낸 결제를 확인한다.
 *
 * 글은 결제창을 열 때 저장된다. 이름·휴대폰·이메일은 브라우저가 결제창에만 넣으므로 섞여 와도 읽지 않는다.
 */
import { ownsWish, wishSetCookieValue } from "@/lib/ownership";
import type { PaymentConfig } from "@/lib/payment/config";
import { readPaymentConfig } from "@/lib/payment/env";
import { WISH_ORDER_NAME, WISH_PRICE, WISH_PRODUCT, isWishWhom, needsEarlyTerms } from "@/lib/wish/product";
import { tooMany } from "@/server/bell/guard";
import { json, refusal } from "@/server/bell/request";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

import { getPaidWishStore } from "./get-wish-store";
import { busy, failed, isWishKey, newWishId, newWishKey, notFound, readBody } from "./http";
import { confirmWish, wishCustomData, type PortoneConfig, type WishSettle } from "./settle";
import { isOwnOpenOn, wishSale } from "./switch";
import { checkWishText, isReadyLine, type WishTextRefusal } from "./text-rules";
import type { PaidWishStore, WishDraft, WishRecord } from "./wish-store";

/** 한 시간에 새로 쓰는 안 걸린 소원지의 끝이다. 사이트 전체로 센다. */
const DRAFTS_PER_HOUR = 200;
/** 읽기를 기다리는 글이 이만큼이면 고쳐 쓴 글을 펴서 거는 일을 잠시 받지 않는다. */
const WAITING_LIMIT = 30;
const MS_PER_HOUR = 3_600_000;

export type WishStartRefusal =
  | WishTextRefusal
  | "not_agreed"
  | "invalid_input"
  /** 고쳐 쓴 글은 지금 펴서 걸 수 없다. */
  | "own_open_closed"
  | "no_payment"
  | "busy";

/** 이미 냈거나 걸렸거나 내려간 소원지다. */
export type WishStartState = "hung" | "down" | "checking";
export type WishStartAnswer = { key: string; checkout: PortOneCheckoutParams } | { key: string; state: WishStartState };
export interface WishConfirmAnswer {
  state: "hung" | "not_paid" | "checking";
}

export interface WishApiDeps {
  store?: PaidWishStore;
  now?: Date;
  config?: PaymentConfig;
  fetchImpl?: typeof fetch;
}

const refuse = (status: number, code: WishStartRefusal) => json(status, { code });

function checkoutOf({ id, paymentId }: Pick<WishRecord, "id" | "paymentId">, { storeId, channelKey }: PortoneConfig): PortOneCheckoutParams {
  return {
    storeId,
    channelKey,
    paymentId,
    orderName: WISH_ORDER_NAME,
    totalAmount: WISH_PRICE,
    currency: "KRW",
    redirectUrl: `/api/payment/return/ko/${WISH_PRODUCT}/${id}`,
    payMethod: "CARD",
    customData: wishCustomData(id),
  };
}

function stateOf({ hungAt, downBy }: WishRecord): WishStartState {
  if (downBy !== null) return "down";
  return hungAt === null ? "checking" : "hung";
}

export async function handleStartWish(
  request: Request,
  { store, now = new Date(), config = readPaymentConfig(), fetchImpl }: WishApiDeps = {},
): Promise<Response> {
  if (wishSale("ko", now, config) !== "open") return notFound();
  const refused = refusal(request);
  if (refused) return refused;
  if (await tooMany(request, "wish_order")) return busy();

  const { agreed, early, whom, open, text, key } = await readBody(request);
  // 새 판이 모두에게 적용되기 전에는 그 판을 먼저 적용하는 데 동의한 사람에게만 판다.
  if (agreed !== true || (needsEarlyTerms(now) && early !== true)) return refuse(400, "not_agreed");
  if (!isWishWhom(whom) || typeof open !== "boolean" || typeof text !== "string") return refuse(400, "invalid_input");
  const checked = checkWishText(text, open);
  if (!checked.ok) return refuse(400, checked.code);
  const draft: WishDraft = { whom, body: checked.body, openWanted: open };

  try {
    const wishes = store ?? getPaidWishStore();
    const mustRead = open && !isReadyLine(draft.body);
    if (mustRead && (!isOwnOpenOn() || (await wishes.countWaiting()) >= WAITING_LIMIT)) return refuse(409, "own_open_closed");
    if (config.mode !== "portone") return refuse(503, "no_payment");

    const answer = async (wish: Pick<WishRecord, "id" | "key" | "paymentId">) => {
      const response = json(200, { key: wish.key, checkout: checkoutOf(wish, config) } satisfies WishStartAnswer);
      const cookie = await wishSetCookieValue(wish.id, now);
      if (cookie !== null) response.headers.set("Set-Cookie", cookie);
      return response;
    };

    if (isWishKey(key)) {
      let wish = await wishes.findByKey(key);
      // 앞선 결제창에서 이미 냈을 수 있다. 쓴 사람의 브라우저이고 포트원이 내지 않았다고 답한 때만 글을 바꾼다.
      // 걸린 뒤의 열쇠는 링크를 받은 사람도 안다. 그래서 쿠키가 없으면 지금 상태만 준다.
      if (wish !== null && stateOf(wish) === "checking" && (await ownsWish(wish.id, request.headers.get("cookie")))) {
        const { kind } = await confirmWish(wish, { store: wishes, config, now, fetchImpl });
        const changed = kind === "not_paid" && (await wishes.rewrite(key, draft, now));
        wish = await wishes.findByKey(key);
        if (wish !== null && changed) return await answer(wish);
      }
      if (wish !== null) return json(200, { key, state: stateOf(wish) } satisfies WishStartAnswer);
    }

    const wish = { id: newWishId(), key: newWishKey(), paymentId: crypto.randomUUID() };
    const since = new Date(now.getTime() - MS_PER_HOUR);
    if (await wishes.start({ ...wish, ...draft, now, since, limit: DRAFTS_PER_HOUR })) return await answer(wish);
    console.warn("[wish] 한 시간에 새로 쓸 수 있는 소원지의 수를 다 썼습니다");
    return busy();
  } catch (error) {
    return failed("결제 시작", error);
  }
}

const CONFIRMED: Record<WishSettle["kind"], WishConfirmAnswer["state"]> = {
  hung: "hung",
  not_paid: "not_paid",
  unknown: "checking",
  paid_not_hung: "checking",
  refused: "checking",
};

/** PC 결제창이 닫힌 뒤와 확인이 늦을 때 화면이 부른다. 판매를 껐어도 돈다. */
export async function handleConfirmWish(
  request: Request,
  key: string,
  { store, now = new Date(), config = readPaymentConfig(), fetchImpl }: WishApiDeps = {},
): Promise<Response> {
  const refused = refusal(request);
  if (refused) return refused;
  if (!isWishKey(key)) return notFound();
  if (await tooMany(request, "wish_confirm")) return busy();
  try {
    const wishes = store ?? getPaidWishStore();
    const wish = await wishes.findByKey(key);
    if (wish === null) return notFound();
    if (config.mode !== "portone") return json(200, { state: wish.hungAt === null ? "checking" : "hung" } satisfies WishConfirmAnswer);
    const settled = await confirmWish({ paymentId: wish.paymentId }, { store: wishes, config, now, fetchImpl });
    if (settled.kind === "refused") console.error(`[wish] 결제 확인 거절 ${wish.paymentId}: ${settled.code}`);
    if (settled.kind === "paid_not_hung") console.error(`[wish] 돈은 받았는데 걸지 못함 ${wish.paymentId}`);
    return json(200, { state: CONFIRMED[settled.kind] } satisfies WishConfirmAnswer);
  } catch (error) {
    return failed("결제 확인", error);
  }
}
