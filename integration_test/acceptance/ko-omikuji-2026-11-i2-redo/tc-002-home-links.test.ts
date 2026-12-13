// @vitest-environment node
/**
 * TC-ko-omikuji-2026-11-i2-redo-002: 한국어 첫 화면이 링크하는 같은 사이트 경로마다 사이트맵에 있거나 noindex 인 것 가운데 정확히 하나만 참이다.
 *
 * 첫 화면은 시험 안에서 렌더한다(`support/home.ts`). 사이트맵 주소 집합은 TC-001 과 같은 방법으로 만든다.
 * 경로마다 그 페이지 metadata 를 머리로 옮긴 응답으로 `hasNoindex` 를 구하고 `classifyLink` 에 넣는다.
 *
 * 등록표 밖 경로에 단 noindex 의 꼴(`index: false, follow: true`)은 이 증분이 새로 다는 경로에만 본다.
 * 그 목록은 TASK-0a 확인 1 표다(`support/constants.ts` 의 `NOINDEX_TARGET_PATHS`). 이미 noindex 인 경로는 ADR-0064 2.1 이 고치지 않는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NOINDEX_ROBOTS, classifyLink, extractSameSiteLinks, hasNoindex, sitemapLocs, sitemapXmlFromEntries } from "@/server/seo/indexability";

import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";

import { NOINDEX_TARGET_PATHS, ORIGIN, stubOpsEnv } from "./support/constants";
import { renderHomeDocument } from "./support/home";
import { pageMetadata, pageView } from "./support/response-view";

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
vi.mock("@/server/home/reading-count", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getHomeReadingCount: async () => null,
}));

beforeEach(() => {
  stubOpsEnv();
  setRequestHost(ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRequestHost();
});

describe("첫 화면 링크의 색인 상태", () => {
  it("TC-ko-omikuji-2026-11-i2-redo-002 한국어 첫 화면이 링크하는 같은 사이트 경로마다 사이트맵에 있거나 noindex 인 것 가운데 정확히 하나만 참이다", async () => {
    const html = await renderHomeDocument();
    const links = extractSameSiteLinks(html, ORIGIN);

    expect(links.length, "첫 화면에서 뽑은 같은 사이트 경로 수").toBeGreaterThan(0);
    expect(links, "오늘의 운세 입구 링크 대상").toContain("/omikuji");

    const { buildSitemap } = await import("@/server/seo/sitemap-entries");
    const sitemapUrls = new Set(sitemapLocs(sitemapXmlFromEntries(buildSitemap())));

    const wrong: string[] = [];
    for (const path of links) {
      const noindex = hasNoindex(await pageView(ORIGIN + path));
      const state = classifyLink(path, sitemapUrls, ORIGIN, noindex);
      if (state !== "in_sitemap" && state !== "noindex") wrong.push(`${path} ${state}`);
    }
    expect(wrong, "판정이 both·neither 인 경로").toEqual([]);

    for (const path of NOINDEX_TARGET_PATHS) {
      const { status, meta } = await pageMetadata(ORIGIN + path);
      expect(status, `${path} 페이지 상태`).toBe(200);
      expect(meta.robots, `${path} robots metadata`).toEqual({ index: false, follow: true });
      expect(meta.robots, `${path} robots metadata 와 NOINDEX_ROBOTS`).toEqual(NOINDEX_ROBOTS);
    }
  });
});
