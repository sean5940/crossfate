// @vitest-environment node
/**
 * 같은 초대에 생년월일이 다른 입력을 내면 궁합이 하나 더 생기고 그 궁합으로 가는지 본다(TC-007, `baseline: green`).
 * 이 에픽 전에도 있는 심볼(`seedInviteForTest`·`submitInviteFormForTest`·`FormSubmitObservation`)만 쓴다. 작성 직후 통과한다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetEpicContext } from "../epic-20261104/support/context";
import { resetFixtureWorld } from "../epic-20261104/support/fixtures";
import { P2_INVITE, P2_PRIME_INVITE, P3_INVITE, seedP1Invite } from "./support/fixtures";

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
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(async () => {
  await resetFixtureWorld();
  resetEpicContext();
});

describe("다른 입력 제출", () => {
  it("TC-epic-20261104-i2-redo-007 같은 초대에 생년월일이 다른 입력을 내면 궁합이 하나 더 생기고 그 궁합으로 간다", async () => {
    const { submitInviteFormForTest } = await import("@/test-support/epic-20261104");
    const { inviteId } = await seedP1Invite();

    const observed = [];
    for (const values of [P2_INVITE, P2_PRIME_INVITE, P3_INVITE]) {
      observed.push(await submitInviteFormForTest({ locale: "ko", inviteId, values, store: "ok" }));
    }

    expect(observed.map((o) => o.outcome.ok), "세 제출의 outcome.ok").toEqual([true, true, true]);
    expect(observed.map((o) => o.created), "세 제출이 만든 궁합 수").toEqual([1, 1, 1]);
    const paths = observed.map((o) => (o.outcome.ok ? o.outcome.path : ""));
    for (const path of paths) expect(path, "궁합 주소").toMatch(/\/match\//);
    expect(new Set(paths).size, "서로 다른 궁합 주소 수").toBe(3);
  });
});
