// @vitest-environment node
/**
 * 결제 진입 제출 관측 도우미가 결제 화면이 넘기는 값으로 결제창 요청을 받아 내는지 확인한다 (TASK-18 V2).
 * 결과 화면은 결제 구획 대신 결제 화면으로 가는 안내 카드를 그리므로(ADR-0029) 도우미는 결제 화면의 결제 폼 값을 읽는다.
 *
 * 결제 화면과 운영 unlockReport 를 실제로 돌리므로 서버 쪽 의존만 메모리 대역으로 바꾼다.
 * 대체한 것은 요청 범위(next/headers·next/navigation·next/cache)와 두 저장소(결과·구매)다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Purchase, Store, StoredReading } from "@/lib/db/types";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import * as localeFlows from "../locale-flows";
import { createFreeResultForTest } from "../locale-flows";
import { submitPaidCheckoutEntryForTest } from "../paid-entry-flow";

const holder = vi.hoisted(() => ({
  purchases: null as PurchaseStore | null,
  readings: new Map<string, unknown>(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, getAll: () => [], has: () => false }),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  redirect: () => {
    throw new Error("NEXT_REDIRECT");
  },
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {}, prefetch: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/ko/result",
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined }));
// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/lib/db", () => ({
  store: () => ({
    kind: "file" as const,
    saveReading: async (input: unknown) => {
      const id = `saved-${holder.readings.size + 1}`;
      const reading = { id, input, createdAt: "2026-11-02T01:00:00.000Z" };
      holder.readings.set(id, reading);
      return reading;
    },
    getReading: async (id: string) => holder.readings.get(id) ?? null,
    deleteReading: async () => false,
    saveMatch: async () => {
      throw new Error("궁합은 이 시험에서 쓰지 않습니다");
    },
    listMatchesOf: async () => [],
    findMatchBetween: async () => null,
    deleteMatch: async () => undefined,
    getMatch: async () => null,
    findPurchase: async (productId: string, targetId: string) => {
      const record = await holder.purchases?.findBySubject(productId as PremiumProduct, targetId);
      return record
        ? {
            id: record.id,
            productId: record.product,
            targetId: record.subjectId,
            transactionId: null,
            paidAt: (record.paymentConfirmedAt ?? new Date(0)).toISOString(),
            settled: record.paymentConfirmedAt !== null,
            amount: record.amount,
            paymentId: record.paymentKey,
            refundedAt: null,
            consentedAt: null,
          }
        : null;
    },
    recordPurchase: async () => null,
    markPurchaseRefunded: async () => null,
    purgeExpired: async () => ({ readings: 0, purchases: 0 }),
  }),
}));
vi.mock("@/server/purchases/purchase-store", () => ({
  getPurchaseStore: () => holder.purchases,
}));

function confirmedLuckDeep(subjectId: string): PurchaseRecord {
  return {
    id: "seed-1",
    product: "luck-deep",
    subjectId,
    amount: 1000,
    paymentKey: "payment-seed-1",
    paymentConfirmedAt: new Date("2026-11-01T00:00:00Z"),
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    currency: "KRW",
    payChannel: "domestic",
    settleFailure: null,
    settleCheckedAt: null,
  };
}

beforeEach(() => {
  holder.readings.clear();
  holder.purchases = createMemoryPurchaseStore([]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("결제 진입 제출 관측", () => {
  it("사지 않은 한국어 결과의 결제 진입을 제출하면 그 결과의 luck-deep 결제창이 열린다", async () => {
    const a = await createFreeResultForTest({ birthDate: "1990-05-15", locale: "ko", gender: "male" });

    expect(await submitPaidCheckoutEntryForTest({ locale: "ko", resultId: a.resultId })).toEqual({
      checkoutOpened: true,
      productId: "luck-deep",
      targetId: a.resultId,
      error: null,
    });
  });

  it("다른 결과의 결제 진입을 제출하면 결제창 요청 대상이 그 결과로 바뀐다", async () => {
    await createFreeResultForTest({ birthDate: "1990-05-15", locale: "ko", gender: "male" });
    const b = await createFreeResultForTest({ birthDate: "1992-11-03", locale: "ko", gender: "male" });

    const observed = await submitPaidCheckoutEntryForTest({ locale: "ko", resultId: b.resultId });

    expect(observed.targetId).toBe(b.resultId);
  });

  it("luck-deep 결제 확인 구매가 있는 결과는 결제 진입이 없어 결과 id 가 든 오류로 실패한다", async () => {
    const c = await createFreeResultForTest({ birthDate: "1988-03-02", locale: "ko", gender: "male" });
    holder.purchases = createMemoryPurchaseStore([confirmedLuckDeep(c.resultId)]);

    await expect(submitPaidCheckoutEntryForTest({ locale: "ko", resultId: c.resultId })).rejects.toThrow(c.resultId);
  });

  it("결제 시작에 넘기는 칸은 판매 제안 결제 폼의 여섯 칸이다", async () => {
    const a = await createFreeResultForTest({ birthDate: "1990-05-15", locale: "ko", gender: "male" });
    const spy = vi.spyOn(localeFlows, "runUnlockReportForTest");

    await submitPaidCheckoutEntryForTest({ locale: "ko", resultId: a.resultId });

    const formData = spy.mock.calls[0]?.[0].formData;
    expect([...(formData?.keys() ?? [])].sort()).toEqual(
      ["consent", "locale", "offerAmount", "offerCurrency", "productId", "targetId"],
    );
  });
});
