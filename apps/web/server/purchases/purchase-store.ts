/**
 * 구매 기록 포트다 (ADR-0001·0002·0003 6절의 `PurchaseStore` 와 그 타입).
 *
 * `getPurchaseStore()` 는 D1 바인딩이 있으면(운영) D1 구현을, 없으면(로컬 `next dev`) `.data` 폴더의 파일 구현을 낸다.
 * 어느 쪽을 쓸지는 `lib/db/index.ts` 의 `store()` 와 같은 `d1Binding()` 으로 고른다.
 *
 * `PurchaseRecord` 칸과 `purchases` 표 칸의 대응이다. 63977d6 의 `migrations/0001`·`0002`·`0004` 와
 * `lib/db/d1.ts` 의 `PurchaseRow` 를 읽어 정했다. 시각 칸은 저장된 ISO 문자열을 `Date` 로 읽은 값이다.
 *   id                  <- id
 *   product             <- product_id
 *   subjectId           <- target_id
 *   amount              <- coalesce(amount, 0)
 *   paymentKey          <- coalesce(payment_id, '')
 *   paymentConfirmedAt  <- settled = 1 이면 paid_at 아니면 null
 *   openedAt            <- opened_at (0005 이관이 더한다)
 *   refundedAt          <- refunded_at
 *   refundInquiryAt     <- refund_inquiry_at (0005 이관이 더한다)
 *   refundClaimedAt     <- refund_claimed_at (0005 이관이 더한다)
 * `amount`·`paymentKey` 는 무료 기간 기록(settled = 0)에서 표 값이 null 이다. ADR 타입이 null 을 받지 않아
 * 읽을 때 `0`·`''` 로 바꾼다. 그 행은 `paymentConfirmedAt` 이 null 이라 열기·환불 판정에서 거절로만 쓰인다.
 *
 * 파일 저장소(`.data/store.json`)는 키가 `${productId}:${targetId}` 이다. `productId`·`targetId`·`paymentId`·
 * `paidAt`+`settled` 로 같은 대응이다. 새 시각 칸 셋은 같은 객체에 ISO 문자열로 더한다.
 *
 * 저장 규칙이다(ADR-0001 2절).
 *   - D1 SQL 은 `?1`·`?2` 같은 `?NNN` 자리표시로 쓰고 `createD1PurchaseStore` 한 곳에만 둔다.
 *   - 새로 쓰는 시각은 기존 `paid_at` 처럼 `Date.prototype.toISOString()` 의 UTC `Z` 꼴이다.
 *   - SQL 안에서 시각을 견줄 때는 문자열끼리 견주지 않고 `julianday(...)` 로 읽어 견준다.
 */

import { d1Binding } from "@/lib/db";
import { DATA_DIR } from "@/lib/db/file";
import type { Currency, PayChannel } from "@/server/payment/channel";

import { createD1PurchaseStore } from "./d1-purchase-store";
import { createFilePurchaseStore } from "./file-purchase-store";

export type PremiumProduct = "luck-deep" | "match-deep";

/**
 * 0005 이관이 `purchases` 표에 더하는 칸 셋이다.
 * 0004 까지만 적용한 DB 와 0005 까지 적용한 DB 의 칸을 견주는 시험에서 이 목록으로 차이를 확인한다.
 */
export const OPEN_STEP_PURCHASE_COLUMNS = ["opened_at", "refund_claimed_at", "refund_inquiry_at"] as const;

export type PeriodProduct = "week-deep" | "year-deep" | "group-deep";

export type StoredProduct = PremiumProduct | PeriodProduct;

export const PERIOD_PRODUCTS: readonly PeriodProduct[] = ["week-deep", "year-deep", "group-deep"];

/**
 * 0006 이관이 `purchases` 에 더하는 칸 전부다. 다시 만든 표의 나머지 칸은 0005 까지의 칸 그대로다.
 * 대응: `periodKey` <- period_key, `viewerResultId` <- viewer_result_id (luck-deep·match-deep 은 둘 다 null).
 */
export const FORTUNE_CALENDAR_PURCHASE_COLUMNS = ["period_key", "viewer_result_id"] as const;

/** 0006 이관이 표 제약 `unique (product_id, target_id)` 대신 두는 유일 색인 이름이다. */
export const PURCHASES_PERIOD_UNIQUE_INDEX = "purchases_period_uq";

export interface PurchaseRecord {
  id: string;
  product: StoredProduct;
  subjectId: string;
  /** luck-deep·match-deep 행은 칸을 두지 않거나 null 이다. 기존 시험 도우미가 이 칸 없이 레코드를 만들어 옵션으로 둔다. */
  periodKey?: string | null;
  viewerResultId?: string | null;
  /** `currency` 통화의 최소 단위 정수다. USD 199 는 1.99달러이고 KRW 는 원이다. */
  amount: number;
  paymentKey: string;
  paymentConfirmedAt: Date | null;
  openedAt: Date | null;
  refundedAt: Date | null;
  refundInquiryAt: Date | null;
  refundClaimedAt: Date | null;
  currency: Currency;
  payChannel: PayChannel;
  settleFailure: SettleFailure | null;
  settleCheckedAt: Date | null;
}

export type SettleFailure = "amount_mismatch" | "currency_mismatch";

