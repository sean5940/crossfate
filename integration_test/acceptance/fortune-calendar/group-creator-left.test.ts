// @vitest-environment node
/**
 * TC-fortune-calendar-063: 만든 사람이 나간 그룹은 남은 멤버끼리 남고 아무도 지우지 못한다.
 * 멤버 A(만든 사람)·B·C 그룹 G 에서 A 의 쿠키로 나가기를 보낸다. B·C 의 쿠키로 그룹 페이지를 그린 뒤 A·B·C 의 쿠키로 지우기를 보낸다.
 * 나가기 전 B 의 화면에 동료 1 카드가 보인다는 대조군을 가장 먼저 단언한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 동료 표시 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.member_card  uxkey:ux.fortune_calendar.07.member_label  uxkey:ux.fortune_calendar.07.delete_button
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countKey, describeThrown, keyOf, textsOfKeyAll } from "./support/b11-deep-reading";
import { callGroupRoute, groupViewOf, memberViewOf, peerLabel, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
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
  { actual: fcKey("07", "member_card"), registry: "uxkey:ux.fortune_calendar.07.member_card" },
  { actual: fcKey("07", "member_label"), registry: "uxkey:ux.fortune_calendar.07.member_label" },
  { actual: fcKey("07", "delete_button"), registry: "uxkey:ux.fortune_calendar.07.delete_button" },
] as const;

it("TC-fortune-calendar-063 만든 사람이 나간 그룹은 남은 멤버끼리 남고 아무도 지우지 못한다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual({ memberLabel1: GROUP_PAGE_MESSAGES_KO.memberLabel(1) }, { memberLabel1: peerLabel(1) });

  const world = setupGroupWorld(watch, { members: ["A", "B", "C"], creator: "A" });
  const groupId = world.groupId;

  // 대조군: 나가기 전 B 의 화면에는 동료 1·3 카드가 있다.
  const before = await renderGroup(sessionOf("B"), groupId);
  expect(textsOfKeyAll(before.html, keyOf("07", "member_label")), `나가기 전 B 의 간단판 동료 표시 (렌더 던짐: ${describeThrown(before.thrown)})`).toEqual([peerLabel(1), peerLabel(3)]);

  const left = await callGroupRoute("groups-leave", groupId, sessionOf("A"));
  expect(left.status, `A 의 나가기 상태 (던짐: ${left.thrown ?? "없음"})`).toBe(200);
  expect(left.json?.groupDeleted, "A 의 나가기 응답 groupDeleted").toBe(false);
  expect(await world.groups.countMembers(groupId), "A 가 나간 뒤 멤버 수").toBe(2);
  expect((await world.groups.findGroup(groupId))?.creatorResultId, "A 가 나간 뒤 만든 사람").toBe("r-a");

  for (const [key, expected] of [["B", [peerLabel(3)]], ["C", [peerLabel(2)]]] as const) {
    const rendered = await renderGroup(sessionOf(key), groupId);
    expect(countKey(rendered.html, keyOf("07", "member_card")), `${key} 의 간단판 카드 수`).toBe(1);
    expect(textsOfKeyAll(rendered.html, keyOf("07", "member_label")), `${key} 의 간단판 동료 표시`).toEqual(expected);
    expect(countKey(rendered.html, keyOf("07", "delete_button")), `${key} 의 지우기 버튼`).toBe(0);
    const view = memberViewOf(await groupViewOf(sessionOf(key), groupId));
    expect(view?.isCreatorMember ?? "member 뷰 아님", `${key} 뷰의 isCreatorMember`).toBe(false);
  }

  for (const key of ["A", "B", "C"] as const) {
    const reply = await callGroupRoute("groups-delete", groupId, sessionOf(key));
    expect(reply.status, `${key} 의 지우기 (던짐: ${reply.thrown ?? "없음"})`).toBe(403);
  }
  expect(await world.groups.findGroup(groupId), "지우기 요청 셋 뒤 그룹 행").not.toBeNull();
  expect(await world.groups.countMembers(groupId), "지우기 요청 셋 뒤 멤버 수").toBe(2);
});
