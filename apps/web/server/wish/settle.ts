/**
 * 1,000원 소원지의 결제를 확인하고 거는 한 자리다. PC 확인, 모바일 복귀, 웹훅, 새벽 청소가 모두 여기로 온다.
 * 몇 번을 어떤 차례로 불러도 구매는 한 행이고 건 때는 하나다.
 *
 * `verifyPayment` 는 해외 판매가도 받고 리포트 상품만 알아서 쓰지 않는다.
 * worker.ts 의 예약 작업도 이 파일을 쓰므로 `@/` 별칭 없이 상대 경로로 가져온다.
 */
import type { PaymentConfig } from "../../lib/payment/config";
import { fetchPayment } from "../../lib/payment/portoneClient";
import type { PortonePayment } from "../../lib/payment/verify";
import { WISH_HANG_UNTIL, WISH_PAID_UNTIL, WISH_PRICE, WISH_PRODUCT } from "../../lib/wish/product";
import { isReadyLine } from "./text-rules";
import type { PaidWishStore, WishRecord, WishSettlement } from "./wish-store";

/** 결제됐는데 우리 것으로 받지 않은 까닭이다. `cancelled` 는 포트원이 취소됐다고 답한 것이다. */
export type WishRefusal = "payment_id" | "custom_data" | "target" | "channel" | "currency" | "amount" | "cancelled";

export type WishSettle =
  | { kind: "hung"; key: string }
  /** 포트원이 결제가 없다고 답했다. */
  | { kind: "not_paid" }
  /** 모른다. 다시 물어야 한다. */
  | { kind: "unknown" }
  /** 돈은 받았는데 걸 수 없다. */
  | { kind: "paid_not_hung" }
  | { kind: "refused"; code: WishRefusal };

export type PortoneConfig = Extract<PaymentConfig, { mode: "portone" }>;

export interface WishSettleDeps {
  store: PaidWishStore;
  config: Pick<PortoneConfig, "apiSecret" | "channelType" | "channelKey">;
  now: Date;
  fetchImpl?: typeof fetch;
}

/** 결제창에 싣는 값이다. 글과 열쇠는 싣지 않는다. */
export function wishCustomData(id: string): string {
  return JSON.stringify({ p: WISH_PRODUCT, t: id });
}

/** 결제에 실린 소원지 번호다. 소원지 결제가 아니면 null 이다. */
export function wishIdOf({ customData }: PortonePayment): string | null {
  if (!customData) return null;
  try {
    const { p, t } = JSON.parse(customData) as { p?: unknown; t?: unknown };
    return p === WISH_PRODUCT && typeof t === "string" && t !== "" ? t : null;
  } catch {
    return null;
  }
}

function refusalOf(payment: PortonePayment, { channelType, channelKey }: WishSettleDeps["config"]): WishRefusal | null {
  if (payment.channel?.type !== channelType || payment.channel.key !== channelKey) return "channel";
  if (payment.currency !== "KRW") return "currency";
  const { total, paid, cancelled } = payment.amount ?? {};
  return total === WISH_PRICE && paid === WISH_PRICE && cancelled === 0 ? null : "amount";
}

/** 지어 둔 문장은 읽지 않고 바로 편다. 고쳐 쓴 글은 펴서 걸 때만 운영자가 읽는다. */
function hangOf({ body, openWanted }: { body: string; openWanted: boolean }, now: Date): WishSettlement["hang"] {
  const ready = isReadyLine(body);
  return { body, openWanted, review: openWanted ? (ready ? "ok" : "wait") : null, checkedAt: ready ? now.toISOString() : null, now };
}

/**
 * 돈이 나가지 않은 까닭을 남긴다. 결제창에서 무엇이 막혔는지 알 길이 여기뿐이다.
 * 카드 회사마다 따로 막힐 수 있어 회사 이름까지 적는다. 글과 열쇠와 카드 번호는 적지 않는다.
 */
