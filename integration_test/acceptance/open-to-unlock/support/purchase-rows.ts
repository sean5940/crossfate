/**
 * 구매 시드다. 저장소에 넣는 `PurchaseRecord` 를 만든다.
 *
 * 기본 구매는 luck-deep 표준 subjectId 를 9900원에 결제했고 C 에 결제가 확인된 상태다. 나머지 시각은 모두 null 이다.
 * `id` 와 `paymentKey` 는 상품과 subjectId 에서 만들어 구매마다 다르다. 둘 다 `overrides` 로 바꿀 수 있다.
 * 변형 시드는 이름이 가리키는 시각 칸 하나만 채운다. 그 시각을 안 주면 C 에서 1시간 뒤다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { FIXTURE_SUBJECTS } from "./fixtures";
import { C, plus } from "./times";

export function makePurchaseRecord(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  const product = overrides.product ?? "luck-deep";
  const subjectId = overrides.subjectId ?? FIXTURE_SUBJECTS[product][0];
  return {
    id: `purchase-${product}-${subjectId}`,
    product,
    subjectId,
    amount: 9900,
    paymentKey: `payment-${product}-${subjectId}`,
    paymentConfirmedAt: plus(C),
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    ...overrides,
  };
}

/** 결제가 확인됐고 아직 열지 않은 구매다. 기본 시드와 같다. */
export function preOpenPurchase(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return makePurchaseRecord(overrides);
}

/** 결제 확인 시각이 없는 구매다. */
export function unconfirmedPurchase(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return makePurchaseRecord({ paymentConfirmedAt: null, ...overrides });
}

export function openedPurchase(openedAt: Date = plus(C, { hours: 1 }), overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return makePurchaseRecord({ openedAt, ...overrides });
}

export function refundedPurchase(refundedAt: Date = plus(C, { hours: 1 }), overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return makePurchaseRecord({ refundedAt, ...overrides });
}

export function refundClaimedPurchase(
  refundClaimedAt: Date = plus(C, { hours: 1 }),
  overrides: Partial<PurchaseRecord> = {},
): PurchaseRecord {
  return makePurchaseRecord({ refundClaimedAt, ...overrides });
}
