// @vitest-environment node
/**
 * 그룹 화면을 통째로 그려 보이는 초대 주소에 group 표지가 있는지 본다. TC-global-reach-10k-012 의 그룹 화면 쪽이다.
 * 상자는 동료가 없을 때와 있을 때 다른 자리에서 그려진다. 화면이 두 자리 모두에 `surface` 를 넘겼는지 가른다.
 * 링크의 `href` 는 보지 않는다. 표지 없는 주소라는 기대는 TC-fortune-calendar-037 이 지킨다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { textOfKey } from "../../../integration_test/acceptance/fortune-calendar/support/b07-page";
import { GROUP_NOW, prepareGroupWorld, renderGroupPage } from "../../../integration_test/acceptance/fortune-calendar/support/b14-groups";
import { GROUP_CREATED_AT, GROUP_IDS } from "../../../integration_test/acceptance/fortune-calendar/support/groups";
import { resetFortuneCalendar } from "../../../integration_test/acceptance/fortune-calendar/support/module-mocks";
import { sessionP } from "../../../integration_test/acceptance/open-to-unlock/support/sessions";
import { markersOf } from "./support/share-url";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (o) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).nowSourceModuleOf(await o<object>()));
vi.mock("@/server/fortune-calendar/release", async (o) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).releaseModuleOf(await o<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (o) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).personSourceModuleOf(await o<object>()));
vi.mock("@/server/purchases/purchase-store", async (o) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).purchaseStoreModuleOf(await o<object>()));
vi.mock("@/server/groups/group-store", async (o) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).groupStoreModuleOf(await o<object>()));
vi.mock("@/server/metrics/weekly-views", async (o) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).weeklyViewsModuleOf(await o<object>()));
vi.mock("@/server/groups/result-creator", async (o) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).resultCreatorModuleOf(await o<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (o) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).paymentRequesterModuleOf(await o<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({
  ...(await o<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (o) => ({
  ...(await o<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));

afterEach(resetFortuneCalendar);

const INVITE_LINK = "ux.fortune_calendar.07.invite_link";

describe("그룹 화면의 초대 주소", () => {
  it("TC-global-reach-10k-012 그룹 화면에 보이는 초대 주소에 동료가 없을 때도 있을 때도 group 표지가 하나 있다", async () => {
    const groupId = GROUP_IDS.G;
    const { groups } = prepareGroupWorld({
      groups: [{ id: groupId, creatorResultId: "r-a", createdAt: GROUP_CREATED_AT, nextMemberNo: 2 }],
      members: [{ groupId, resultId: "r-a", memberNo: 1, joinedAt: GROUP_CREATED_AT }],
    });
    const shown = async (what: string): Promise<void> => {
      const text = textOfKey((await renderGroupPage(groupId, sessionP(["r-a"]))).html, INVITE_LINK) ?? "";
      expect(text, `${what} 보이는 초대 주소`).toContain(`/group/${groupId}/join`);
      expect.soft(markersOf(text.trim()), `${what} 초대 주소의 표지(${text})`).toEqual(["group"]);
    };

    await shown("동료가 없을 때");
    expect((await groups.addMember({ groupId, resultId: "r-b", requestId: "j1", now: GROUP_NOW })).result, "한 사람 추가").toBe("added");
    await shown("동료가 있을 때");
  });
});
