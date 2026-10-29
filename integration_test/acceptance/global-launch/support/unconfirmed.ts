/**
 * 결제 미확인 구매 픽스처를 만든다 (테스트 계획 1절 공통 규칙 "결제 미확인 구매 픽스처").
 *
 * 순서는 계획 그대로다.
 * 1. 메모리 저장소에 `eximbayPendingRecord` 로 결제 확인 전 엑심베이 행을 넣는다.
 * 2. `createFakePaymentLookup` 에 그 `paymentKey` 의 `PaidPayment` 를 준다. 기본은 `status: 'PAID'`, 포트원 단위 `total: 199`, `currency: 'USD'` 다.
 * 3. `settleEximbayPayment(…, { store, lookup, clock })` 를 먼저 돌린다.
 * 4. 같은 저장소를 화면 진입점의 `store` 로 넘긴다(돌려준 `store`).
 *
 * `paid: null` 을 주면 조회가 결제를 찾지 못한다. `settle: false` 를 주면 3 을 건너뛴다(결제 확인 경로를 아직 돌리지 않은 구매).
 * 결과 판정은 하지 않는다. 시험이 `settleResult` 와 저장소 행을 직접 본다.
 */

import type { PaidPayment } from "@/server/payment/payment-lookup";
import { settleEximbayPayment, type SettleEximbayResult } from "@/server/payment/settle-eximbay";
import { eximbayPendingRecord, createFakePaymentLookup } from "@/server/purchases/__tests__/eximbay-fixtures";
import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import { fixedClock } from "./fixtures";

export interface UnconfirmedPurchaseInput {
  id: string;
  product: PremiumProduct;
  subjectId: string;
  paymentKey?: string;
  /** 조회가 낼 결제의 칸. 준 칸만 기본값을 덮는다. null 이면 조회가 결제를 찾지 못한다. */
  paid?: Partial<Omit<PaidPayment, "paymentId">> | null;
  /** false 면 결제 확인 경로를 돌리지 않는다. 기본 true. */
  settle?: boolean;
  clock?: Clock;
  /** 이 행보다 먼저 저장소에 넣을 다른 행. 저장소는 늘 새로 만든다. */
  seed?: readonly PurchaseRecord[];
}

export interface UnconfirmedPurchase {
  store: MemoryPurchaseStore;
  lookup: ReturnType<typeof createFakePaymentLookup>;
  record: PurchaseRecord;
  settleResult: SettleEximbayResult | null;
}

export async function unconfirmedPurchase(input: UnconfirmedPurchaseInput): Promise<UnconfirmedPurchase> {
  const record = eximbayPendingRecord({
    id: input.id,
    product: input.product,
    subjectId: input.subjectId,
    ...(input.paymentKey === undefined ? {} : { paymentKey: input.paymentKey }),
  });
  const store = createMemoryPurchaseStore([...(input.seed ?? []), record]);

  const payments: PaidPayment[] =
    input.paid === null
      ? []
      : [{ paymentId: record.paymentKey, status: "PAID", total: 199, currency: "USD", ...input.paid }];
  const lookup = createFakePaymentLookup(payments);

  const settleResult =
    input.settle === false
      ? null
      : await settleEximbayPayment(
          { purchaseId: record.id, paymentId: record.paymentKey },
          { store, lookup, clock: input.clock ?? fixedClock() },
        );

  return { store, lookup, record, settleResult };
}