function noteUnpaid(paymentId: string, status: string, { failure = {}, method = {} }: Pick<PortonePayment, "failure" | "method"> = {}): void {
  const company = method.provider ?? method.card?.issuer ?? method.card?.publisher;
  console.warn([`[wish] 결제 안 됨 ${paymentId}: ${status}`, method.type, company, failure.pgCode, failure.pgMessage ?? failure.reason].filter(Boolean).join(" "));
}

export async function settleWishPayment(payment: PortonePayment, { store, config, now }: WishSettleDeps): Promise<WishSettle> {
  const paymentId = payment.id;
  if (!paymentId) return { kind: "refused", code: "payment_id" };
  if (payment.status === "READY" || payment.status === "FAILED") {
    noteUnpaid(paymentId, payment.status, payment);
    return { kind: "not_paid" };
  }

  const cancelled = payment.status === "CANCELLED" || payment.status === "PARTIAL_CANCELLED";
  if (payment.status !== "PAID" && !cancelled) return { kind: "unknown" };

  const id = wishIdOf(payment);
  if (id === null) return { kind: "refused", code: "custom_data" };
  if (cancelled) {
    // 구매 행이 아직 없어도 소원지는 내린다. 뒤늦게 온 확정이 걸지 못하게 하려는 것이다.
    await store.refund(paymentId, now);
    return { kind: "refused", code: "cancelled" };
  }
  const refusal = refusalOf(payment, config);
  if (refusal !== null) return { kind: "refused", code: refusal };

  let wish = await store.findByPayment(paymentId);
  // 줄이 지워진 뒤에 낸 돈은 구매만 남긴다. 번호의 줄이 다른 결제의 것이면 우리가 낸 결제창이 아니다.
  if (wish === null ? (await store.findById(id)) !== null : wish.id !== id) return { kind: "refused", code: "target" };

  const paid = new Date(payment.paidAt ?? now);
  const paidAt = Number.isNaN(paid.getTime()) ? now : paid;
  const inTime = paidAt < WISH_PAID_UNTIL && now < WISH_HANG_UNTIL;
  const purchase = { id, paymentId, transactionId: payment.transactionId ?? null, paidAt: paidAt.toISOString() };

  // 읽은 뒤 거는 사이에 글이나 펴기가 바뀌면 걸리지 않는다. 구매 행이 생긴 뒤에는 바뀌지 않으므로 두 번이면 된다.
  for (let turn = 0; turn < 2; turn += 1) {
    const body: string | null = wish?.body ?? null;
    const hang: WishSettlement["hang"] = wish !== null && body !== null && wish.downBy === null && inTime ? hangOf({ body, openWanted: wish.openWanted }, now) : null;
    await store.settle({ ...purchase, hang });
    const after: WishRecord | null = await store.findByPayment(paymentId);
    if (after !== null && after.hungAt !== null) return { kind: "hung", key: after.key };
    if (hang === null || after === null || (after.body === hang.body && after.openWanted === hang.openWanted)) break;
    wish = after;
  }
  return { kind: "paid_not_hung" };
}

/** 결제 번호만 들고 온 자리에서 포트원에 물어 확정한다. 이미 걸렸으면 묻지 않는다. */
export async function confirmWish({ paymentId }: { paymentId: string }, deps: WishSettleDeps): Promise<WishSettle> {
  const wish = await deps.store.findByPayment(paymentId);
  if (wish !== null && wish.hungAt !== null) return { kind: "hung", key: wish.key };

  const fetched = await fetchPayment(paymentId, deps.config.apiSecret, deps.fetchImpl);
  if (!fetched.ok) {
    if (fetched.missing) noteUnpaid(paymentId, "포트원에 없는 결제");
    return { kind: fetched.missing ? "not_paid" : "unknown" };
  }
  if (fetched.payment.id !== paymentId) return { kind: "refused", code: "payment_id" };
  return settleWishPayment(fetched.payment, deps);
}
