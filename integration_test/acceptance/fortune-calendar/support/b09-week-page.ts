/**
 * 궁합 페이지(이번 주 자리)를 렌더하는 시험이 같이 쓰는 환경 도우미다 (batch 9·10).
 *
 * - `libDbFortuneModule`: `@/lib/db` 의 `store()` 를 메모리 대역으로 바꾼다. open-to-unlock `page-env.ts` 의 `libDbModule` 과 같은 꼴이고
 *   구매 조회만 fortune-calendar `holders.ts` 의 구매 저장소를 읽는다. 시험 파일이 머리에 아래 줄을 복사한다.
 *
 *   vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/b09-week-page")).libDbFortuneModule }));
 *
 * - `setupWeekPage({ now, purchases, session })`: 기준 시각·열린 단계 셋·세션을 정하고 구매 저장소를 그 경우의 seed 로 새로 만들어 끼운다.
 *   그룹 저장소와 열람 기록 저장소도 비어 있는 새것을 끼운다. 같은 기간에 환불 안 된 행이 둘이면 저장소를 만들기 전에 던진다.
 * - `textsByKey(html, key)`: HTML 에서 그 `data-ux-key` 요소의 글자를 문서 순서로 모은다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { Purchase } from "@/lib/db/types";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import { findAllByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";

import { heldPurchases } from "./holders";
import { SESSION_O, useGroups, useNow, usePurchases, useReleased, useSession, useWeeklyViews } from "./module-mocks";
import type { BrowserSession } from "../../open-to-unlock/support/sessions";
import { assertNoLiveDuplicate } from "./purchases";

const SAVED_AT = "2026-11-02T01:00:00.000Z";

function savedReading(id: string) {
  return { id, input: { date: "1990-05-15" }, createdAt: SAVED_AT };
}

function legacyPurchase(record: PurchaseRecord): Purchase {
  return {
    id: record.id,
    productId: record.product,
    targetId: record.subjectId,
    transactionId: null,
    paidAt: (record.paymentConfirmedAt ?? new Date(0)).toISOString(),
    settled: record.paymentConfirmedAt !== null,
    amount: record.amount,
    paymentId: record.paymentKey,
    refundedAt: record.refundedAt?.toISOString() ?? null,
    consentedAt: null,
  };
}

export const libDbFortuneModule = {
  store: () => ({
    kind: "file" as const,
    saveReading: async (_input: unknown, _nickname?: string) => savedReading("saved"),
    getReading: async (id: string) => savedReading(id),
    deleteReading: async (_id: string) => true,
    saveMatch: async (a: string, b: string) => ({ id: "saved", a, b, createdAt: SAVED_AT }),
    listMatchesOf: async () => [],
    findMatchBetween: async () => null,
    deleteMatch: async () => undefined,
    getMatch: async (id: string) => ({ id, a: `${id}-a`, b: `${id}-b`, createdAt: SAVED_AT }),
    findPurchase: async (productId: string, targetId: string): Promise<Purchase | null> => {
      const record = await heldPurchases().findBySubject(productId as PremiumProduct, targetId);
      return record === null ? null : legacyPurchase(record);
    },
    recordPurchase: async (
      productId: string,
      targetId: string,
      transactionId: string | null,
      settled: boolean,
      payment?: { amount?: number; paymentId?: string; consentedAt?: string },
    ): Promise<Purchase> => ({
      id: "recorded",
      productId: productId as Purchase["productId"],
      targetId,
      transactionId,
      paidAt: SAVED_AT,
      settled,
      amount: payment?.amount ?? null,
      paymentId: payment?.paymentId ?? null,
      refundedAt: null,
      consentedAt: payment?.consentedAt ?? null,
    }),
    markPurchaseRefunded: async (_paymentId: string, _at: string): Promise<Purchase | null> => null,
    purgeExpired: async (_readingsBefore: string, _purchasesBefore: string) => ({ readings: 0, purchases: 0 }),
  }),
};

export interface WeekPageSetup {
  now: Date;
  purchases?: readonly PurchaseRecord[];
  session?: BrowserSession;
}

export function setupWeekPage(setup: WeekPageSetup): MemoryPurchaseStore {
  const seed = setup.purchases ?? [];
  assertNoLiveDuplicate(seed);
  const purchases = createMemoryPurchaseStore(seed);
  useNow(setup.now);
  useReleased(["week", "year", "group"]);
  usePurchases(purchases);
  useGroups(createMemoryGroupStore({}));
  useWeeklyViews(createMemoryWeeklyViewStore());
  useSession(setup.session ?? SESSION_O);
  return purchases;
}

export function textsByKey(html: string, key: string): string[] {
  const { document, close } = parseHtml(html);
  try {
    return findAllByKey(document, key).map((node) => (node.textContent ?? "").trim());
  } finally {
    close();
  }
}
