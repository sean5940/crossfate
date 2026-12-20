// @vitest-environment node
/**
 * TC-fortune-calendar-036: 결과를 지운 멤버는 그룹에서 빠지고 만든 사람이면 그룹이 남는다.
 * 멤버 A(만든 사람)·B·C 그룹 G 에서 C 의 결과를 지우고 `onResultDeleted('r-c')` 를 부른다. 사람 출처는 그 뒤 `r-c` 에 null 을 낸다.
 * 이어서 A 의 결과를 같은 방법으로 지운다. 따로 `onResultDeleted` 를 부르지 않고 사람 출처만 null 로 바꾼 경우도 그린다(볼 때 거르기).
 * 지우기 전 A 의 화면에 동료 3 카드가 보인다는 대조군을 가장 먼저 단언한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 혼자인 그룹 안내 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.member_label  uxkey:ux.fortune_calendar.07.delete_button  uxkey:ux.fortune_calendar.07.solo_notice
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { onResultDeleted } from "@/server/groups/on-result-deleted";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countKey, describeThrown, keyOf, textsOfKeyAll } from "./support/b11-deep-reading";
import { callGroupRoute, groupViewOf, memberViewOf, peerLabel, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, usePersons } from "./support/module-mocks";
import { settle } from "./support/observe";
import { groupPersonSource } from "./support/groups";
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
  { actual: fcKey("07", "member_label"), registry: "uxkey:ux.fortune_calendar.07.member_label" },
  { actual: fcKey("07", "delete_button"), registry: "uxkey:ux.fortune_calendar.07.delete_button" },
  { actual: fcKey("07", "solo_notice"), registry: "uxkey:ux.fortune_calendar.07.solo_notice" },
] as const;

it("TC-fortune-calendar-036 결과를 지운 멤버는 그룹에서 빠지고 만든 사람이면 그룹이 남는다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual({ memberLabel3: GROUP_PAGE_MESSAGES_KO.memberLabel(3) }, { memberLabel3: peerLabel(3) });

  const world = setupGroupWorld(watch, { members: ["A", "B", "C"] });
  const groupId = world.groupId;

  // 대조군: 지우기 전 A 의 화면에는 동료 2·3 카드가 있다.
  const before = await renderGroup(sessionOf("A"), groupId);
  expect(textsOfKeyAll(before.html, keyOf("07", "member_label")), `지우기 전 A 의 간단판 동료 표시 (렌더 던짐: ${describeThrown(before.thrown)})`).toEqual([peerLabel(2), peerLabel(3)]);

  // C 의 결과를 지운다.
  usePersons(groupPersonSource({ missing: ["r-c"] }));
  await settle(() => onResultDeleted("r-c", { groups: world.groups }));
  expect(await world.groups.countMembers(groupId), "C 를 지운 뒤 멤버 수").toBe(2);
  for (const key of ["A", "B"] as const) {
    const rendered = await renderGroup(sessionOf(key), groupId);
    const expected = key === "A" ? [peerLabel(2)] : [peerLabel(1)];
    expect(textsOfKeyAll(rendered.html, keyOf("07", "member_label")), `C 를 지운 뒤 ${key} 의 간단판 동료 표시`).toEqual(expected);
  }

  // 이어서 A(만든 사람)의 결과를 같은 방법으로 지운다.
  usePersons(groupPersonSource({ missing: ["r-c", "r-a"] }));
  await settle(() => onResultDeleted("r-a", { groups: world.groups }));
  expect(await world.groups.countMembers(groupId), "A 를 지운 뒤 멤버 수").toBe(1);
  expect(await world.groups.findGroup(groupId), "A 를 지운 뒤에도 남는 그룹 행").not.toBeNull();
  const lastB = await renderGroup(sessionOf("B"), groupId);
  expect(countKey(lastB.html, keyOf("07", "delete_button")), "혼자 남은 B 의 지우기 버튼").toBe(0);
  expect(countKey(lastB.html, keyOf("07", "solo_notice")), "혼자 남은 B 의 혼자인 그룹 안내").toBe(1);
  const deleteByB = await callGroupRoute("groups-delete", groupId, sessionOf("B"));
  expect(deleteByB.status, `혼자 남은 B 의 지우기 (던짐: ${deleteByB.thrown ?? "없음"})`).toBe(403);

  // 따로 onResultDeleted 를 부르지 않고 사람 출처만 null 로 바꾼 경우다.
  const filtered = setupGroupWorld(watch, { members: ["A", "B", "C"], missing: ["r-c"] });
  for (const key of ["A", "B"] as const) {
    const rendered = await renderGroup(sessionOf(key), filtered.groupId);
    const expected = key === "A" ? [peerLabel(2)] : [peerLabel(1)];
    expect(textsOfKeyAll(rendered.html, keyOf("07", "member_label")), `훅 없이 사람 출처만 지운 ${key} 의 간단판 동료 표시`).toEqual(expected);
  }
  const viewA = memberViewOf(await groupViewOf(sessionOf("A"), filtered.groupId));
  expect(viewA?.peers.map((peer) => peer.memberNo) ?? "member 뷰 아님", "훅 없이 사람 출처만 지운 A 뷰의 동료").toEqual([2]);
});
