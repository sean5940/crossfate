/**
 * 구매 시드다. 저장소에 넣는 `PurchaseRecord` 를 만든다.
 *
 * 기본 구매는 luck-deep 표준 subjectId 를 9900원에 결제했고 C 에 결제가 확인된 상태다. 나머지 시각은 모두 null 이다.
 * `id` 와 `paymentKey` 는 상품과 subjectId 에서 만들어 구매마다 다르다. 둘 다 `overrides` 로 바꿀 수 있다.
 * 변형 시드는 이름이 가리키는 시각 칸 하나만 채운다. 그 시각을 안 주면 C 에서 1시간 뒤다.
 *
 * `PurchaseTimes` 는 미열람 비율과 환불 대조 계산이 읽는 시각 행이다. 기본은 luck-deep 이고 시각이 모두 null 이다.
 * `backfilledRow` 는 결제가 배포 시각 D 보다 n일 앞서 확인됐고 열람 시각이 D 로 채워진 행이다. 배포 때 채우기가 남기는 모양이다.
 * `rowsAroundDeploy` 는 D 앞뒤 네 행을 한 객체로 준다. 채움 행 둘은 D 보다 3일·10일 앞서 결제했다.
 * 나머지 둘은 결제 확인이 정확히 D 이거나 D 의 1밀리초 뒤이고 아직 열지 않았다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { PurchaseRecord, PurchaseTimes } from "@/server/purchases/purchase-store";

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

export function makePurchaseTimes(overrides: Partial<PurchaseTimes> = {}): PurchaseTimes {
  return {
    product: "luck-deep",
    paymentConfirmedAt: null,
    openedAt: null,
    refundedAt: null,
    refundClaimedAt: null,
    ...overrides,
  };
}

/** 결제 확인이 `deployedAt` 보다 `daysBefore` 일 앞서고 열람 시각이 `deployedAt` 인 행이다. */
export function backfilledRow(deployedAt: Date, daysBefore: number, overrides: Partial<PurchaseTimes> = {}): PurchaseTimes {
  return makePurchaseTimes({
    paymentConfirmedAt: plus(deployedAt, { days: -daysBefore }),
    openedAt: plus(deployedAt),
    ...overrides,
  });
}

export function rowsAroundDeploy(deployedAt: Date) {
  return {
    backfilledWithin168h: backfilledRow(deployedAt, 3),
    backfilledAfter168h: backfilledRow(deployedAt, 10),
    confirmedAtDeploy: makePurchaseTimes({ paymentConfirmedAt: plus(deployedAt) }),
    confirmedJustAfterDeploy: makePurchaseTimes({ paymentConfirmedAt: plus(deployedAt, { ms: 1 }) }),
  };
}
