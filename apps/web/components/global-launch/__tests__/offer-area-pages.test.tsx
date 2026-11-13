// @vitest-environment node
/**
 * 한국 접속(KR)과 나라 모름(null)의 한국어 결과·궁합 페이지는 글로벌 출시 스위치를 켜든 끄든 안내 자리가 같다.
 * 이 에픽 전 표시를 그대로 지키는지 보는 단위 테스트다(task V3).
 * 인수 시험 지원 파일은 루트 tsconfig 밖(react·jsdom 이 루트에 없다)이라 apps/web 의 typecheck·build 가 따라가지 못하게
 * 문자열 경로 동적 import 로만 불러온다. 서버 모듈 대체 머리는 인수 시험 offer-area.test.ts 머리와 같다.
 * 저장 결과 대체만 하나 다르다. id 가 `gendered-` 로 시작하면 성별을 넣은 결과를 돌려줘 결제 구획이 그려지는 결과를 만든다.
 *
 * 켬·끔 비교만으로는 둘 다 같은 새 마크업을 더해도 통과한다. 그래서 이 에픽 전 마크업과 견주는 단언을 따로 둔다.
 * 국내 판매에서 결제 구획(`#paywall`)이 그려지면 그것이 곧 이 에픽 전 안내 자리다. 안내 자리 Key·구매 버튼이 없고
 * 상품 이름 제목(h2)이 하나뿐이어야 한다.
 */

import { products } from "@crossfate/narrate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { matchPageElement, resultPageElement } from "@/components/global-launch/__tests__/sale-screens";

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

interface Support {
  glKeys: Record<string, string>;
  renderOk: (what: string, make: () => Promise<unknown>) => Promise<string>;
  innerHtmlWithinKey: (html: string, outerKey: string) => string | null;
  countOfKey: (html: string, key: string) => number;
  withHtml: <T>(html: string, read: (document: Document) => T) => T;
  restoreEnv: () => void;
}

let support: Support;