export interface NewPendingPurchase {
  product: PremiumProduct;
  subjectId: string;
  paymentKey: string;
  payChannel: PayChannel;
  currency: Currency;
  amount: number;
}

export type MarkSettledResult =
  | { result: "settled"; paidAt: Date }
  | { result: "not_settled"; reason: "not_found" | "payment_mismatch" | "already_settled" | "wrong_channel" };

export type MarkSettleFailedResult =
  | { result: "recorded" }
  | { result: "not_recorded"; reason: "not_found" | "payment_mismatch" | "already_settled" | "wrong_channel" };

/** 0007 이관(`0007_purchase_currency_channel.sql`)이 `purchases` 표에 더하는 칸 넷이다. */
export const GLOBAL_LAUNCH_PURCHASE_COLUMNS = ["currency", "pay_channel", "settle_failure", "settle_checked_at"] as const;

export type MarkOpenedResult =
  | { result: "opened" | "already_opened"; openedAt: Date }
  | { result: "not_openable"; reason: "not_confirmed" | "refunded" | "refund_in_progress" };

export type ClaimRefundResult = "claimed" | "opened" | "already_refunded" | "claim_in_progress";

export interface PurchaseTimes {
  product: PremiumProduct;
  paymentConfirmedAt: Date | null;
  openedAt: Date | null;
  refundedAt: Date | null;
  refundClaimedAt: Date | null;
}

/** reused 는 같은 기간 키의 결제 확인 전 행, already_bought 는 같은 기간 키의 결제 확인·환불 안 된 행이다. */
export type CreatePendingPeriodPurchaseResult =
  | { status: "created" | "reused"; purchase: PurchaseRecord }
  | { status: "already_bought"; purchase: PurchaseRecord };

/** viewerResultId 는 group-deep 일 때만 쓰고 그때는 필수다. */
export interface PeriodPurchaseQuery {
  product: PeriodProduct;
  subjectId: string;
  periodKey: string;
  viewerResultId?: string;
}

export interface PendingPeriodPurchase {
  product: PeriodProduct;
  subjectId: string;
  periodKey: string;
  viewerResultId: string | null;
  amount: number;
  startedAt: Date;
}

export interface PurchaseStore {
  findBySubject(product: PremiumProduct, subjectId: string): Promise<PurchaseRecord | null>;
  findById(purchaseId: string): Promise<PurchaseRecord | null>;
  /** 결제 키(`payment_id`)로 구매를 찾는다. 웹훅은 결제 번호만 들고 오기 때문에 쓴다. 결제 키는 표에서 유일하다. 빈 결제 키는 어느 구매와도 맞지 않아 null 이다. */
  findByPaymentKey(paymentKey: string): Promise<PurchaseRecord | null>;
  /** 조건부 갱신 한 번이다. 실패하면 throw 한다. */
  markOpened(purchaseId: string, now: Date): Promise<MarkOpenedResult>;
  /** 조건부 갱신 한 번이다. */
  claimRefund(purchaseId: string, claimedAt: Date): Promise<ClaimRefundResult>;
  /** `refunded_at`·`refund_inquiry_at` 을 쓰고 `refund_claimed_at` 은 남긴다. */
  completeRefund(purchaseId: string, refundedAt: Date, inquiryAt: Date): Promise<void>;
  /** `refund_claimed_at` 만 비운다. */
  releaseRefundClaim(purchaseId: string): Promise<void>;
  backfillOpenedAt(deployedAt: Date): Promise<{ updated: number }>;
  /** `luck-deep`·`match-deep` 만 돌려준다. 배포 시각으로 거르지 않는다. */
  listPurchaseTimes(): Promise<PurchaseTimes[]>;
  /** settled = 0, settle_failure null 행 하나. 실패하면 throw 한다. */
  createPending(input: NewPendingPurchase, now: Date): Promise<PurchaseRecord>;
  markSettled(purchaseId: string, paymentKey: string, paidAt: Date, channel: "eximbay"): Promise<MarkSettledResult>;
  markSettleFailed(
    purchaseId: string,
    paymentKey: string,
    failure: SettleFailure,
    checkedAt: Date,
  ): Promise<MarkSettleFailedResult>;
  createPendingPeriodPurchase(input: PendingPeriodPurchase): Promise<CreatePendingPeriodPurchaseResult>;
  settlePeriodPurchase(input: { purchaseId: string; paymentKey: string; paidAt: Date }): Promise<{ settled: boolean }>;
  findPeriodPurchase(query: PeriodPurchaseQuery): Promise<PurchaseRecord | null>;
  listPeriodPurchases(query: Omit<PeriodPurchaseQuery, "periodKey">): Promise<PurchaseRecord[]>;
  listGroupDeepPurchases(groupId: string): Promise<PurchaseRecord[]>;
  getDeepSnapshot(purchaseId: string): Promise<string | null>;
  putDeepSnapshot(purchaseId: string, content: string, at: Date): Promise<void>;
}

/** D1 바인딩이 있으면 D1 구현을, 없으면 파일 구현을 낸다. 구현 객체가 상태 없이 가벼워 캐시하지 않는다. */
export function getPurchaseStore(): PurchaseStore {
  const db = d1Binding();
  return db ? createD1PurchaseStore(db) : createFilePurchaseStore(DATA_DIR);
}
