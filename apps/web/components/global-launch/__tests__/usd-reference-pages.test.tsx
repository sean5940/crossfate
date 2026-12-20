// @vitest-environment node
/**
 * 해외 원화 판매(2,900원)의 달러 참고 표시를 결과·궁합 페이지 전체에서 본다(2026-11-01 사용자 결정).
 *
 * - 영어 화면의 해외 판매: 화면에 나온 ₩2,900 은 모두 달러 참고("About US$2, charged as ₩2,900")와 붙어 있거나
 *   결제 직전 환산 고지("Your card is charged ₩2,900 (Korean won)") 안에 있다. 가격 줄·고정 바·안내 자리·궁합 안내 줄 어느 곳에서도
 *   원화만 홀로 보이거나 달러만 홀로 보이지 않는다. 가격 줄은 안내 카드와 결제 화면에, 환산 고지는 결제 화면에 있다(ADR-0029).
 * - 한국어 화면의 해외 판매: 원화 표시 그대로이고 달러가 없으며 한국어 환산 고지가 하나 있다.
 * - 국내 판매(KR 접속·영어판 스위치 끔)와 판매 불가(해외 결제 꺼짐·EU·영국): 달러도 환산 고지도 없다. 이 PR 전 화면 그대로다.
 *
 * 대체 머리는 en-paywall-pages.test.tsx 와 같다.
 */

import { isValidElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { matchPageElement, resultPageElement } from "@/components/global-launch/__tests__/sale-screens";
import { StickyBuyBar } from "@/components/premium/StickyBuyBar";
import { checkoutPageElement } from "@/test-support/epic-20261104/checkout";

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

const CHARGE_NOTICE_KEY = 'data-ux-key="ux.global_launch.04.charge_notice"';
const EN_WITH_REFERENCE = "US$2, charged as ₩2,900";
const EN_CHARGE_NOTICE = "Your card is charged ₩2,900 (Korean won).";
const KO_CHARGE_NOTICE = "결제 금액은 원화 2,900원입니다.";

const PAGES = [
  { label: "결과", id: "gendered-usd-reference", product: "luck-deep", render: resultPageElement },
  { label: "궁합", id: "usd-reference", product: "match-deep", render: matchPageElement },
] as const;

type Input = { locale: "en" | "ko"; country: string; globalLaunch?: boolean; overseasSales?: boolean };

async function renderPage(page: (typeof PAGES)[number], input: Input): Promise<string> {
  const { renderOk } = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/b4-8-common.ts`);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", input.globalLaunch === false ? "" : "on");
  const what = `${input.locale} ${page.label} ${input.country}`;
  return renderOk(what, () =>
    page.render({
      locale: input.locale,
      country: input.country,
      id: page.id,
      salesOpen: input.globalLaunch ?? true,
      overseasSales: input.overseasSales ?? true,
    }),
  ) as Promise<string>;
}

/** 페이지와 같은 판매 문맥으로 그 상품의 결제 화면을 그린다. 판매 문맥은 직전 페이지 렌더가 정해 둔 값이다. */
async function renderCheckout(page: (typeof PAGES)[number], input: Input): Promise<string> {
  const { renderOk } = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/b4-8-common.ts`);
  return renderOk(`${input.locale} ${page.label} ${input.country} 결제 화면`, () =>
    checkoutPageElement({ product: page.product, subjectId: page.id, locale: input.locale }),
  ) as Promise<string>;
}

/** 렌더 트리에서 고정 구매 막대의 상품·가격 줄을 읽는다. 막대는 IntersectionObserver 가 없으면 HTML 에 안 나온다. */
function findStickyLine(node: unknown): string | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const line = findStickyLine(child);
      if (line !== null) return line;
    }
    return null;
  }
  if (!isValidElement(node)) return null;
  const props = node.props as Record<string, unknown>;
  if (node.type === StickyBuyBar && typeof props.productLine === "string") return props.productLine;
  for (const value of Object.values(props)) {
    const line = findStickyLine(value);
    if (line !== null) return line;
  }
  return null;
}

const count = (html: string, needle: string): number => html.split(needle).length - 1;

