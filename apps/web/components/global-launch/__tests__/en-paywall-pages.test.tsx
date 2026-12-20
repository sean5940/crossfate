// @vitest-environment node
/**
 * 영어 결과·궁합 페이지가 해외 판매 스위치를 켜면 구매 안내 카드(ADR-0029)를 그리고 카드 버튼이 영어 결제 화면(`/en/.../checkout`)을
 * 가리키는지 본다(TC-global-launch-012 의 뜻은 그대로다. 결제 폼은 결제 화면으로 옮겨 en-paywall-buyer-fields 가 본다).
 * 스위치를 끄거나 EU·영국 접속이면 지금처럼 안내 카드와 구매 버튼이 없고 결제 화면으로 가는 링크도 없다.
 * 대체 머리는 offer-area-pages.test.tsx 와 같다. 다만 `@/i18n/config` 는 대체하지 않고 환경 값으로 스위치를 켜고 끈다.
 * 스위치를 끈 경우를 보려면 `isGlobalLaunchEnabled` 가 실제로 거짓을 내야 하기 때문이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { epicUxKey } from "@/components/checkout/ux-key";
import { matchPageElement, resultPageElement } from "@/components/global-launch/__tests__/sale-screens";

const { ACCEPTANCE } = vi.hoisted(() => ({
  ACCEPTANCE: new URL("../../../../../integration_test/acceptance/", import.meta.url).pathname,
}));

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => {
  const { libDbModule } = await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`);
  // 성별이 있어야 열 해 흐름 리포트가 생기고 결과 페이지가 결제 구획을 그린다.
  const store = () => {
    const base = libDbModule.store();
    return {
      ...base,
      getReading: async (id: string) => {
        const reading = await base.getReading(id);
        return id.startsWith("gendered-") ? { ...reading, input: { ...reading.input, gender: "female" } } : reading;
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

afterEach(() => vi.unstubAllEnvs());

interface Support {
  glKeys: Record<string, string>;
  renderOk: (what: string, make: () => Promise<unknown>) => Promise<string>;
  countOfKey: (html: string, key: string) => number;
  withHtml: <T>(html: string, read: (document: Document) => T) => T;
}

async function loadSupport(): Promise<Support> {
  const common = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/b4-8-common.ts`);
  const dom = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/dom.ts`);
  const keys = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/keys.ts`);
  return { glKeys: keys.GL_KEYS, renderOk: common.renderOk, countOfKey: common.countOfKey, withHtml: dom.withHtml };
}

// screen 은 옛 판매 화면 번호이고 guideScreen·checkoutPath 는 구매 안내 카드의 화면 번호와 결제 화면 주소 접두다.
const PAGES = [
  { label: "결과", screen: "02", guideScreen: "03", id: "gendered-en-paywall", checkoutPath: "/result/", render: resultPageElement },
  { label: "궁합", screen: "03", guideScreen: "07", id: "en-paywall", checkoutPath: "/match/", render: matchPageElement },
] as const;

/** 스위치를 켜거나 끄고 영어 페이지를 그린다. 끈 경우에도 en 은 켜진 언어로 둔다(꺼지면 페이지가 404 다). */
async function renderEn(
  support: Support,
  page: (typeof PAGES)[number],
  input: { country: string; globalLaunch: boolean; id?: string },
): Promise<string> {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", input.globalLaunch ? "on" : "");
  const what = `영어 ${page.label} ${input.country} 스위치 ${input.globalLaunch ? "켬" : "끔"}`;
  return support.renderOk(what, () =>
    page.render({ locale: "en", country: input.country, id: input.id ?? page.id, salesOpen: input.globalLaunch }),
  );
}

/** `/checkout` 이 든 링크 주소 목록이다. 영어에서는 그 주소가 모두 404 다. */
const checkoutLinks = (support: Support, html: string): string[] =>
  support.withHtml(html, (document) =>
    Array.from(document.querySelectorAll("a[href]"))
      .map((a) => a.getAttribute("href") ?? "")
      .filter((href) => href.includes("/checkout")),
  );

