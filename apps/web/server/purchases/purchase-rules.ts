/**
 * 메모리·파일·D1 저장소가 같은 판정을 내게 하는 순수 규칙이다 (TASK-1 구현 문서 가정 A3).
 *
 * 열기나 선점이 조건 하나(`update ... where ...`)로 실패했을 때 까닭을 판정하는 순서가 구현마다 다르면
 * 같은 구매가 저장소에 따라 다른 답을 받는다. 그래서 순서를 한 곳에 둔다.
 * 메모리·파일 구현은 갱신 조건도 이 모듈로 판정한다.
 * D1 구현은 조건을 SQL 이 맡고 갱신 행이 없을 때 다시 읽은 행의 까닭만 이 모듈로 판정한다.
 *
 * `purchase-store.ts` 에는 두지 않는다. 인수 시험이 그 모듈을 `getPurchaseStore` 하나만 든 객체로 통째로 바꾼다.
 * 메모리 저장소가 거기서 런타임 값을 가져오면 undefined 가 된다. 그래서 타입만 `import type` 으로 가져온다.
 */

import type { ClaimRefundResult, MarkOpenedResult, PremiumProduct, PurchaseRecord } from "./purchase-store";

export const PREMIUM_PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

/** 표나 파일에서 읽은 상품 칸이 두 상품 안인지 본다. 밖이면 `PurchaseRecord.product` 타입을 지킬 수 없다. */
export function isPremiumProduct(value: unknown): value is PremiumProduct {
  return PREMIUM_PRODUCTS.some((product) => product === value);
}

/** 저장된 시각 문자열을 읽는다. 칸이 비었으면 null 이다. `Z` 꼴과 `+09:00` 꼴은 같은 순간으로 읽힌다. */
export function readStoredTime(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  return new Date(value);
}

/**
 * `markOpened` 가 갱신하지 못했을 때 까닭을 판정한다. 열 수 있는 상태면 null 이다.
 * 환불된 구매에 본문이 나가면 안 되므로 환불 시각을 가장 먼저 본다.
 * 배포 전에 환불된 행이 채우기로 열람 시각을 받았어도 `already_opened` 가 아니라 `refunded` 다.
 */
export function explainOpenMiss(record: PurchaseRecord | null): MarkOpenedResult | null {
  if (record === null || record.paymentConfirmedAt === null) {
    return { result: "not_openable", reason: "not_confirmed" };
  }
  if (record.refundedAt !== null) {
    return { result: "not_openable", reason: "refunded" };
  }
  if (record.refundClaimedAt !== null) {
    return { result: "not_openable", reason: "refund_in_progress" };
  }
  if (record.openedAt !== null) {
    return { result: "already_opened", openedAt: record.openedAt };
  }
  return null;
}

/**
 * `claimRefund` 가 선점하지 못했을 때 까닭을 판정한다. 선점할 수 있는 상태면 null 이다.
 * 결제 확인 전이거나 없는 구매에 맞는 값은 `ClaimRefundResult` 에 없다.
 * 취소 요청이 나가지 않는 쪽인 `already_refunded` 로 답한다.
 */
export function explainClaimMiss(record: PurchaseRecord | null): Exclude<ClaimRefundResult, "claimed"> | null {
  if (record === null || record.paymentConfirmedAt === null) {
    return "already_refunded";
  }
  if (record.refundedAt !== null) {
    return "already_refunded";
  }
  if (record.openedAt !== null) {
    return "opened";
  }
  if (record.refundClaimedAt !== null) {
    return "claim_in_progress";
  }
  return null;
}

/**
 * `markSettled`·`markSettleFailed` 가 갱신하지 못했을 때 까닭을 판정한다. 쓸 수 있는 상태면 null 이다.
 * 순서는 없음, 채널, 결제 키, 결제 확인 여부다. 국내 행은 결제 키가 같아도 `wrong_channel` 이다.
 * 결제 확인된 행에 다른 결제 키가 오면 `already_settled` 가 아니라 `payment_mismatch` 로 답해 남의 결제 확인 여부를 알리지 않는다.
 */
export function explainSettleMiss(
  record: PurchaseRecord | null,
  paymentKey: string,
): "not_found" | "wrong_channel" | "payment_mismatch" | "already_settled" | null {
  if (record === null) {
    return "not_found";
  }
  if (record.payChannel !== "eximbay") {
    return "wrong_channel";
  }
  if (record.paymentKey !== paymentKey) {
    return "payment_mismatch";
  }
  if (record.paymentConfirmedAt !== null) {
    return "already_settled";
  }
  return null;
}

/**
 * 배포 전에 결제가 확인됐고 아직 열람 시각이 없으면 채우기 대상이다.
 * 환불 시각과 처리 중 표시는 거르지 않는다. 배포 시각과 같은 순간에 확인된 결제는 배포 뒤 구매로 본다.
 */
export function isBackfillTarget(record: PurchaseRecord, deployedAt: Date): boolean {
  return (
    record.paymentConfirmedAt !== null &&
    record.openedAt === null &&
    record.paymentConfirmedAt.getTime() < deployedAt.getTime()
  );
}
