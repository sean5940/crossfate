// @vitest-environment node
/**
 * 영어 결제 시작(`unlockReport`)이 해외 판매 스위치를 따르는지 본다.
 * 스위치를 켜면 영어도 판매 제안 판정(`decideUnlockCheckout`)까지 가고, 끄면 seo-geo-aeo 때처럼 paid_locale_closed 로 거절한다.
 * EU·영국 접속은 스위치를 켜도 sale_unavailable 로 거절하고 구매 기록을 만들지 않는다.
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

function formOf(locale: string, productId: string): FormData {
  const form = new FormData();
  form.set("locale", locale);
  form.set("productId", productId);
  form.set("targetId", "subject-1");
  form.set("consent", "on");
  return form;
}

/** 스위치와 접속 나라를 정하고 결제 시작을 한 번 부른다. */
async function start(input: {
  globalLaunch: boolean;
  country: string;
  locale: string;
  product: string;
}): Promise<FormState> {
  vi.stubEnv("GLOBAL_LAUNCH", input.globalLaunch ? "on" : "");
  // 스위치를 끈 경우에도 en 은 켜진 언어로 둔다. 거절이 언어 꺼짐이 아니라 판매 막기에서 나오는지 보려는 것이다.
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  const appLocale = input.locale === "en" ? "en" : "ko";
  state.ctx = saleContextFor({ country: input.country, locale: appLocale, globalLaunch: input.globalLaunch });
  return unlockReport({}, formOf(input.locale, input.product));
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
    it(`스위치를 켠 US 접속 영어 ${product} 결제 시작은 거절 없이 엑심베이 USD 1.99 결제창 값을 낸다`, async () => {
      const result = await start({ globalLaunch: true, country: "US", locale: "en", product });

      expect(result.error, "거절 문구").toBeUndefined();
      expect(result.rejectCode, "거절 코드").toBeUndefined();
      expect(result.checkout, "결제창 값").toMatchObject({
        channelKey: "channel-eximbay-test",
        currency: "USD",
        totalAmount: 199,
      });
      expect(state.createPendingCalls, "결제 확인 전 구매 기록").toBe(1);
    });
  }

  it("스위치를 켠 한국 접속 영어 결제 시작은 국내 채널 원화 결제창 값을 낸다", async () => {
    const result = await start({ globalLaunch: true, country: "KR", locale: "en", product: "luck-deep" });

    expect(result.error, "거절 문구").toBeUndefined();
    expect(result.checkout, "결제창 값").toMatchObject({ channelKey: "channel-domestic-test", currency: "KRW" });
  });

  it("스위치를 끈 영어 결제 시작은 판매 제안 판정 전에 paid_locale_closed 로 거절한다", async () => {
    const result = await start({ globalLaunch: false, country: "US", locale: "en", product: "luck-deep" });

    expect(result).toEqual({ error: "paid_locale_closed" });
    expect(state.prepareCalls, "결제 준비 호출").toBe(0);
    expect(state.createPendingCalls, "구매 기록").toBe(0);
  });

  for (const country of ["GB", "DE"]) {
    it(`스위치를 켜도 ${country} 접속 영어 결제 시작은 sale_unavailable 로 거절하고 구매 기록을 만들지 않는다`, async () => {
      const result = await start({ globalLaunch: true, country, locale: "en", product: "luck-deep" });

      expect(result.checkout, "결제창 값").toBeUndefined();
      expect(result.rejectCode, "거절 코드").toBe("sale_unavailable");
      expect(state.createPendingCalls, "구매 기록").toBe(0);
    });
  }

  it("스위치를 켜도 영어·한국어 밖 언어 결제 시작은 paid_locale_closed 로 거절한다", async () => {
    const result = await start({ globalLaunch: true, country: "US", locale: "ja", product: "luck-deep" });

    expect(result).toEqual({ error: "paid_locale_closed" });
    expect(state.prepareCalls, "결제 준비 호출").toBe(0);
  });
});
