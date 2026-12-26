/**
 * 1,000원 소원지의 저장소 모양이다. D1 과 메모리 두 구현이 같은 뜻을 지킨다. 파일 구현은 두지 않는다.
 * worker.ts 의 새벽 청소도 이 파일의 타입을 쓰므로 여기서는 타입만 내고 저장소 고르기는 `get-wish-store.ts` 가 한다.
 */

export interface WishPurchase {
  paidAt: string;
  settled: boolean;
  refundedAt: string | null;
}

/** 한 장의 모든 칸이다. 글과 열쇠와 결제 번호가 들어 있으므로 그대로 응답에 싣지 않는다. 응답은 `view.ts` 가 만든다. */
export interface WishRecord {
  id: string;
  key: string;
  paymentId: string;
  whom: number;
  body: string | null;
  openWanted: boolean;
  review: "wait" | "ok" | "no" | null;
  reviewReason: number | null;
  reportedAt: string | null;
  linkReportedAt: string | null;
  reportCheckedAt: string | null;
  downBy: "owner" | "refund" | "operator" | null;
  downReason: number | null;
  prayed: number;
  createdAt: string;
  hungAt: string | null;
  /** 이 소원지의 결제 번호로 적힌 구매다. 아직 결제가 확인되지 않았으면 null 이다. */
  purchase: WishPurchase | null;
}

/** 줄에 걸린 종이다. 열쇠 칸이 없고 접힌 종이에는 글 칸도 없다. */
export type WishOnLine =
  | { id: string; whom: number; prayed: number; folded: true }
  | { id: string; whom: number; prayed: number; folded: false; body: string };

/** 쓴 사람이 정하는 칸이다. */
export interface WishDraft {
  whom: number;
  body: string;
  openWanted: boolean;
}

/** 공개된 번호나 링크의 열쇠 가운데 하나로 가리킨다. */
export type WishTarget = { id: string } | { key: string };

export interface WishSettlement {
  /** `customData` 에 적힌 소원지 번호다. */
  id: string;
  paymentId: string;
  transactionId: string | null;
  paidAt: string;
  /** null 이면 구매 행만 넣는다. `body` 와 `openWanted` 는 판정할 때 읽은 값이다. 그 사이 하나라도 바뀌었으면 걸지 않는다. */
  hang: { body: string; openWanted: boolean; review: "ok" | "wait" | null; checkedAt: string | null; now: Date } | null;
}

export interface PaidWishStore {
  /** `since` 뒤에 만든 안 걸린 줄이 이미 `limit` 개면 넣지 않고 false 다. */
  start(input: WishDraft & { id: string; key: string; paymentId: string; now: Date; since: Date; limit: number }): Promise<boolean>;
  /** 아직 내지 않은 줄의 글만 바꾼다. 바뀐 줄이 없으면 false 다. */
  rewrite(key: string, draft: WishDraft, now: Date): Promise<boolean>;

  findByKey(key: string): Promise<WishRecord | null>;
  findById(id: string): Promise<WishRecord | null>;
  findByPayment(paymentId: string): Promise<WishRecord | null>;

  /** 구매 행을 넣고 건다. 한 묶음이다. 같은 결제가 또 와도 행과 건 때가 그대로다. */
  settle(input: WishSettlement): Promise<void>;
  /** 구매에 환불 시각을 적고 소원지를 내리며 글을 비운다. 한 묶음이다. */
  refund(paymentId: string, now: Date): Promise<void>;

  /** 읽기를 기다리는 장수다. */
  countWaiting(): Promise<number>;
  /** 살아 있는 종이를 같이 빈 횟수가 적은 것부터, 같으면 먼저 건 것부터 낸다. */
  line(limit: number): Promise<WishOnLine[]>;
  /** 살아 있는 종이에 한 번 더한다. 더한 뒤의 횟수다. 없거나 내려갔으면 null 이다. */
  pray(target: WishTarget): Promise<number | null>;
  /**
   * 신고 시각을 남긴다. 먼저 남은 시각은 바꾸지 않는다. 번호로는 줄에 펴진 적이 있는 글만 신고된다.
   * `hidden` 은 이 신고로 가려졌는지다. 확인을 마친 글은 가리지 않는다. 신고할 종이가 없으면 null 이다.
   */
  report(target: WishTarget, now: Date): Promise<{ hidden: boolean } | null>;
  /** 쓴 사람이 걸린 종이를 내린다. 글도 지운다. 내린 종이가 없으면 false 다. */
  takeDown(id: string): Promise<boolean>;

  /** 안 걸린 줄을 오래된 것부터 낸다. */
  drafts(limit: number): Promise<{ id: string; paymentId: string; createdAt: string }[]>;
  countDrafts(): Promise<number>;
  /** 안 걸린 줄 가운데 `before` 까지 만들었거나 내려간 것을 지운다. 그 사이 걸렸거나 다시 시작한 것은 그대로 둔다. 지운 장수다. */
  dropDrafts(ids: readonly string[], before: Date): Promise<number>;
  /** `dropDrafts` 와 같은 줄의 글만 비운다. */
  blankDrafts(ids: readonly string[], before: Date): Promise<number>;
  /** 환불된 구매의 소원지를 내리고 글을 비운다. 바꾼 장수다. */
  blankRefunded(): Promise<number>;
  /** 걸렸던 줄을 모두 지우고 안 걸린 줄은 글만 비운다. */
  eraseAll(): Promise<void>;
}
