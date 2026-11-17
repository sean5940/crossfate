/**
 * 결과·궁합 화면의 유료 안내 자리를 무엇으로 채울지 고르는 순수 판정이다 (ADR-0037 2.2·6절).
 *
 * 순서는 확정 구매 → 유효한 열기 기록 → 광고 모드 → 그대로다. 산 결과는 모드와 상관없이 지금 그대로이고
 * 유효한 열기 기록은 결제 모드로 되돌린 뒤에도 연다.
 */

import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import type { MonetizationConfig } from "./mode";
import type { AdUnlockRecord } from "./store";

export const AD_UNLOCK_REOPEN_DAYS = 30;

export type MonetizationSlot =
  | { kind: "unchanged" }
  | { kind: "ad_unlocked"; expiresAt: Date }
  | { kind: "ad_offer"; unitPath: string };

const MS_PER_DAY = 86_400_000;

/** 결제가 확인됐고 환불되지 않은 구매인지 본다. */
export function hasSettledPurchase(purchase: PurchaseRecord | null): boolean {
  return purchase !== null && purchase.paymentConfirmedAt !== null && purchase.refundedAt === null;
}

export function resolveMonetizationSlot(input: {
  config: MonetizationConfig;
  purchase: PurchaseRecord | null;
  unlock: AdUnlockRecord | null;
  now: Date;
}): MonetizationSlot {
  const { config, purchase, unlock, now } = input;
  if (hasSettledPurchase(purchase)) return { kind: "unchanged" };
  if (unlock !== null && now.getTime() < unlock.expiresAt.getTime()) {
    return { kind: "ad_unlocked", expiresAt: unlock.expiresAt };
  }
  if (config.mode === "ad") return { kind: "ad_offer", unitPath: config.unitPath };
  return { kind: "unchanged" };
}

export function unlockExpiresAt(unlockedAt: Date): Date {
  return new Date(unlockedAt.getTime() + AD_UNLOCK_REOPEN_DAYS * MS_PER_DAY);
}
