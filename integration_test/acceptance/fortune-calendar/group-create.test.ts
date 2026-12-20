// @vitest-environment node
/**
 * 결과를 가진 브라우저만 그룹을 만들고 그룹 주소와 초대 링크를 받는지 본다. TC-fortune-calendar-027.
 * `POST /api/groups` 를 (가) 결과 `r-a` 의 소유 쿠키 (나) 쿠키 없음 (다) 다른 결과 `r-b` 의 소유 쿠키로 보낸 뒤
 * 결과 페이지 `r-a` 를 (가)·(나) 브라우저로 그린다. 기준 시각은 2027-02-01 10:00:00 KST 다.
 *
 * Key 는 화면 명세 05 의 레지스트리와 먼저 맞춰 본다. 화면 문구는 UXDR-0007 2절 표를 쓰는 028 이 맡고 이 시험은 문구 상수를 쓰지 않는다.
 *   uxkey:ux.fortune_calendar.05.group_area  uxkey:ux.fortune_calendar.05.create_button
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { ownershipCookieHeader } from "@/server/groups/__tests__/fixtures";

import { sessionP } from "../open-to-unlock/support/sessions";
import { registryKey } from "./support/b07-page";
import { countKey, describeThrown } from "./support/b11-deep-reading";
import { postCreateGroup, prepareGroupWorld, renderResultFor } from "./support/b14-groups";
import { expectKeysEqualRegistry } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));

afterEach(resetFortuneCalendar);

const KEY_PAIRS = [
  { actual: fcKey("05", "group_area"), registry: "uxkey:ux.fortune_calendar.05.group_area" },
  { actual: fcKey("05", "create_button"), registry: "uxkey:ux.fortune_calendar.05.create_button" },
] as const;
const GROUP_AREA = registryKey(KEY_PAIRS[0].registry);
const CREATE_BUTTON = registryKey(KEY_PAIRS[1].registry);

const BODY = { resultId: "r-a", requestId: "q1", locale: "ko" };

describe("그룹 만들기", () => {
  it("TC-fortune-calendar-027 결과 소유 브라우저만 그룹을 만들고 그룹 주소와 초대 링크를 받는다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);

    const { groups } = prepareGroupWorld();
    const ownerCookie = await settle(() => ownershipCookieHeader(["r-a"]));
    const otherCookie = await settle(() => ownershipCookieHeader(["r-b"]));
    expect(ownerCookie.ok, `소유 쿠키를 만들지 못했다: ${ownerCookie.ok ? "" : describeThrown(ownerCookie.thrown)}`).toBe(true);
    expect(otherCookie.ok, `다른 결과의 소유 쿠키를 만들지 못했다: ${otherCookie.ok ? "" : describeThrown(otherCookie.thrown)}`).toBe(true);

    // (가) 결과 소유 쿠키: 그룹이 만들어지고 만든 사람이 멤버 1번이다.
    const created = await postCreateGroup(BODY, ownerCookie.ok ? ownerCookie.value : null);
    const groupPath = typeof created.json?.groupPath === "string" ? created.json.groupPath : "";
    const invitePath = typeof created.json?.invitePath === "string" ? created.json.invitePath : "";
    const groupId = groupPath.split("/")[3] ?? "";
    const found = await settle(() => groups.findGroup(groupId));
    const members = await settle(() => groups.listMembers(groupId));
    expect(
      {
        http: created.status,
        status: created.json?.status,
        groupPathShape: /^\/ko\/group\/[a-z0-9]{10}$/.test(groupPath),
        invitePathIsJoin: groupPath !== "" && invitePath === `${groupPath}/join`,
        creator: found.ok ? (found.value?.creatorResultId ?? null) : describeThrown(found.thrown),
        members: members.ok ? members.value.map((member) => [member.resultId, member.memberNo]) : describeThrown(members.thrown),
      },
      "(가) 소유 쿠키로 만들기",
    ).toEqual({ http: 200, status: "created", groupPathShape: true, invitePathIsJoin: true, creator: "r-a", members: [["r-a", 1]] });

    // (나) 쿠키 없음과 (다) 다른 결과의 쿠키: 막히고 그룹이 늘지 않는다.
    const withoutCookie = await postCreateGroup({ ...BODY, requestId: "q2" }, null);
    const withOtherCookie = await postCreateGroup({ ...BODY, requestId: "q3" }, otherCookie.ok ? otherCookie.value : null);
    const groupsOfA = await settle(() => groups.listGroupsOfResult("r-a"));
    const groupsOfB = await settle(() => groups.listGroupsOfResult("r-b"));
    expect(
      {
        withoutCookie: withoutCookie.status,
        withOtherCookie: withOtherCookie.status,
        groupsOfA: groupsOfA.ok ? groupsOfA.value.length : describeThrown(groupsOfA.thrown),
        groupsOfB: groupsOfB.ok ? groupsOfB.value.length : describeThrown(groupsOfB.thrown),
      },
      "(나)(다) 막힌 만들기",
    ).toEqual({ withoutCookie: 403, withOtherCookie: 403, groupsOfA: 1, groupsOfB: 0 });

    // 결과 페이지: 소유 쿠키가 있는 브라우저에만 그룹 자리가 있다.
    const ownerPage = await renderResultFor("r-a", sessionP(["r-a"]));
    const strangerPage = await renderResultFor("r-a", sessionP([]));
    expect(
      {
        owner: { area: countKey(ownerPage.html, GROUP_AREA), button: countKey(ownerPage.html, CREATE_BUTTON) },
        stranger: { area: countKey(strangerPage.html, GROUP_AREA) },
      },
      "결과 페이지의 그룹 자리",
    ).toEqual({ owner: { area: 1, button: 1 }, stranger: { area: 0 } });
  });
});
