// @vitest-environment node
/**
 * 영어 결제 시작(`unlockReport`)이 판매 스위치(GLOBAL_SALES)를 따르는지 본다.
 * 스위치를 켜면 영어도 판매 제안 판정(`decideUnlockCheckout`)까지 가고, 끄면 seo-geo-aeo 때처럼 paid_locale_closed 로 거절한다.
 * EU·영국 접속은 스위치를 켜도 sale_unavailable 로 거절하고 구매 기록을 만들지 않는다.
 * 2026-11-01 부터 해외 접속은 해외 결제 스위치(OVERSEAS_SALES)가 켜졌을 때만 국내 채널 원화 2,900원으로 판다.
 * 결제창 모드 어댑터를 꽂아야 `unlockCore` 가 결제창 값을 내고 판매 제안 갈래에 닿는다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";
import { saleContextFor, type SaleContext } from "@/server/global-launch/sale-offer";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const state = vi.hoisted(() => ({
  ctx: null as SaleContext | null,
  prepareCalls: 0,
  createPendingCalls: 0,
  store: null as ReturnType<typeof import("@/server/purchases/memory-purchase-store").createMemoryPurchaseStore> | null,
}));

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: vi.fn(async () => new Headers()) }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));
vi.mock("@/lib/store", () => ({
  deleteReading: vi.fn(),
  getMatch: vi.fn(async (id: string) => ({ id })),
  getReading: vi.fn(async (id: string) => ({ id })),
  saveMatch: vi.fn(),
  saveReading: vi.fn(),
}));
vi.mock("@/lib/purchase", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  isUnlocked: vi.fn(async () => false),
  paymentAdapter: () => ({
    live: true,
    notice: null,
    prepare: async (input: { productId: string; amount: number; orderName: string }) => {
      state.prepareCalls += 1;
      return {
        ok: true,
        mode: "window",
        checkout: {
          storeId: "store-test",
          channelKey: "channel-domestic-test",
          paymentId: `pay-${state.prepareCalls}`,
          orderName: input.orderName,
          totalAmount: input.amount,
          customData: "",
        },
      };
    },
    confirm: async () => ({ ok: false }),
  }),
}));
vi.mock("@/server/global-launch/access-country-source", () => ({
  getSaleContext: async () => {
    if (state.ctx === null) throw new Error("시험이 판매 맥락을 정하지 않았다");
    return state.ctx;
  },
  getAccessCountry: async () => state.ctx?.country ?? null,
}));
vi.mock("@/server/payment/portone-config", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/server/payment/portone-config")>();
  return { ...original, getPortOneConfig: () => original.TEST_PORTONE_CONFIG };
});
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getPurchaseStore: () => {
    if (state.store === null) throw new Error("시험이 구매 저장소를 정하지 않았다");
    return state.store;
  },
}));

import { unlockReport } from "../actions";

function formOf(locale: string, productId: string, shown?: { currency: string; amount: string }): FormData {
  const form = new FormData();
  form.set("locale", locale);
  form.set("productId", productId);
  form.set("targetId", "subject-1");
  form.set("consent", "on");
  if (shown) {
    form.set("offerCurrency", shown.currency);
    form.set("offerAmount", shown.amount);
  }
  return form;
}

/** 두 스위치와 접속 나라를 정하고 결제 시작을 한 번 부른다. 해외 결제 스위치는 따로 정하지 않으면 켠다. */
async function start(input: {
  salesOpen: boolean;
  overseasSales?: boolean;
  country: string;
  locale: string;
  product: string;
  shown?: { currency: string; amount: string };
}): Promise<FormState> {
  // 지금 운영처럼 영어판 스위치는 켜 두고 판매 스위치(GLOBAL_SALES)만 바꾼다. 판매 맥락은 아래 대체 모듈이 넘긴다.
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("GLOBAL_SALES", input.salesOpen ? "on" : "");
  // 스위치를 끈 경우에도 en 은 켜진 언어로 둔다. 거절이 언어 꺼짐이 아니라 판매 막기에서 나오는지 보려는 것이다.
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  const appLocale = input.locale === "en" ? "en" : "ko";
  state.ctx = saleContextFor({
    country: input.country,
    locale: appLocale,
    salesOpen: input.salesOpen,
    overseasSales: input.overseasSales ?? true,
  });
  return unlockReport({}, formOf(input.locale, input.product, input.shown));
}

beforeEach(() => {
  state.prepareCalls = 0;
  state.createPendingCalls = 0;
  const store = createMemoryPurchaseStore([]);
  const createPending = store.createPending.bind(store);
  store.createPending = async (...args) => {
    state.createPendingCalls += 1;
    return createPending(...args);
  };
  state.store = store;
});

afterEach(() => {
  vi.unstubAllEnvs();
  state.ctx = null;
});

