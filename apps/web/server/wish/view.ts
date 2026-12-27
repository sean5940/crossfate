/** 소원지가 살아 있는지와 누구에게 펴지는지를 정하는 한 자리다. 두 저장소와 응답이 모두 이것을 쓴다. 새벽 청소도 끌어오므로 상대 경로만 쓴다. */
import { WISH_LINE_END } from "../../lib/wish/product";
import type { WishOnLine, WishRecord } from "./wish-store";

type Marks = Pick<WishRecord, "openWanted" | "review" | "reportedAt" | "linkReportedAt" | "reportCheckedAt">;

/** 걸려 있고 내려가지 않았고 돌려준 돈이 아니다. */
export function isAlive({ hungAt, downBy, purchase }: Pick<WishRecord, "hungAt" | "downBy" | "purchase">): boolean {
  return hungAt !== null && downBy === null && purchase !== null && purchase.settled && purchase.refundedAt === null;
}

/** 신고로 가렸다. 확인을 마친 글은 새 신고에도 가리지 않는다. */
export function isHidden({ reportCheckedAt, reportedAt, linkReportedAt }: Marks): boolean {
  return reportCheckedAt === null && (reportedAt !== null || linkReportedAt !== null);
}

/** 링크로 온 사람에게도 가렸다. */
export function isLinkHidden({ reportCheckedAt, linkReportedAt }: Marks): boolean {
  return reportCheckedAt === null && linkReportedAt !== null;
}

/** 줄에서 누구나 글을 읽는다. */
export function isOpened(marks: Marks): boolean {
  return marks.openWanted && marks.review === "ok" && !isHidden(marks);
}

export function onLine(wish: Marks & Pick<WishRecord, "id" | "whom" | "prayed" | "body">): WishOnLine {
  const { id, whom, prayed, body } = wish;
  return body !== null && isOpened(wish) ? { id, whom, prayed, folded: false, body } : { id, whom, prayed, folded: true };
}

/**
 * 쓴 사람의 상태다. `hidden` 은 신고로 가린 것, `waiting` 은 운영자가 읽기를 기다리는 것, `declined` 는 펴지 않기로 한 것이다.
 * `taken_down` 은 쓴 사람이, `removed` 는 운영자가 내린 것이다.
 */
export type WishOwnerState = "checking" | "folded" | "opened" | "waiting" | "declined" | "hidden" | "taken_down" | "removed" | "refunded";
/** 링크를 받은 사람의 상태다. `over` 는 소원줄을 걷은 뒤다. */
export type WishGuestState = "checking" | "readable" | "hidden" | "down" | "over";

interface WishSheetCommon {
  id: string;
  whom: number;
  /** 지금 읽어도 되는 글이다. 아니면 null 이다. */
  body: string | null;
  prayed: number;
  /** 줄에서도 글이 펴져 있는가. */
  opened: boolean;
  /** 소원줄을 걷은 뒤인가. */
  over: boolean;
}
export type WishSheet =
  | (WishSheetCommon & {
      mine: true;
      state: WishOwnerState;
      /** 펴지 않았거나 내린 까닭의 번호다. 운영자가 내린 뒤 환불했어도 남는다. */
      reason: number | null;
      /** 계약 내용에 쓴다. 결제가 확인되지 않았거나 환불했으면 null 이다. */
      receipt: { paymentId: string; paidAt: string; refundUntil: string } | null;
    })
  | (WishSheetCommon & { mine: false; state: WishGuestState });

function ownerState(wish: WishRecord): WishOwnerState {
  if (wish.downBy === "refund" || (wish.purchase?.refundedAt ?? null) !== null) return "refunded";
  if (wish.downBy !== null) return wish.downBy === "operator" ? "removed" : "taken_down";
  if (!isAlive(wish)) return "checking";
  if (isHidden(wish)) return "hidden";
  if (!wish.openWanted) return "folded";
  return wish.review === "ok" ? "opened" : wish.review === "no" ? "declined" : "waiting";
}

function guestState(wish: WishRecord, over: boolean): WishGuestState {
  if (wish.downBy !== null || (wish.purchase?.refundedAt ?? null) !== null) return "down";
  if (!isAlive(wish)) return "checking";
  if (over) return "over";
  return isLinkHidden(wish) ? "hidden" : "readable";
}

const KST_MS = 9 * 3_600_000;
const DAY_MS = 24 * 3_600_000;

/** 까닭을 묻지 않고 돌려주는 끝이다. 낸 날과 걸린 날 가운데 늦은 날의 다음 날부터 이레째 밤 11시 59분 59초(한국)다. */
export function refundUntil(paidAt: string, hungAt: string | null): string {
  const later = Math.max(Date.parse(paidAt), hungAt === null ? 0 : Date.parse(hungAt));
  return new Date((Math.floor((later + KST_MS) / DAY_MS) + 8) * DAY_MS - KST_MS - 1000).toISOString();
}

function reasonOf(state: WishOwnerState, { reviewReason, downBy, downReason }: WishRecord): number | null {
  if (state === "declined") return reviewReason;
  return state === "removed" || (state === "refunded" && downBy === "operator") ? downReason : null;
}

/** 소원지 한 장의 응답이다. 열쇠는 싣지 않는다. 결제 번호는 쓴 사람에게만 준다. */
export function sheetOf(wish: WishRecord, mine: boolean, now: Date): WishSheet {
  const over = now >= WISH_LINE_END;
  const common = { id: wish.id, whom: wish.whom, prayed: wish.prayed, opened: isAlive(wish) && !over && isOpened(wish), over };
  if (!mine) {
    const state = guestState(wish, over);
    return { ...common, mine, state, body: state === "readable" ? wish.body : null };
  }
  const state = ownerState(wish);
  const { purchase } = wish;
  return {
    ...common,
    mine,
    state,
    body: wish.body,
    reason: reasonOf(state, wish),
    receipt: purchase === null || purchase.refundedAt !== null ? null : { paymentId: wish.paymentId, paidAt: purchase.paidAt, refundUntil: refundUntil(purchase.paidAt, wish.hungAt) },
  };
}
