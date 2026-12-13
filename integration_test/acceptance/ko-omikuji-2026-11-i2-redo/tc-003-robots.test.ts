// @vitest-environment node
/**
 * TC-ko-omikuji-2026-11-i2-redo-003: robots.txt 가 사이트맵 줄 하나와 켜진 언어마다 세 비공개 경로 막기를 두고
 * 사이트맵에 비공개 주소가 없으며 개인 결과 페이지가 noindex 다.
 *
 * robots.txt 는 `buildRobots()` 를 `robotsTxtFromRules` 로 글로 펼쳐 `parseRobotsTxt` 로 읽는다.
 * 개인 결과 페이지는 seo-geo-aeo 의 시드 저장소(`fixtures/private-pages.ts`)에 든 고정 결과 id 로 metadata 를 얻는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkRobots, hasNoindex, parseRobotsTxt, robotsTxtFromRules, sitemapLocs, sitemapXmlFromEntries } from "@/server/seo/indexability";

import { SEED_RESULT_ID, resetSeoStore } from "../seo-geo-aeo/fixtures/private-pages";
import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";

import { ORIGIN, PRIVATE_SEGMENTS, SITEMAP_URL, stubOpsEnv } from "./support/constants";
import { pageView } from "./support/response-view";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../seo-geo-aeo/support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("../seo-geo-aeo/fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);

beforeEach(() => {
  stubOpsEnv();
  setRequestHost(ORIGIN);
  resetSeoStore();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

describe("robots.txt 와 비공개 주소", () => {
  it("TC-ko-omikuji-2026-11-i2-redo-003 robots.txt 가 사이트맵 줄 하나와 켜진 언어마다 세 비공개 경로 막기를 두고 사이트맵에 비공개 주소가 없으며 개인 결과 페이지가 noindex 다", async () => {
    const { buildRobots, privateDisallowPaths } = await import("@/server/seo/robots-rules");
    const robots = parseRobotsTxt(robotsTxtFromRules(buildRobots()));

    expect(robots.sitemapLines, "Sitemap 줄").toEqual([SITEMAP_URL]);
    for (const prefix of ["", "/en"]) {
      for (const segment of PRIVATE_SEGMENTS) {
        expect(robots.disallowForStar, `User-agent: * 의 Disallow 에 ${prefix}/${segment}/`).toContain(`${prefix}/${segment}/`);
      }
    }

    const { buildSitemap } = await import("@/server/seo/sitemap-entries");
    const locs = sitemapLocs(sitemapXmlFromEntries(buildSitemap()));
    const problems = checkRobots(robots, SITEMAP_URL, privateDisallowPaths(), locs);
    expect(problems.map((p) => `${p.url} ${p.reason}`), "checkRobots 문제(url reason)").toEqual([]);

    const result = await pageView(`${ORIGIN}/result/${SEED_RESULT_ID}`);
    expect(result.status, "개인 결과 페이지 상태").toBe(200);
    expect(hasNoindex(result), "개인 결과 페이지 noindex").toBe(true);
  });
});
