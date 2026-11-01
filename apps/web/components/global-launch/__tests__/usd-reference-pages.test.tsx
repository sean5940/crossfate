// @vitest-environment node
/**
 * 해외 원화 판매(2,900원)의 달러 참고 표시를 결과·궁합 페이지 전체에서 본다(2026-11-01 사용자 결정).
 *
 * - 영어 화면의 해외 판매: 화면에 나온 ₩2,900 은 모두 달러 참고("About US$2, charged as ₩2,900")와 붙어 있거나
 *   결제 직전 환산 고지("Your card is charged ₩2,900 (Korean won)") 안에 있다. 가격 줄·고정 바·안내 자리·궁합 안내 줄 어느 곳에서도
 *   원화만 홀로 보이거나 달러만 홀로 보이지 않는다.
 * - 한국어 화면의 해외 판매: 원화 표시 그대로이고 달러가 없으며 한국어 환산 고지가 하나 있다.
 * - 국내 판매(KR 접속·영어판 스위치 끔)와 판매 불가(해외 결제 꺼짐·EU·영국): 달러도 환산 고지도 없다. 이 PR 전 화면 그대로다.
 *
 * 대체 머리는 en-paywall-pages.test.tsx 와 같다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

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

const CHARGE_NOTICE_KEY = 'data-ux-key="ux.global_launch.04.charge_notice"';
const EN_WITH_REFERENCE = "US$2, charged as ₩2,900";
const EN_CHARGE_NOTICE = "Your card is charged ₩2,900 (Korean won).";
const KO_CHARGE_NOTICE = "결제 금액은 원화 2,900원입니다.";

const PAGES = [
  { label: "결과", id: "gendered-usd-reference", render: resultPageElement },
  { label: "궁합", id: "usd-reference", render: matchPageElement },
] as const;

async function renderPage(
  page: (typeof PAGES)[number],
  input: { locale: "en" | "ko"; country: string; globalLaunch?: boolean; overseasSales?: boolean },
): Promise<string> {
  const { renderOk } = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/b4-8-common.ts`);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", input.globalLaunch === false ? "" : "on");
  const what = `${input.locale} ${page.label} ${input.country}`;
  return renderOk(what, () =>
    page.render({
      locale: input.locale,
      country: input.country,
      id: page.id,
      globalLaunch: input.globalLaunch ?? true,
      overseasSales: input.overseasSales ?? true,
    }),
  ) as Promise<string>;
}

const count = (html: string, needle: string): number => html.split(needle).length - 1;

describe("영어 화면 해외 판매는 모든 가격 노출 지점에 달러 참고와 원화 청구가 함께 있다", () => {
  for (const page of PAGES) {
    it(`US 접속 영어 ${page.label} 페이지`, async () => {
      const html = await renderPage(page, { locale: "en", country: "US" });

      const won = count(html, "₩2,900");
      const withReference = count(html, EN_WITH_REFERENCE);
      const inNotice = count(html, EN_CHARGE_NOTICE);
      // 가격 줄·고정 바·안내 자리(·결과 페이지는 궁합 안내 줄)가 모두 달러 참고를 붙인다.
      expect(withReference, "달러 참고가 붙은 가격 수").toBeGreaterThanOrEqual(3);
      expect(inNotice, "결제 직전 환산 고지 수").toBe(1);
      expect(count(html, CHARGE_NOTICE_KEY), "환산 고지 Key 수").toBe(1);
      // 원화만 홀로 나온 가격이 없다.
      expect(won, "₩2,900 이 나온 수 = 달러 참고와 붙은 수 + 고지 안의 수").toBe(withReference + inNotice);
      // 달러만 홀로 나온 가격이 없다. 달러는 언제나 청구 원화와 붙는다.
      expect(count(html, "US$"), "달러 표시 수").toBe(withReference);
      expect(html, "옛 달러 청구 가격").not.toContain("US$1.99");
      expect(html, "국내 가격").not.toContain("₩1,000");
    });
  }
});

describe("한국어 화면 해외 판매는 원화 표시 그대로이고 한국어 환산 고지가 하나 있다", () => {
  for (const page of PAGES) {
    it(`US 접속 한국어 ${page.label} 페이지`, async () => {
      const html = await renderPage(page, { locale: "ko", country: "US" });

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
      it(`${c.label} ${page.label} 페이지`, async () => {
        const html = await renderPage(page, c);

        expect(html, "달러 표시").not.toContain("US$");
        expect(html, "해외 원화 가격(영어)").not.toContain("₩2,900");
        expect(html, "해외 원화 가격(한국어)").not.toContain("2,900원");
        expect(count(html, CHARGE_NOTICE_KEY), "환산 고지 Key 수").toBe(0);
        expect(html, "영어 환산 고지").not.toContain("Korean won");
      });
    }
  }
});
