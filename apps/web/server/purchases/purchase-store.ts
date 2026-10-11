/**
 * 구매 기록을 읽고 쓰는 포트.
 *
 * 열어보기 단계와 환불 판정과 운영 지표가 구매 기록에 닿는 길은 이 모듈의
 * `PurchaseStore` 하나다. 실제 `purchases` 표는 Cloudflare D1(SQLite)에 있고 칸
 * 이름이 이 모듈의 필드 이름과 다르다. `PurchaseRecord` 열 칸과 `purchases` 칸의
 * 대응은 아래와 같다.
 *
 * - `id`: `id` 칸이다. 무작위 짧은 아이디이고 `markOpened`·`claimRefund` 의
 *   `purchaseId` 로 쓴다.
 * - `product`: `product_id` 칸이다. `luck-deep` 또는 `match-deep` 뿐이다.
 * - `subjectId`: `target_id` 칸이다. `luck-deep` 은 결과 아이디이고 `match-deep` 은
 *   궁합 아이디다. `unique(product_id, target_id)` 라 한 조합에 행이 하나다.
 * - `amount`: `amount` 칸이다. 무료 기간 기록과 개발용 기록은 null 이라 0 으로 읽는다.
 * - `paymentKey`: `payment_id` 칸이다. 포트원 결제 아이디이고 null 이면 빈 문자열로 읽는다.
 * - `paymentConfirmedAt`: `settled = 1` 이고 `payment_id` 가 있는 행의 `paid_at` 칸이다.
 *   그 밖의 행은 null 이다. `payment_confirmed_at` 칸은 없으므로 SQL 에 쓰지 않는다.
 *   `paid_at` 은 서버가 결제를 구매로 기록한 시각이다.
 * - `openedAt`: `opened_at` 칸이다. 마이그레이션 0005 가 더할 칸이고 text 에 null 을
 *   허용한다. 이 모듈은 칸을 만들지 않는다.
 * - `refundedAt`: `refunded_at` 칸이다(마이그레이션 0002).
 * - `refundInquiryAt`: `refund_inquiry_at` 칸이다(마이그레이션 0005 가 더한다).
 * - `refundClaimedAt`: `refund_claimed_at` 칸이다(마이그레이션 0005 가 더한다).
 *
 * SQL 은 `createSqlPurchaseStore` 한 곳에 `$1`·`$2` 꼴로 둔다. D1 은 `?`·`?NNN`
 * 자리표시만 받으므로 D1 `SqlClient` 어댑터가 `$n` 을 `?n` 으로 바꿔 넘긴다.
 *
 * 쓰는 시각은 모두 UTC ISO 문자열(`toISOString()`) 한 꼴이다. 항상 `…Z` 로 끝나는
 * 24자라 문자열 비교가 시각 순서와 같다.
 *
 * 이 파일은 스텁이다. `getPurchaseStore()` 는 어디에도 연결되지 않은 클라이언트를
 * 쓰므로 모든 조회가 빈 결과를 낸다.
 */

import { createSqlPurchaseStore, type SqlClient } from "./sql-purchase-store";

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
  /** 조건부 갱신 한 번. 실패하면 throw 한다. */
  markOpened(purchaseId: string, now: Date): Promise<MarkOpenedResult>;
  /** 환불 처리 중 표시를 조건부 갱신 한 번으로 잡는다. */
  claimRefund(purchaseId: string, claimedAt: Date): Promise<ClaimRefundResult>;
  /** `refunded_at`·`refund_inquiry_at` 을 쓰고 `refund_claimed_at` 은 남긴다. */
  completeRefund(purchaseId: string, refundedAt: Date, inquiryAt: Date): Promise<void>;
  /** `refund_claimed_at` 만 비운다. */
  releaseRefundClaim(purchaseId: string): Promise<void>;
  /** 배포 시각 전에 결제가 확인됐고 열람 시각이 없는 행에 열람 시각을 쓴다. */
  backfillOpenedAt(deployedAt: Date): Promise<{ updated: number }>;
  /** `luck-deep`·`match-deep` 구매의 시각만 읽는다. */
  listPurchaseTimes(): Promise<PurchaseTimes[]>;
}

const unwiredClient: SqlClient = {
  query: async () => ({ rows: [], rowCount: 0 }),
};

export function getPurchaseStore(): PurchaseStore {
  return createSqlPurchaseStore(unwiredClient);
}
