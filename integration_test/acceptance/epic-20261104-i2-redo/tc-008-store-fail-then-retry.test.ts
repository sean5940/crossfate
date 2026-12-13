// @vitest-environment node
/**
 * 저장소 쓰기가 실패하면 궁합이 없고 되살린 뒤 같은 값으로 다시 내면 하나 생기는지 본다(TC-008, `baseline: green`).
 * `FormStoreMode` `'fail'` 은 그 제출 동안 저장소 쓰기가 throw 한다(epic-20261104 TC-027 과 같다). 작성 직후 통과한다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetEpicContext } from "../epic-20261104/support/context";
import { resetFixtureWorld } from "../epic-20261104/support/fixtures";
import { P2_INVITE, seedP1Invite } from "./support/fixtures";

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

describe("저장소 실패 뒤 다시 제출", () => {
  it("TC-epic-20261104-i2-redo-008 저장소 쓰기가 실패하면 궁합이 없고 되살린 뒤 같은 값으로 다시 내면 하나 생긴다", async () => {
    const { submitInviteFormForTest } = await import("@/test-support/epic-20261104");
    const { inviteId } = await seedP1Invite();

    const failed = await submitInviteFormForTest({ locale: "ko", inviteId, values: P2_INVITE, store: "fail" });
    expect(failed.outcome.ok, "저장소 실패 제출의 outcome.ok").toBe(false);
    const kinds = failed.outcome.ok ? [] : failed.outcome.errors.map((error) => error.kind);
    expect(kinds, "저장소 실패 제출의 오류 종류").toContain("store");
    expect(failed.created, "저장소 실패 제출이 만든 궁합 수").toBe(0);

    const retried = await submitInviteFormForTest({ locale: "ko", inviteId, values: P2_INVITE, store: "ok" });
    expect(retried.outcome.ok, "되살린 뒤 제출의 outcome.ok").toBe(true);
    expect(retried.created, "되살린 뒤 제출이 만든 궁합 수").toBe(1);
    expect(retried.outcome.ok ? retried.outcome.path : "", "되살린 뒤 궁합 주소").toMatch(/\/match\//);
  });
});
