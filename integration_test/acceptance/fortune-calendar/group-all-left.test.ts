// @vitest-environment node
/**
 * TC-fortune-calendar-071: 동료가 0명이 된 상세 자리에 동료가 모두 떠났다는 문구가 보인다.
 * (가) B 가 연 2027 그룹 상세가 있는 그룹을 A 가 지우고 A·C 의 결과도 지운다. B 의 쿠키로 결과 페이지를 그리면 09.kept_area 에 모두 떠났다는 문구뿐이다.
 * (나) A·C 가 G2 에서 나가면 B 의 그룹 페이지 상세 자리에 07.all_left_notice 만 있고 getGroupDeepView 가 all_left 를 낸다.
 * 스텁 위에서는 동료 카드가 없는 것이 저절로 통과한다.
 * 그래서 남은 판과 상세 자리가 있고 그 안에 모두 떠났다는 문구가 있다는 단언을 동료 카드가 없다는 단언보다 앞에 둔다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 문구는 UXDR-0007·UXDR-0008 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.09.kept_area  uxkey:ux.fortune_calendar.09.all_left_notice  uxkey:ux.fortune_calendar.09.deep_member
 *   uxkey:ux.fortune_calendar.09.axis_score  uxkey:ux.fortune_calendar.09.work_tips  uxkey:ux.fortune_calendar.09.open_button
 *   uxkey:ux.fortune_calendar.07.deep_area  uxkey:ux.fortune_calendar.07.all_left_notice  uxkey:ux.fortune_calendar.07.deep_member
 *   uxkey:ux.fortune_calendar.07.tips_area  uxkey:ux.fortune_calendar.07.buy_button  uxkey:ux.fortune_calendar.07.open_button
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO, KEPT_PANEL_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { getGroupDeepView } from "@/server/groups/group-deep-view";
import { onResultDeleted } from "@/server/groups/on-result-deleted";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countKey, deepAreaOf, describeThrown, keyOf, textsOfKeyAll } from "./support/b11-deep-reading";
import { GROUP_NOW, callGroupRoute, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { deletedWorld, resultPageOf } from "./support/b20-kept";
import { GROUP_IDS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, usePersons } from "./support/module-mocks";
import { settle } from "./support/observe";
import { purchaseSeed } from "./support/purchases";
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
  { actual: fcKey("09", "kept_area"), registry: "uxkey:ux.fortune_calendar.09.kept_area" },
  { actual: fcKey("09", "all_left_notice"), registry: "uxkey:ux.fortune_calendar.09.all_left_notice" },
  { actual: fcKey("09", "deep_member"), registry: "uxkey:ux.fortune_calendar.09.deep_member" },
  { actual: fcKey("09", "axis_score"), registry: "uxkey:ux.fortune_calendar.09.axis_score" },
  { actual: fcKey("09", "work_tips"), registry: "uxkey:ux.fortune_calendar.09.work_tips" },
  { actual: fcKey("09", "open_button"), registry: "uxkey:ux.fortune_calendar.09.open_button" },
  { actual: fcKey("07", "deep_area"), registry: "uxkey:ux.fortune_calendar.07.deep_area" },
  { actual: fcKey("07", "all_left_notice"), registry: "uxkey:ux.fortune_calendar.07.all_left_notice" },
  { actual: fcKey("07", "deep_member"), registry: "uxkey:ux.fortune_calendar.07.deep_member" },
  { actual: fcKey("07", "tips_area"), registry: "uxkey:ux.fortune_calendar.07.tips_area" },
  { actual: fcKey("07", "buy_button"), registry: "uxkey:ux.fortune_calendar.07.buy_button" },
  { actual: fcKey("07", "open_button"), registry: "uxkey:ux.fortune_calendar.07.open_button" },
] as const;

const KEPT_ALL_LEFT = "동료가 모두 떠나 보여 줄 궁합이 없어요.";

it("TC-fortune-calendar-071 동료가 0명이 된 상세 자리에 동료가 모두 떠났다는 문구가 보인다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual({ keptAllLeft: KEPT_PANEL_MESSAGES_KO.allLeft }, { keptAllLeft: KEPT_ALL_LEFT });

  // (가) 산 상세가 있는 그룹이 지워지고 A·C 의 결과도 지워진다.
  const kept = await deletedWorld(watch, { record: false });
  expect(kept.deleteReply.status, `(가) A 의 지우기 (던짐: ${kept.deleteReply.thrown ?? "없음"})`).toBe(200);
  usePersons(groupPersonSource({ missing: ["r-a", "r-c"] }));
  await settle(() => onResultDeleted("r-a", { groups: kept.world.groups }));
  await settle(() => onResultDeleted("r-c", { groups: kept.world.groups }));
  const keptPage = await resultPageOf(sessionOf("B"), "r-b");
  expect(countKey(keptPage.html, keyOf("09", "kept_area")), `(가) B 결과 페이지의 09.kept_area (렌더 던짐: ${describeThrown(keptPage.thrown)})`).toBe(1);
  expect(textsOfKeyAll(keptPage.html, keyOf("09", "all_left_notice")), "(가) 09.all_left_notice").toEqual([KEPT_ALL_LEFT]);
  for (const element of ["deep_member", "axis_score", "work_tips", "open_button"]) {
    expect(countKey(keptPage.html, keyOf("09", element)), `(가) 09.${element}`).toBe(0);
  }

  // (나) 그룹 G2 에서 A·C 가 나가 B 만 남는다.
  const bought = purchaseSeed("group-deep", "opened", { subjectId: GROUP_IDS.G2 });
  const world = setupGroupWorld(watch, { groupId: GROUP_IDS.G2, members: ["A", "B", "C"], purchases: [bought] });
  for (const key of ["A", "C"] as const) {
    const left = await callGroupRoute("groups-leave", world.groupId, sessionOf(key));
    expect(left.status, `(나) ${key} 의 나가기 (던짐: ${left.thrown ?? "없음"})`).toBe(200);
  }
  const page = await renderGroup(sessionOf("B"), world.groupId);
  const area = deepAreaOf(page.html, "07", CANONICAL_GROUP_PAGE.deepTitle ?? "");
  expect(area?.keys ?? [], `(나) B 의 07.deep_area 안 Key (렌더 던짐: ${describeThrown(page.thrown)})`).toContain(keyOf("07", "all_left_notice"));
  expect(textsOfKeyAll(page.html, keyOf("07", "all_left_notice")), "(나) 07.all_left_notice").toEqual([CANONICAL_GROUP_PAGE.allLeft]);
  for (const element of ["deep_member", "tips_area", "buy_button", "open_button"]) {
    expect(countKey(page.html, keyOf("07", element)), `(나) 07.${element}`).toBe(0);
  }
  const deepView = await settle(() => getGroupDeepView({ groupId: world.groupId, viewerResultId: "r-b", now: GROUP_NOW, peerCount: 0 }));
  expect(deepView.ok ? deepView.value : { thrown: describeThrown(deepView.thrown) }, "(나) getGroupDeepView").toEqual({ kind: "all_left" });
});
