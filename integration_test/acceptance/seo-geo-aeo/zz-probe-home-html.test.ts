// @vitest-environment node
// 임시 탐침: 표지를 끈 한국어 홈 HTML 을 파일로 쓴다. 커밋하지 않는다.
import { writeFileSync } from "node:fs";

import { expect, it, vi } from "vitest";

import { ENV_OPS, PROD_ORIGIN } from "./support/constants";
import { renderUrl } from "./support/page-call";
import { setRequestHost } from "./support/request-host";
import { stubEnvs } from "./support/tc-helpers";

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async () => (await import("./fixtures/private-pages")).seoStoreModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/server/seo/release", () => ({ isIndexingReleased: () => false, SEO_INDEXING_ENV: "SEO_GEO_AEO_INDEXING" }));

it("표지를 끈 한국어 홈 HTML 을 쓴다", async () => {
  stubEnvs({ ...ENV_OPS, NEXT_PUBLIC_SITE_URL: PROD_ORIGIN });
  setRequestHost(PROD_ORIGIN);
  const page = await renderUrl(`${PROD_ORIGIN}/`);
  expect(page.html).not.toBeNull();
  const html = (page.html ?? "").replace(/></g, ">\n<");
  writeFileSync(`${process.cwd()}/.planning/probe-home-ko.html`, html);
});
