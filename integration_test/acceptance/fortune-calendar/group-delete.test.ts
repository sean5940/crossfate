// @vitest-environment node
/**
 * TC-fortune-calendar-035: 만든 사람이 지운 그룹은 누구에게나 그룹 없음만 보이고 행이 남지 않는다.
 * 멤버 A(만든 사람)·B·C 그룹 G 를 메모리 저장소와 `sqliteD1()` 위 D1 저장소 두 가지로 돈다.
 * B 의 지우기는 403 이고 행이 그대로다. A 의 지우기는 200 이고 deleted 다.
 * 지운 뒤 A·B·C 쿠키와 쿠키 없는 브라우저로 그룹 주소와 초대 링크를 그리면 여덟 응답 모두 그룹 없음 문구뿐이다.
 * 스텁 위에서는 멤버 화면 요소가 없는 것이 저절로 통과한다.
 * 그래서 지우기 전 A 가 07.group_page 를 본다는 대조군을 저장소마다 가장 먼저 단언한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 그룹 없음 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.group_page  uxkey:ux.fortune_calendar.07.delete_button  uxkey:ux.fortune_calendar.07.no_group_notice
 *   uxkey:ux.fortune_calendar.06.no_group_notice  uxkey:ux.fortune_calendar.07.member_card  uxkey:ux.fortune_calendar.07.overall_score
 *   uxkey:ux.fortune_calendar.07.self_label  uxkey:ux.fortune_calendar.06.join_form
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";

import { CANONICAL_GROUP_PAGE, CANONICAL_JOIN, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countKey, describeThrown, keyOf, textsOfKeyAll } from "./support/b11-deep-reading";
import { callGroupRoute, groupSeed, groupViewOf, memberViewOf, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { d1GroupWorld, rowCount } from "./support/b18-group-d1";
import { htmlToText } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useGroups } from "./support/module-mocks";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

vi.setConfig({ testTimeout: 120_000 });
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
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/b09-week-page")).libDbFortuneModule }));

let watch: DeepReadWatch;

beforeEach(() => {
  watch = watchDeepReads();
});

afterEach(() => {
  watch.restore();
  resetFortuneCalendar();
});

const KEY_PAIRS = [
  { actual: fcKey("07", "group_page"), registry: "uxkey:ux.fortune_calendar.07.group_page" },
  { actual: fcKey("07", "delete_button"), registry: "uxkey:ux.fortune_calendar.07.delete_button" },
  { actual: fcKey("07", "no_group_notice"), registry: "uxkey:ux.fortune_calendar.07.no_group_notice" },
  { actual: fcKey("06", "no_group_notice"), registry: "uxkey:ux.fortune_calendar.06.no_group_notice" },
  { actual: fcKey("07", "member_card"), registry: "uxkey:ux.fortune_calendar.07.member_card" },
  { actual: fcKey("07", "overall_score"), registry: "uxkey:ux.fortune_calendar.07.overall_score" },
  { actual: fcKey("07", "self_label"), registry: "uxkey:ux.fortune_calendar.07.self_label" },
  { actual: fcKey("06", "join_form"), registry: "uxkey:ux.fortune_calendar.06.join_form" },
] as const;

const NO_GROUP = "이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.";
const GONE_ELEMENTS = [
  ["07", "member_card"],
  ["07", "overall_score"],
  ["07", "self_label"],
  ["06", "join_form"],
] as const;

it("TC-fortune-calendar-035 만든 사람이 지운 그룹은 누구에게나 그룹 없음만 보이고 행이 남지 않는다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual(textOnly(JOIN_MESSAGES_KO), CANONICAL_JOIN);
  expectMessagesEqual({ noGroup: GROUP_PAGE_MESSAGES_KO.noGroup, joinNoGroup: JOIN_MESSAGES_KO.noGroup }, { noGroup: NO_GROUP, joinNoGroup: NO_GROUP });

  for (const kind of ["memory", "d1"] as const) {
    const world = setupGroupWorld(watch, { members: ["A", "B", "C"] });
    const d1 = kind === "d1" ? await d1GroupWorld(groupSeed({ members: ["A", "B", "C"] })) : null;
    if (d1 !== null) useGroups(d1.store);
    const store = d1?.store ?? world.groups;
    const groupId = world.groupId;
    const label = `[${kind}]`;

    // 대조군: 지우기 전 A 는 07.group_page 를 본다.
    const before = await renderGroup(sessionOf("A"), groupId);
    expect(countKey(before.html, keyOf("07", "group_page")), `${label} 지우기 전 A 의 07.group_page (렌더 던짐: ${describeThrown(before.thrown)})`).toBe(1);

    const forB = await renderGroup(sessionOf("B"), groupId);
    expect(countKey(forB.html, keyOf("07", "delete_button")), `${label} B 의 지우기 버튼`).toBe(0);
    const viewB = memberViewOf(await groupViewOf(sessionOf("B"), groupId));
    expect(viewB?.isCreatorMember ?? "member 뷰 아님", `${label} B 뷰의 isCreatorMember`).toBe(false);
    const deleteByB = await callGroupRoute("groups-delete", groupId, sessionOf("B"));
    expect(deleteByB.status, `${label} B 의 지우기 (던짐: ${deleteByB.thrown ?? "없음"})`).toBe(403);
    expect(await store.findGroup(groupId), `${label} B 의 지우기 뒤 그룹 행`).not.toBeNull();

    const deleteByA = await callGroupRoute("groups-delete", groupId, sessionOf("A"));
    expect(deleteByA.status, `${label} A 의 지우기 (던짐: ${deleteByA.thrown ?? "없음"})`).toBe(200);
    expect(deleteByA.json, `${label} A 의 지우기 응답`).toEqual({ status: "deleted" });

    const browsers = [
      ["A", sessionOf("A")],
      ["B", sessionOf("B")],
      ["C", sessionOf("C")],
      ["쿠키 없음", sessionOf()],
    ] as const;
    for (const [name, session] of browsers) {
      for (const [where, extra] of [["그룹 주소", {}], ["초대 링크", { name: "group-join-page" as const }]] as const) {
        const rendered = await renderGroup(session, groupId, extra);
        const notices = [...textsOfKeyAll(rendered.html, keyOf("07", "no_group_notice")), ...textsOfKeyAll(rendered.html, keyOf("06", "no_group_notice"))];
        expect(notices, `${label} ${name} ${where}의 그룹 없음 문구 (렌더 던짐: ${describeThrown(rendered.thrown)})`).toEqual([NO_GROUP]);
        for (const [screen, element] of GONE_ELEMENTS) {
          expect(countKey(rendered.html, keyOf(screen, element)), `${label} ${name} ${where}의 ${screen}.${element}`).toBe(0);
        }
        expect(htmlToText(rendered.html), `${label} ${name} ${where}의 동료 글자`).not.toContain("동료 ");
      }
    }

    expect(await store.findGroup(groupId), `${label} 지운 뒤 그룹 행`).toBeNull();
    expect(await store.listMembers(groupId), `${label} 지운 뒤 멤버 행`).toEqual([]);
    if (d1 !== null) {
      expect(await rowCount(d1.raw, "work_groups", "id", groupId), "work_groups 의 G 행 수").toBe(0);
      expect(await rowCount(d1.raw, "work_group_members", "group_id", groupId), "work_group_members 의 G 행 수").toBe(0);
    }
  }
});
