// @vitest-environment node
/**
 * 한국 접속(KR)과 나라 모름(null)의 한국어 결과·궁합 페이지는 글로벌 출시 스위치를 켜든 끄든 안내 자리가 같다.
 * 이 에픽 전 표시를 그대로 지키는지 보는 단위 테스트다(task V3).
 * 인수 시험 지원 파일은 루트 tsconfig 밖(react·jsdom 이 루트에 없다)이라 apps/web 의 typecheck·build 가 따라가지 못하게
 * 문자열 경로 동적 import 로만 불러온다. 서버 모듈 대체 머리는 인수 시험 offer-area.test.ts 머리와 같다.
 * 빈 값끼리 같아서 통과하는 일을 막으려고 안내 자리가 비어 있지 않고 구매 버튼이 하나 있다는 짝 단언을 함께 둔다.
 */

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
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import(/* @vite-ignore */ `${ACCEPTANCE}open-to-unlock/support/page-env.ts`)).libDbModule,
}));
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
  countInsideKey: (html: string, outerKey: string, innerKey: string) => number | null;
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
    innerHtmlWithinKey: common.innerHtmlWithinKey,
    countInsideKey: common.countInsideKey,
    restoreEnv: switchEnv.restoreEnv,
  };
});
afterEach(() => support.restoreEnv());

const COUNTRIES = [
  { label: "한국 접속(KR)", country: "KR" },
  { label: "나라 모름(null)", country: null },
] as const;

const PAGES = [
  { label: "결과", screen: "02", render: resultPageElement },
  { label: "궁합", screen: "03", render: matchPageElement },
] as const;

describe("한국어 결과·궁합 페이지의 안내 자리는 글로벌 출시 스위치와 상관없다", () => {
  for (const page of PAGES) {
    for (const { label: countryLabel, country } of COUNTRIES) {
      it(`${page.label} 페이지를 ${countryLabel} 한국어로 열면 스위치를 켜든 끄든 안내 자리 HTML 이 글자 그대로 같다`, async () => {
        const areaKey = support.glKeys[`${page.screen}.offer_area`] as string;
        const buyKey = support.glKeys[`${page.screen}.buy_button`] as string;
        const areaHtml: Record<string, string> = {};

        for (const globalLaunch of [true, false]) {
          const what = `${page.label} ${countryLabel} 스위치 ${globalLaunch ? "켬" : "끔"}`;
          const html = await support.renderOk(what, () => page.render({ locale: "ko", country, id: "offer-pages", globalLaunch }));
          const area = support.innerHtmlWithinKey(html, areaKey);
          expect(area, `${what} 안내 자리`).not.toBeNull();
          expect((area ?? "").length, `${what} 안내 자리 HTML 길이`).toBeGreaterThan(0);
          expect(support.countInsideKey(html, areaKey, buyKey), `${what} 구매 버튼 수`).toBe(1);
          areaHtml[String(globalLaunch)] = area ?? "";
        }

        expect(areaHtml["true"], "스위치 켬과 끔의 안내 자리 HTML").toBe(areaHtml["false"]);
      });
    }
  }
});