beforeEach(async () => {
  const common = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/b4-8-common.ts`);
  const dom = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/dom.ts`);
  const keys = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/keys.ts`);
  const switchEnv = await import(/* @vite-ignore */ `${ACCEPTANCE}global-launch/support/switch.ts`);
  switchEnv.stubGlobalLaunchEnv();
  support = {
    glKeys: keys.GL_KEYS,
    renderOk: common.renderOk,
    innerHtmlWithinKey: common.innerHtmlWithinKey,
    countOfKey: common.countOfKey,
    withHtml: dom.withHtml,
    restoreEnv: switchEnv.restoreEnv,
  };
});
afterEach(() => support.restoreEnv());

const COUNTRIES = [
  { label: "한국 접속(KR)", country: "KR" },
  { label: "나라 모름(null)", country: null },
] as const;

const PAGES = [
  { label: "결과", screen: "02", product: "luck-deep", render: resultPageElement },
  { label: "궁합", screen: "03", product: "match-deep", render: matchPageElement },
] as const;

/** 같은 페이지에서 글이 상품 이름과 같은 h2 수다. 결제 구획과 안내 자리가 함께 그려지면 2가 된다. */
const productTitleCount = (html: string, name: string): number =>
  support.withHtml(html, (document) =>
    Array.from(document.querySelectorAll("h2")).filter((h2) => (h2.textContent ?? "").trim() === name).length,
  );

// V3 은 한국 접속을 본다. 나라 모름은 스위치를 켜면 성별 없는 결과에 안내 자리가 생겨(TC-034) 아래 describe 에서 따로 본다.
describe("한국 접속 한국어 결과·궁합 페이지의 안내 자리는 글로벌 출시 스위치와 상관없다", () => {
  for (const page of PAGES) {
    for (const { label: countryLabel, country } of COUNTRIES.filter((c) => c.country === "KR")) {
      for (const id of ["offer-pages", "gendered-offer-pages"]) {
        it(`${page.label} 페이지(${id})를 ${countryLabel} 한국어로 열면 스위치를 켜든 끄든 안내 자리와 결제 구획이 같다`, async () => {
          const areaKey = support.glKeys[`${page.screen}.offer_area`] as string;
          const seen: Record<string, { area: string | null; paywall: boolean }> = {};

          for (const globalLaunch of [true, false]) {
            const what = `${page.label} ${countryLabel} 스위치 ${globalLaunch ? "켬" : "끔"}`;
            const html = await support.renderOk(what, () => page.render({ locale: "ko", country, id, salesOpen: globalLaunch }));
            seen[String(globalLaunch)] = {
              area: support.innerHtmlWithinKey(html, areaKey),
              paywall: html.includes('id="paywall"'),
            };
          }

          expect(seen["true"], "스위치 켬과 끔의 안내 자리 HTML·결제 구획 유무").toEqual(seen["false"]);
        });
      }
    }
  }
});

describe("국내 판매 한국어 페이지에 결제 구획이 있으면 이 에픽 전처럼 그것만 있다", () => {
  const CASES = [
    { page: PAGES[0], id: "gendered-offer-base" },
    { page: PAGES[1], id: "offer-base" },
  ] as const;

  for (const { page, id } of CASES) {
    for (const { label: countryLabel, country } of COUNTRIES) {
      for (const globalLaunch of [false, true]) {
        it(`${page.label} 페이지를 ${countryLabel} 한국어 스위치 ${globalLaunch ? "켬" : "끔"}으로 열면 안내 자리 없이 결제 구획 하나와 상품 이름 하나다`, async () => {
          const what = `${page.label} ${countryLabel} 스위치 ${globalLaunch ? "켬" : "끔"}`;
          const html = await support.renderOk(what, () => page.render({ locale: "ko", country, id, salesOpen: globalLaunch }));
          const name = products("ko")[page.product].name;

          // 빈 페이지끼리 통과하지 않게 결제 구획이 실제로 그려졌는지 먼저 본다.
          expect(html.split('id="paywall"').length - 1, `${what} 결제 구획 수`).toBe(1);
          expect(support.countOfKey(html, support.glKeys[`${page.screen}.offer_area`] as string), `${what} 안내 자리 수`).toBe(0);
          expect(support.countOfKey(html, support.glKeys[`${page.screen}.buy_button`] as string), `${what} 구매 버튼 수`).toBe(0);
          expect(productTitleCount(html, name), `${what} 상품 이름 제목 수`).toBe(1);
        });
      }
    }
  }
});

describe("성별 없이 만든 남의 한국어 결과는 스위치를 켠 나라 모름 접속에만 안내 자리가 있다", () => {
  // 이 에픽 전에는 결제 구획도 성별 고르기도 없던 상태다. 스위치를 켠 나라 모름만 TC-034 가 구매 버튼을 요구한다.
  const CASES = [
    { country: "KR", globalLaunch: false, expected: 0 },
    { country: "KR", globalLaunch: true, expected: 0 },
    { country: null, globalLaunch: false, expected: 0 },
    { country: null, globalLaunch: true, expected: 1 },
  ] as const;

  for (const { country, globalLaunch, expected } of CASES) {
    it(`${country ?? "나라 모름"} 스위치 ${globalLaunch ? "켬" : "끔"}이면 안내 자리가 ${expected}개다`, async () => {
      const what = `결과 ${country ?? "null"} 스위치 ${globalLaunch ? "켬" : "끔"}`;
      const html = await support.renderOk(what, () => resultPageElement({ locale: "ko", country, id: "offer-nogender", salesOpen: globalLaunch }));

      expect(html.split('id="paywall"').length - 1, `${what} 결제 구획 수`).toBe(0);
      expect(support.countOfKey(html, support.glKeys["02.offer_area"] as string), `${what} 안내 자리 수`).toBe(expected);
      expect(support.countOfKey(html, support.glKeys["02.buy_button"] as string), `${what} 구매 버튼 수`).toBe(expected);
    });
  }
});
