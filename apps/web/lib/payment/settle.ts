/**
 * 판정을 통과한 결제를 저장소에 한 번만 기록한다.
 *
 * 브라우저 확인과 웹훅이 같은 결제를 따로 들고 와도 구매 행은 하나여야 한다.
 * 저장소는 필요한 함수 두 개만 받아 Next 런타임 없이 테스트한다.
 */

import type { ProductId } from "@crossfate/narrate";

import type { PaymentRecord } from "./verify";

export interface SettleStore {
  findPurchase(
    productId: ProductId,
    targetId: string,
  ): Promise<{ settled: boolean; paymentId: string | null } | null>;
  recordPurchase(
    productId: ProductId,
    targetId: string,
    transactionId: string | null,
    settled: boolean,
    payment?: { amount?: number; paymentId?: string },
  ): Promise<{ paymentId: string | null } | null>;
}

export type SettleResult =
  | { ok: true; status: "recorded" | "already" }
  | { ok: false; code: "duplicate_payment" };

export async function settlePayment(
  store: SettleStore,
  record: PaymentRecord,
): Promise<SettleResult> {
  const existing = await store.findPurchase(record.productId, record.targetId);

  if (existing?.paymentId === record.paymentId) {
    return { ok: true, status: "already" };
  }
  // 무료 기간 기록(결제 아이디 없음)만 결제 기록으로 올린다. 다른 결제가 이미 있으면 덮지 않는다.
  if (existing && (existing.settled || existing.paymentId !== null)) {
    return { ok: false, code: "duplicate_payment" };
  }

  const saved = await store.recordPurchase(
    record.productId,
    record.targetId,
    record.transactionId,
    true,
    { amount: record.amount, paymentId: record.paymentId },
  );
  // 위 조회와 저장 사이에 다른 결제가 먼저 붙었을 수 있다. 저장소는 그 행을 덮지 않고
  // 돌려주므로, 실제 행이 내 결제인지 보고 아니면 중복으로 거절한다.
  if (saved?.paymentId !== record.paymentId) return { ok: false, code: "duplicate_payment" };
  return { ok: true, status: "recorded" };
}
