// @vitest-environment node
/**
 * TC-ko-omikuji-2026-11-i2-redo-001: 사이트맵에 든 모든 주소의 응답이 200 이고 noindex 가 없으며 대표 주소가 자기 주소다.
 *
 * 사이트맵은 `buildSitemap()` 을 `sitemapXmlFromEntries` 로 XML 로 만들어 `sitemapLocs` 로 읽는다.
 * 주소마다 그 페이지 metadata 를 머리로 옮긴 응답(`support/response-view.ts`)을 `checkSitemapUrl` 에 넣는다.
 * 네트워크를 쓰지 않는다. 판정 함수가 스텁인 동안은 `<loc>` 수 단언에서 red 다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkSitemapUrl, sitemapLocs, sitemapXmlFromEntries, type UrlIndexProblem } from "@/server/seo/indexability";

import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";

import { ORIGIN, stubOpsEnv } from "./support/constants";
import { pageView } from "./support/response-view";

vi.setConfig({ testTimeout: 180_000 });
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

beforeEach(() => {
  stubOpsEnv();
  setRequestHost(ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

function describeProblems(problems: readonly UrlIndexProblem[]): string[] {
  return problems.map((p) => `${p.url} ${p.reason}`);
}

describe("사이트맵 주소의 응답", () => {
  it("TC-ko-omikuji-2026-11-i2-redo-001 사이트맵에 든 모든 주소의 응답이 200 이고 noindex 가 없으며 대표 주소가 자기 주소다", async () => {
    const { buildSitemap } = await import("@/server/seo/sitemap-entries");
    const xml = sitemapXmlFromEntries(buildSitemap());
    const locs = sitemapLocs(xml);

    expect(locs.length, "사이트맵 <loc> 수").toBeGreaterThan(0);
    expect(locs.filter((url) => !url.startsWith(ORIGIN)), "운영 주소로 시작하지 않는 <loc>").toEqual([]);

    const problems: UrlIndexProblem[] = [];
    for (const url of locs) {
      problems.push(...checkSitemapUrl(url, await pageView(url)));
    }
    expect(describeProblems(problems), "checkSitemapUrl 문제(url reason)").toEqual([]);

    const omikuji = locs.find((url) => new URL(url).pathname === "/omikuji");
    if (omikuji !== undefined) {
      expect(describeProblems(checkSitemapUrl(omikuji, await pageView(omikuji))), "/omikuji 판정").toEqual([]);
    }
  });
});
