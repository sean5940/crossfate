/** 홈과 유형 페이지(TC-007). 화면용 모듈 대체가 재생성 계산에 섞이지 않게 파일을 나눴다. */

import type { ReactElement } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { CalendarBaseDump } from "@/test-support/reading-calendar";

import { loadReadingAccuracy, loadReadingCalendar } from "./support/calendar";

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
let dump: CalendarBaseDump;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  dump = await (await loadReadingCalendar()).loadCalendarBaseDump();
});

afterAll(() => restoreNetwork());

async function htmlOf(page: ReactElement): Promise<string> {
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
  const { ReactDOMServer } = await import("../../../integration_test/acceptance/open-to-unlock/support/web-modules");
  const stream = await ReactDOMServer.renderToReadableStream(await withI18nProvider("ko", page));
  await stream.allReady;
  return new Response(stream).text();
}

describe("배포 첫 화면과 유형 페이지", () => {
  it("TC-reading-accuracy-calendar-007 배포 첫 화면에 서비스 이름이, 유형 페이지에 유형 이름이 보이고 유형 페이지 주소 목록이 바꾸기 전과 같다", async () => {
    const { default: Home } = await import("@/app/[locale]/page");
    const { default: TypePage } = await import("@/app/[locale]/type/[slug]/page");
    const { listPublicPages } = await import("@/server/seo/public-pages");

    const home = await htmlOf(await Home({ params: Promise.resolve({ locale: "ko" }) }));
    expect(home, "홈 HTML").toContain("교차운세");
    const typePage = await htmlOf(await TypePage({ params: Promise.resolve({ locale: "ko", slug: "구름을-딛는-매" }) }));
    expect(typePage, "유형 페이지 HTML").toContain("구름을 딛는 매");

    const registered = listPublicPages().filter((page) => page.kind === "type");
    expect(registered.map((page) => page.paths.get("ko")).sort(), "유형 페이지 주소").toEqual([...dump.typePagePaths].sort());
  });
});
