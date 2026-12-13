// @vitest-environment node
/**
 * integration TC(005·007·008·010)가 기대는 시험 실행 환경을 본다. 이름 앞머리는 `env:` 다.
 * 시험 도움을 import 할 수 있는지, 시험 D1 이 `matches` 표를 가지는지, 자식 실행이 쓸 앞 에픽 경로가 있는지 본다.
 */

import { describe, expect, it, vi } from "vitest";

import { priorPaths } from "./support/child-run";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 60_000 });

describe("시험 실행 환경(integration)", () => {
  it("env: 앞 에픽 시험 도움과 이 에픽 시험 도움을 import 할 수 있다", async () => {
    const prior = await import("@/test-support/epic-20261104");
    const redo = await import("@/test-support/epic-20261104-i2-redo");
    const submission = await import("@/lib/invite/submission");
    expect({
      submitInviteFormForTest: typeof prior.submitInviteFormForTest,
      seedInviteForTest: typeof prior.seedInviteForTest,
      seedPurchaseForTest: typeof prior.seedPurchaseForTest,
      inviteMatchCountForTest: typeof redo.inviteMatchCountForTest,
      inviteInputKey: typeof submission.inviteInputKey,
    }).toEqual({
      submitInviteFormForTest: "function",
      seedInviteForTest: "function",
      seedPurchaseForTest: "function",
      inviteMatchCountForTest: "function",
      inviteInputKey: "function",
    });
  });

  it("env: 시험 D1 에 matches 표가 있고 빈 초대의 궁합 행 수가 0 이다", async () => {
    const { resetFixtureDb } = await import("@/test-support/epic-20261104");
    const { inviteMatchCountForTest } = await import("@/test-support/epic-20261104-i2-redo");
    const db = resetFixtureDb();
    const table = await db.prepare("select name from sqlite_master where type = 'table' and name = 'matches'").first<{ name: string }>();
    expect(table?.name).toBe("matches");
    expect(await inviteMatchCountForTest("no-such-invite")).toBe(0);
  });

  it("env: 자식 실행이 쓸 앞 에픽 인수 시험 경로가 끝 / 를 달고 있고 이 에픽 경로를 고르지 않는다", () => {
    const paths = priorPaths(["epic-20261104", "epic-20261115-2", "seo-geo-aeo"]);
    expect(paths).toContain("test/acceptance/epic-20261104/");
    expect(paths.every((path) => path.endsWith("/") && !path.includes("epic-20261104-i2-redo"))).toBe(true);
  });
});
