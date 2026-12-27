/**
 * 비공개 페이지(결과 `r-seo`, 궁합 `m-seo`, 초대 `i-seo`)를 담은 시험 대역 저장소다.
 *
 * open-to-unlock 의 `libDbModule` 은 어떤 id 에도 답해서 시드를 구분하지 못해 쓰지 않는다.
 * 이 저장소는 시드 id 말고는 null 을 낸다. 구매 조회는 open-to-unlock `store-holder` 의 `useStore` 로 넣은
 * 저장소를 거친다. 구매 기록은 비어 있어 결과 `r-seo`·궁합 `m-seo` 는 결제 확인된 구매가 없는 대상이다.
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

const SAVED_AT = "2026-11-02T01:00:00.000Z";

// 성별이 있어야 결과 페이지가 결제 구획을 그린다(성별 없는 결과는 결제 구획이 없어 TC-060 대조군이 서지 않는다).
const readingOf = (id: string): StoredReading => ({
  id,
  input: { date: "1990-05-15", gender: "male" } as StoredReading["input"],
  createdAt: SAVED_AT,
});

const READING_IDS: readonly string[] = [SEED_RESULT_ID, SEED_RESULT_B_ID, SEED_INVITE_ID];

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

const SAVED_ID = "saved";

let recordCalls = 0;
let savedReading = false;
let savedMatch: StoredMatch | null = null;
let current: Store = buildStore();

function buildStore(): Store {
  const purchases = createMemoryPurchaseStore([]);
  useStore(purchases);
  recordCalls = 0;
  savedReading = false;
  savedMatch = null;
  return {
    kind: "file",
    // 저장한 결과·궁합은 같은 시험 안에서 다시 읽힌다(TC-059 가 만든 뒤 렌더한다).
    saveReading: async () => {
      savedReading = true;
      return readingOf(SAVED_ID);
    },
    getReading: async (id) => (READING_IDS.includes(id) || (savedReading && id === SAVED_ID) ? readingOf(id) : null),
    deleteReading: async () => false,
    saveMatch: async (a, b) => {
      savedMatch = { id: SAVED_ID, a, b, createdAt: SAVED_AT };
      return savedMatch;
    },
    saveReadingAndMatch: async (inviterId) => {
      savedReading = true;
      savedMatch = { id: SAVED_ID, a: inviterId, b: SAVED_ID, createdAt: SAVED_AT };
      return { reading: readingOf(SAVED_ID), match: savedMatch };
    },
    listMatchesOf: async () => [],
    findMatchBetween: async () => null,
    deleteMatch: async () => undefined,
    getMatch: async (id): Promise<StoredMatch | null> => {
      if (id === SEED_MATCH_ID) return { id, a: SEED_RESULT_ID, b: SEED_RESULT_B_ID, createdAt: SAVED_AT };
      return savedMatch !== null && id === savedMatch.id ? savedMatch : null;
    },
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
