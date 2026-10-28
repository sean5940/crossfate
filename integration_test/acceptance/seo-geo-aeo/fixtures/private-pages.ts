/**
 * 비공개 페이지(결과 `r-seo`·`r-paid`, 궁합 `m-seo`, 초대 `i-seo`)를 담은 시험 대역 저장소다.
 *
 * open-to-unlock 의 `libDbModule` 은 어떤 id 에도 답해서 시드를 구분하지 못해 쓰지 않는다.
 * 이 저장소는 시드 네 건 말고는 null 을 낸다. 구매 조회는 open-to-unlock `store-holder` 의 `useStore` 로 넣은
 * 저장소를 거친다. `r-paid` 만 결제 확인된 luck-deep 기록이 있고 `r-seo` 에는 구매가 없다.
 * `recordPurchase` 는 저장하지 않고 부른 횟수만 센다(`recordPurchaseCalls`).
 *
 * vi.mock 은 호이스팅 때문에 지원 모듈에서 대신 걸 수 없다. 이 값을 쓰는 시험 파일이 머리에 아래 줄을 복사한다.
 * 상대 경로는 integration_test/acceptance/seo-geo-aeo/ 바로 아래 시험 파일 기준이다.
 *
 *   vi.mock("@/lib/db", async () => (await import("./fixtures/private-pages")).seoStoreModule);
 *   vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
 *
 * 시험마다 `resetSeoStore()` 로 새로 만든다.
 */

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";
import type { Purchase, Store, StoredMatch, StoredReading } from "@/lib/db/types";

import { useStore } from "../../open-to-unlock/support/store-holder";

export const SEED_RESULT_ID = "r-seo";
export const SEED_RESULT_B_ID = "r-seo-b";
export const SEED_MATCH_ID = "m-seo";
export const SEED_INVITE_ID = "i-seo";
export const SEED_PAID_RESULT_ID = "r-paid";

const SAVED_AT = "2026-11-02T01:00:00.000Z";
const CONFIRMED_AT = new Date("2026-11-02T02:00:00+09:00");

const readingOf = (id: string): StoredReading => ({
  id,
  input: { date: "1990-05-15" } as StoredReading["input"],
  createdAt: SAVED_AT,
});

const READING_IDS: readonly string[] = [SEED_RESULT_ID, SEED_RESULT_B_ID, SEED_INVITE_ID, SEED_PAID_RESULT_ID];

const paidRecord: PurchaseRecord = {
  id: "p-paid",
  product: "luck-deep",
  subjectId: SEED_PAID_RESULT_ID,
  amount: 3900,
  paymentKey: "pay-seed",
  paymentConfirmedAt: CONFIRMED_AT,
  openedAt: null,
  refundedAt: null,
  refundInquiryAt: null,
  refundClaimedAt: null,
};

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

let recordCalls = 0;
let current: Store = buildStore();

function buildStore(): Store {
  const purchases = createMemoryPurchaseStore([paidRecord]);
  useStore(purchases);
  recordCalls = 0;
  return {
    kind: "file",
    saveReading: async () => readingOf("saved"),
    getReading: async (id) => (READING_IDS.includes(id) ? readingOf(id) : null),
    deleteReading: async () => false,
    saveMatch: async (a, b) => ({ id: "saved", a, b, createdAt: SAVED_AT }),
    getMatch: async (id): Promise<StoredMatch | null> =>
      id === SEED_MATCH_ID ? { id, a: SEED_RESULT_ID, b: SEED_RESULT_B_ID, createdAt: SAVED_AT } : null,
    findPurchase: async (productId, targetId) => {
      const record = await purchases.findBySubject(productId as PremiumProduct, targetId);
      return record === null ? null : legacyPurchase(record);
    },
    recordPurchase: async () => {
      recordCalls += 1;
      return null;
    },
    markPurchaseRefunded: async () => null,
    purgeExpired: async () => ({ readings: 0, purchases: 0 }),
  };
}

/** 시드를 처음 상태로 되돌리고 구매 저장소도 새로 갈아 끼운다. */
export function resetSeoStore(): void {
  current = buildStore();
}

/** 시드 저장소의 `recordPurchase` 를 부른 횟수다. */
export function recordPurchaseCalls(): number {
  return recordCalls;
}

/** `vi.mock("@/lib/db")` 의 factory 가 돌려줄 모듈 값이다. */
export const seoStoreModule = {
  store: (): Store => current,
};
