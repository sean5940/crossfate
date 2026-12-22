/** 홈과 유형 페이지(TC-009). */

import type { ReactElement } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ReadingBaseDump } from "@/test-support/reading-accuracy";

import { loadAxes, loadReadingAccuracy } from "./support/reference";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock(
  "@/node_modules/next/cache.js",
  async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule,
);
// 홈은 요청을 기다리는 `connection()` 을 부른다. 시험에는 요청이 없어 바로 끝나게 한다.
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  connection: async () => undefined,
}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

let restoreNetwork: () => void = () => undefined;
let baseDump: ReadingBaseDump;

beforeAll(async () => {
  const support = await loadReadingAccuracy();
  restoreNetwork = support.blockNetwork();
  baseDump = await support.loadBaseDump();
});

afterAll(() => restoreNetwork());

async function htmlOf(page: ReactElement): Promise<string> {
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
  const { ReactDOMServer } = await import("../../../integration_test/acceptance/open-to-unlock/support/web-modules");
  const stream = await ReactDOMServer.renderToReadableStream(await withI18nProvider("ko", page));
  await stream.allReady;
  return new Response(stream).text();
}

describe("검색에 잡히는 화면", () => {
  it("TC-reading-accuracy-fix-009 홈과 유형 페이지의 고정 문자열과 유형 페이지 주소가 바꾸기 전과 같다", async () => {
    const { default: Home } = await import("@/app/[locale]/page");
    const { default: TypePage } = await import("@/app/[locale]/type/[slug]/page");
    const { typePagePath } = await import("@/server/type-pages/type-page-content");
    const { listPublicPages } = await import("@/server/seo/public-pages");
    const { TYPE_KEYS } = await loadAxes();

    const home = await htmlOf(await Home({ params: Promise.resolve({ locale: "ko" }) }));
    expect(home, "홈 HTML").toContain("교차운세");
    const typePage = await htmlOf(await TypePage({ params: Promise.resolve({ locale: "ko", slug: "구름을-딛는-매" }) }));
    expect(typePage, "유형 페이지 HTML").toContain("구름을 딛는 매");

    expect(TYPE_KEYS, "유형 수").toHaveLength(32);
    const paths = new Set(TYPE_KEYS.map((key) => typePagePath(key)));
    expect([...paths].sort(), "유형 페이지 주소").toEqual([...baseDump.typePagePaths].sort());
    expect(paths.size, "유형 페이지 주소 수").toBe(32);
    const registered = listPublicPages().filter((page) => page.kind === "type");
    expect(registered.map((page) => page.paths.get("ko")).sort(), "공개 페이지 등록의 유형 주소").toEqual([...baseDump.typePagePaths].sort());
  });
});