describe("영어 결제 시작과 해외 판매 스위치", () => {
  for (const product of ["luck-deep", "match-deep"]) {
    it(`두 스위치를 켠 US 접속 영어 ${product} 결제 시작은 거절 없이 국내 채널 원화 2,900원 영어 결제창 값을 낸다`, async () => {
      const result = await start({ salesOpen: true, country: "US", locale: "en", product });

      expect(result.error, "거절 문구").toBeUndefined();
      expect(result.rejectCode, "거절 코드").toBeUndefined();
      expect(result.checkout, "결제창 값").toMatchObject({
        channelKey: "channel-domestic-test",
        currency: "KRW",
        totalAmount: 2900,
        locale: "EN_US",
      });
      // 국내 채널은 결제 확인 전 구매 기록을 만들지 않는다.
      expect(state.createPendingCalls, "결제 확인 전 구매 기록").toBe(0);
    });
  }

  it("해외 결제 스위치를 끈 US 접속 영어 결제 시작은 sale_unavailable 로 거절하고 결제창 값을 내지 않는다", async () => {
    const result = await start({ salesOpen: true, overseasSales: false, country: "US", locale: "en", product: "luck-deep" });

    expect(result.checkout, "결제창 값").toBeUndefined();
    expect(result.rejectCode, "거절 코드").toBe("sale_unavailable");
    expect(state.createPendingCalls, "구매 기록").toBe(0);
  });

  it("해외 결제 스위치를 꺼도 한국 접속 영어 결제 시작은 국내 1,000원 결제창 값을 낸다", async () => {
    const result = await start({ salesOpen: true, overseasSales: false, country: "KR", locale: "en", product: "luck-deep" });

    expect(result.error, "거절 문구").toBeUndefined();
    expect(result.checkout, "결제창 값").toMatchObject({ currency: "KRW", totalAmount: 1000 });
  });

  it("화면이 ₩1,000 을 보였는데 서버가 해외 2,900원으로 정하면 offer_changed 로 거절한다", async () => {
    const result = await start({
      salesOpen: true,
      country: "US",
      locale: "en",
      product: "luck-deep",
      shown: { currency: "KRW", amount: "1000" },
    });

    expect(result.checkout, "결제창 값").toBeUndefined();
    expect(result.rejectCode, "거절 코드").toBe("offer_changed");
  });

  it("스위치를 켠 한국 접속 영어 결제 시작은 국내 채널 원화 결제창 값을 낸다", async () => {
    const result = await start({ salesOpen: true, country: "KR", locale: "en", product: "luck-deep" });

    expect(result.error, "거절 문구").toBeUndefined();
    expect(result.checkout, "결제창 값").toMatchObject({ channelKey: "channel-domestic-test", currency: "KRW" });
  });

  it("스위치를 끈 영어 결제 시작은 판매 제안 판정 전에 paid_locale_closed 로 거절한다", async () => {
    const result = await start({ salesOpen: false, country: "US", locale: "en", product: "luck-deep" });

    expect(result).toEqual({ error: "paid_locale_closed" });
    expect(state.prepareCalls, "결제 준비 호출").toBe(0);
    expect(state.createPendingCalls, "구매 기록").toBe(0);
  });

  for (const country of ["DE", "GB", "US"]) {
    it(`판매 스위치를 끈 ${country} 접속 한국어 결제 시작은 거절 없이 국내 1,000원 결제창 값을 낸다`, async () => {
      const result = await start({ salesOpen: false, country, locale: "ko", product: "luck-deep" });

      expect(result.error, "거절 문구").toBeUndefined();
      expect(result.checkout, "결제창 값").toMatchObject({ channelKey: "channel-domestic-test", currency: "KRW", totalAmount: 1000 });
      expect(state.createPendingCalls, "결제 확인 전 구매 기록").toBe(0);
    });
  }

  for (const country of ["GB", "DE"]) {
    it(`스위치를 켜도 ${country} 접속 영어 결제 시작은 sale_unavailable 로 거절하고 구매 기록을 만들지 않는다`, async () => {
      const result = await start({ salesOpen: true, country, locale: "en", product: "luck-deep" });

      expect(result.checkout, "결제창 값").toBeUndefined();
      expect(result.rejectCode, "거절 코드").toBe("sale_unavailable");
      expect(state.createPendingCalls, "구매 기록").toBe(0);
    });
  }

  it("스위치를 켜도 영어·한국어 밖 언어 결제 시작은 paid_locale_closed 로 거절한다", async () => {
    const result = await start({ salesOpen: true, country: "US", locale: "ja", product: "luck-deep" });

    expect(result).toEqual({ error: "paid_locale_closed" });
    expect(state.prepareCalls, "결제 준비 호출").toBe(0);
  });
});