const cardKey = (page: (typeof PAGES)[number], element: string): string => epicUxKey(page.guideScreen, element);

const cardButtonHref = (support: Support, html: string, page: (typeof PAGES)[number]): string | null =>
  support.withHtml(html, (document) =>
    document.querySelector(`[data-ux-key="${cardKey(page, "guide_button")}"]`)?.getAttribute("href") ?? null,
  );

describe("해외 판매 스위치를 켠 영어 결과·궁합 페이지는 구매 안내 카드를 그리고 결제 화면으로 보낸다", () => {
  for (const page of PAGES) {
    it(`US 접속 영어 ${page.label} 페이지에 안내 카드 하나와 ₩2,900 가격 줄이 있고 카드 버튼이 영어 결제 화면을 가리킨다`, async () => {
      const support = await loadSupport();
      const html = await renderEn(support, page, { country: "US", globalLaunch: true });

      expect(html.split('id="paywall"').length - 1, "결제 구획 수").toBe(0);
      expect(support.countOfKey(html, cardKey(page, "guide_card")), "안내 카드 수").toBe(1);
      expect(support.countOfKey(html, cardKey(page, "guide_price")), "카드 가격 줄 수").toBe(1);
      expect(html, "해외 판매 가격").toContain("₩2,900");
      expect(html, "옛 달러 가격").not.toContain("US$1.99");
      expect(cardButtonHref(support, html, page), "카드 버튼 주소").toBe(`/en${page.checkoutPath}${page.id}/checkout`);
    });

    it(`KR 접속 영어 ${page.label} 페이지는 국내 판매 안내 카드를 그린다`, async () => {
      const support = await loadSupport();
      const html = await renderEn(support, page, { country: "KR", globalLaunch: true });

      expect(html.split('id="paywall"').length - 1, "결제 구획 수").toBe(0);
      expect(support.countOfKey(html, cardKey(page, "guide_card")), "안내 카드 수").toBe(1);
      expect(html, "해외 판매 가격").not.toContain("₩2,900");
    });
  }

  // 결제 화면이 성별 없는 결과를 결과 화면으로 되돌려 보내므로 카드를 그리면 막힌 길이 된다.
  it("성별 없이 만든 영어 결과에는 안내 카드도 결제 화면 링크도 없다", async () => {
    const support = await loadSupport();
    const html = await renderEn(support, PAGES[0], { country: "US", globalLaunch: true, id: "en-nogender" });

    expect(support.countOfKey(html, cardKey(PAGES[0], "guide_card")), "안내 카드 수").toBe(0);
    expect(cardButtonHref(support, html, PAGES[0]), "카드 버튼 주소").toBeNull();
    expect(html, "결제 화면 링크").not.toContain("/en/result/en-nogender/checkout");
  });
});

describe("스위치를 끄거나 EU·영국 접속이면 영어 페이지는 지금처럼 안내 카드와 구매 버튼이 없다", () => {
  const CASES = [
    { country: "US", globalLaunch: false },
    { country: "DE", globalLaunch: true },
    { country: "GB", globalLaunch: true },
  ] as const;

  for (const page of PAGES) {
    for (const { country, globalLaunch } of CASES) {
      it(`${country} 스위치 ${globalLaunch ? "켬" : "끔"} 영어 ${page.label} 페이지`, async () => {
        const support = await loadSupport();
        const html = await renderEn(support, page, { country, globalLaunch });

        expect(html.split('id="paywall"').length - 1, "결제 폼 수").toBe(0);
        expect(support.countOfKey(html, cardKey(page, "guide_card")), "안내 카드 수").toBe(0);
        expect(support.countOfKey(html, support.glKeys[`${page.screen}.buy_button`] as string), "구매 버튼 수").toBe(0);
        expect(support.countOfKey(html, "ux.open_to_unlock.04.pay_button"), "결제 버튼 수").toBe(0);
        expect(checkoutLinks(support, html), "/checkout 링크").toEqual([]);
      });
    }
  }
});
