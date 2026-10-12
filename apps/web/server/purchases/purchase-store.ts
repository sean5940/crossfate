/**
 * 구매 기록 포트다 (ADR-0001·0002·0003 6절의 `PurchaseStore` 와 그 타입).
 *
 * 지금은 스텁이다. `getPurchaseStore()` 는 반환 타입의 안전한 기본값만 돌려주는 객체를 낸다.
 * 구매는 찾지 못한다. 열기는 `not_confirmed` 로 거절한다. 환불은 이미 끝난 것으로 답한다.
 * D1 구현과 파일 구현이 `lib/db/index.ts` 가 고른 저장소 위에 붙는 일은 구현 task 가 한다.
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

export type PremiumProduct = "luck-deep" | "match-deep";

export interface PurchaseRecord {
  id: string;
  product: PremiumProduct;
  subjectId: string;
  amount: number;
  paymentKey: string;
  paymentConfirmedAt: Date | null;
  openedAt: Date | null;
  refundedAt: Date | null;
  refundInquiryAt: Date | null;
  refundClaimedAt: Date | null;
}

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

export interface PurchaseStore {
  findBySubject(product: PremiumProduct, subjectId: string): Promise<PurchaseRecord | null>;
  findById(purchaseId: string): Promise<PurchaseRecord | null>;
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
}

/** `apps/web/lib/db/index.ts` 의 `store()` 가 고른 구현(D1 또는 파일) 위에 얹는다. 지금은 기본값 객체를 낸다. */
export function getPurchaseStore(): PurchaseStore {
  return {
    findBySubject: async () => null,
    findById: async () => null,
    markOpened: async () => ({ result: "not_openable", reason: "not_confirmed" }),
    claimRefund: async () => "already_refunded",
    completeRefund: async () => undefined,
    releaseRefundClaim: async () => undefined,
    backfillOpenedAt: async () => ({ updated: 0 }),
    listPurchaseTimes: async () => [],
  };
}
