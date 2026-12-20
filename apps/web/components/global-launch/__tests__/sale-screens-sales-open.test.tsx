// @vitest-environment node
/**
 * 판매 화면 시험 진입점의 `salesOpen` 칸을 본다(ADR-0012 `locale_closed`).
 * 거짓이면 영어 결과 페이지를 404 없이 그리되 판매가 닫힌 문맥이라 유료 안내 자리(구매 안내 카드)가 없어야 한다.
 * 비우면 지금 동작 그대로다. 같은 해외 접속 영어 결과를 칸을 비워 그리면 안내 카드가 있어서 빈 페이지끼리 통과하지 않는다.
 * 서버 모듈 대체 머리는 offer-area-pages.test.tsx 와 같다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { epicUxKey } from "@/components/checkout/ux-key";
import { resultPageElement, saleContextOfInput } from "@/components/global-launch/__tests__/sale-screens";
import { paidEntryOpenForLocale } from "@/server/global-launch/sale-offer";

const { ACCEPTANCE } = vi.hoisted(() => ({
  ACCEPTANCE: new URL("../../../../../integration_test/acceptance/", import.meta.url).pathname,
}));

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/switch.ts`)).globalLaunchOnConfig(await importOriginal()),
);
vi.mock("@/node_modules/next/headers.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => {
  const { libDbModule } = await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`);
  // 성별이 있어야 열 해 흐름 리포트가 생기고 결과 페이지가 안내 카드를 그린다(성별 없는 결과는 결제 화면이 되돌려 보낸다).
  const store = () => {
    const base = libDbModule.store();
    return {
      ...base,
      getReading: async (id: string) => {
        const reading = await base.getReading(id);
        return reading === null ? null : { ...reading, input: { ...reading.input, gender: "female" } };
      },
    };
  };
  return { ...(await importOriginal<object>()), store };
});
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/render.ts`)).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

interface Support {
  glKeys: Record<string, string>;
  renderOk: (what: string, make: () => Promise<unknown>) => Promise<string>;
  countOfKey: (html: string, key: string) => number;
  restoreEnv: () => void;
}

let support: Support;

beforeEach(async () => {
  const common = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/b4-8-common.ts`);
  const keys = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/keys.ts`);
  const switchEnv = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/switch.ts`);
  switchEnv.stubGlobalLaunchEnv();
  support = {
    glKeys: keys.GL_KEYS,
    renderOk: common.renderOk,
    countOfKey: common.countOfKey,
    restoreEnv: switchEnv.restoreEnv,
  };
});
afterEach(() => support.restoreEnv());

describe("판매 화면 시험 진입점의 salesOpen 칸", () => {
  it("salesOpen 거짓인 영어 판매 문맥은 luck-deep 유료 판매가 닫혀 있다", () => {
    for (const country of ["KR", "US", null]) {
      const ctx = saleContextOfInput({ locale: "en", country, salesOpen: false });
      expect(paidEntryOpenForLocale(ctx.locale, ctx.salesOpen), `${country ?? "나라 모름"} 접속의 판매 열림`).toBe(false);
    }
  });

  it("salesOpen 을 비우면 지금처럼 스위치를 켠 판매 문맥이다", () => {
    const ctx = saleContextOfInput({ locale: "en", country: "US" });
    expect(ctx.salesOpen).toBe(true);
    expect(paidEntryOpenForLocale(ctx.locale, ctx.salesOpen)).toBe(true);
    expect(saleContextOfInput({ locale: "en", country: "US", salesOpen: true })).toEqual(ctx);
  });

  it("한국어 판은 늘 판매가 열려 있어 salesOpen 거짓을 넘기면 던진다", () => {
    expect(() => saleContextOfInput({ locale: "ko", country: "KR", salesOpen: false })).toThrow(/salesOpen/);
  });

  it("salesOpen 거짓인 영어 결과 페이지는 404 없이 그려지고 유료 안내 자리가 없다", async () => {
    const areaKey = support.glKeys["02.offer_area"] as string;
    const buyKey = support.glKeys["02.buy_button"] as string;
    const cardKey = epicUxKey("03", "guide_card");

    // 칸을 비우면 해외 접속 영어 결과에 안내 카드가 있다. 아래 단언이 빈 페이지끼리 통과하지 않게 먼저 본다.
    const open = await support.renderOk("영어 결과 US 판매 열림", () =>
      resultPageElement({ locale: "en", country: "US", id: "sales-open-en" }),
    );
    expect(support.countOfKey(open, cardKey), "판매 열림 안내 카드 수").toBe(1);

    const closed = await support.renderOk("영어 결과 US 판매 닫힘", () =>
      resultPageElement({ locale: "en", country: "US", id: "sales-closed-en", salesOpen: false }),
    );
    expect(closed.length, "판매 닫힘 렌더 HTML 길이").toBeGreaterThan(0);
    expect(support.countOfKey(closed, cardKey), "판매 닫힘 안내 카드 수").toBe(0);
    expect(support.countOfKey(closed, areaKey), "판매 닫힘 안내 자리 수").toBe(0);
    expect(support.countOfKey(closed, buyKey), "판매 닫힘 구매 버튼 수").toBe(0);
  });
});