describe("영어 화면 해외 판매는 모든 가격 노출 지점에 달러 참고와 원화 청구가 함께 있다", () => {
  for (const page of PAGES) {
    it(`US 접속 영어 ${page.label} 페이지의 안내 카드 가격 줄은 달러 참고와 청구 원화가 붙어 있다`, async () => {
      const html = await renderPage(page, { locale: "en", country: "US" });

      const won = count(html, "₩2,900");
      const withReference = count(html, EN_WITH_REFERENCE);
      // 가격을 보이는 안내 카드 가격 줄이 달러 참고를 붙인다. 환산 고지는 결제 화면으로 옮겨 갔다.
      expect(withReference, "달러 참고가 붙은 가격 수").toBeGreaterThanOrEqual(1);
      expect(count(html, CHARGE_NOTICE_KEY), "환산 고지 Key 수").toBe(0);
      // 원화만 홀로 나온 가격이 없다.
      expect(won, "₩2,900 이 나온 수 = 달러 참고와 붙은 수").toBe(withReference);
      // 달러만 홀로 나온 가격이 없다. 달러는 언제나 청구 원화와 붙는다.
      expect(count(html, "US$"), "달러 표시 수").toBe(withReference);
      expect(html, "옛 달러 청구 가격").not.toContain("US$1.99");
      expect(html, "국내 가격").not.toContain("₩1,000");
    });

    it(`US 접속 영어 ${page.label} 페이지의 고정 구매 막대 가격 줄은 달러 참고와 청구 원화가 붙어 있다`, async () => {
      vi.stubEnv("ENABLED_LOCALES", "ko,en");
      vi.stubEnv("GLOBAL_LAUNCH", "on");
      const element = await page.render({ locale: "en", country: "US", id: page.id, salesOpen: true, overseasSales: true });

      expect(findStickyLine(element), "고정 구매 막대 가격 줄").toContain(EN_WITH_REFERENCE);
    });

    it(`US 접속 영어 ${page.label} 결제 화면은 가격 줄에 달러 참고를 붙이고 결제 직전 환산 고지가 하나 있다`, async () => {
      const input: Input = { locale: "en", country: "US" };
      await renderPage(page, input);
      const html = await renderCheckout(page, input);

      const won = count(html, "₩2,900");
      const withReference = count(html, EN_WITH_REFERENCE);
      const inNotice = count(html, EN_CHARGE_NOTICE);
      expect(withReference, "달러 참고가 붙은 가격 수").toBeGreaterThanOrEqual(1);
      expect(inNotice, "결제 직전 환산 고지 수").toBe(1);
      expect(count(html, CHARGE_NOTICE_KEY), "환산 고지 Key 수").toBe(1);
      expect(won, "₩2,900 이 나온 수 = 달러 참고와 붙은 수 + 고지 안의 수").toBe(withReference + inNotice);
      expect(count(html, "US$"), "달러 표시 수").toBe(withReference);
      expect(html, "옛 달러 청구 가격").not.toContain("US$1.99");
      expect(html, "국내 가격").not.toContain("₩1,000");
    });
  }
});

describe("한국어 화면 해외 판매는 원화 표시 그대로이고 한국어 환산 고지가 하나 있다", () => {
  for (const page of PAGES) {
    it(`US 접속 한국어 ${page.label} 페이지는 원화 표시 그대로이고 달러가 없다`, async () => {
      const html = await renderPage(page, { locale: "ko", country: "US" });

      expect(html, "해외 원화 가격").toContain("2,900원");
      expect(html, "달러 표시").not.toContain("US$");
      expect(count(html, CHARGE_NOTICE_KEY), "환산 고지 Key 수").toBe(0);
    });

    it(`US 접속 한국어 ${page.label} 결제 화면에 한국어 환산 고지가 하나 있다`, async () => {
      const input: Input = { locale: "ko", country: "US" };
      await renderPage(page, input);
      const html = await renderCheckout(page, input);

      expect(html, "해외 원화 가격").toContain("2,900원");
      expect(html, "달러 표시").not.toContain("US$");
      expect(count(html, KO_CHARGE_NOTICE), "한국어 환산 고지 수").toBe(1);
      expect(count(html, CHARGE_NOTICE_KEY), "환산 고지 Key 수").toBe(1);
    });
  }
});

describe("국내 판매와 판매 불가 화면에는 달러와 환산 고지가 없다", () => {
  const CASES = [
    { label: "KR 접속 영어(국내 판매)", locale: "en", country: "KR" },
    { label: "KR 접속 한국어(국내 판매)", locale: "ko", country: "KR" },
    { label: "영어판 스위치를 끈 US 접속 한국어(국내 판매)", locale: "ko", country: "US", globalLaunch: false },
    { label: "해외 결제를 끈 US 접속 한국어(국내 판매)", locale: "ko", country: "US", overseasSales: false },
    { label: "해외 결제를 끈 US 접속 영어(판매 불가)", locale: "en", country: "US", overseasSales: false },
    { label: "DE 접속 영어(판매 불가)", locale: "en", country: "DE" },
    { label: "GB 접속 한국어(판매 불가)", locale: "ko", country: "GB" },
  ] as const;

  for (const page of PAGES) {
    for (const c of CASES) {
      it(`${c.label} ${page.label} 페이지와 결제 화면`, async () => {
        const pageHtml = await renderPage(page, c);
        const checkoutHtml = await renderCheckout(page, c);

        for (const [where, html] of [["페이지", pageHtml], ["결제 화면", checkoutHtml]] as const) {
          expect(html, `${where} 달러 표시`).not.toContain("US$");
          expect(html, `${where} 해외 원화 가격(영어)`).not.toContain("₩2,900");
          expect(html, `${where} 해외 원화 가격(한국어)`).not.toContain("2,900원");
          expect(count(html, CHARGE_NOTICE_KEY), `${where} 환산 고지 Key 수`).toBe(0);
          expect(html, `${where} 영어 환산 고지`).not.toContain("Korean won");
        }
      });
    }
  }
});
