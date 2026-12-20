// @vitest-environment node
/**
 * TC-fortune-calendar-072: 혼자인 그룹에는 구매 버튼 대신 초대 권유가 보인다.
 * 만든 사람 A 만 있는 그룹 G 와 멤버 A·B 그룹 G1 에서 B 가 나간 뒤를 A 의 쿠키로 그린다. 혼자인 때의 그룹 상세 결제 시작은 solo_group 오류다.
 * 한 사람이 들어온 뒤 다시 그리면 사지 않은 표시 안에 구매 버튼이 보인다.
 * 스텁 위에서는 구매 버튼이 없는 것이 저절로 통과한다.
 * 그래서 혼자인 그룹 안내와 초대 링크가 있다는 단언을 구매 버튼이 없다는 단언보다 앞에 둔다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.solo_notice  uxkey:ux.fortune_calendar.07.invite_link  uxkey:ux.fortune_calendar.07.buy_button
 *   uxkey:ux.fortune_calendar.07.deep_area  uxkey:ux.fortune_calendar.07.deep_title
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { countKey, deepAreaOf, describeThrown, keyOf, startDeps, textOfKey } from "./support/b11-deep-reading";
import { GROUP_NOW, callGroupRoute, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { GROUP_IDS } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";
import { countingRequester } from "./support/stubs";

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
  { actual: fcKey("07", "solo_notice"), registry: "uxkey:ux.fortune_calendar.07.solo_notice" },
  { actual: fcKey("07", "invite_link"), registry: "uxkey:ux.fortune_calendar.07.invite_link" },
  { actual: fcKey("07", "buy_button"), registry: "uxkey:ux.fortune_calendar.07.buy_button" },
  { actual: fcKey("07", "deep_area"), registry: "uxkey:ux.fortune_calendar.07.deep_area" },
  { actual: fcKey("07", "deep_title"), registry: "uxkey:ux.fortune_calendar.07.deep_title" },
] as const;

const BUY_LABEL = periodDeepMessagesKo("group-deep", "2027", true).notBought.buyButton;

it("TC-fortune-calendar-072 혼자인 그룹에는 구매 버튼 대신 초대 권유가 보인다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);

  // 만든 사람 혼자인 그룹 G.
  const solo = setupGroupWorld(watch, { members: ["A"] });
  const first = await renderGroup(sessionOf("A"), solo.groupId);
  expect(countKey(first.html, keyOf("07", "solo_notice")), `혼자인 G 의 07.solo_notice (렌더 던짐: ${describeThrown(first.thrown)})`).toBe(1);
  expect(countKey(first.html, keyOf("07", "invite_link")), "혼자인 G 의 07.invite_link").toBe(1);
  expect(countKey(first.html, keyOf("07", "buy_button")), "혼자인 G 의 07.buy_button").toBe(0);
  expect(countKey(first.html, keyOf("07", "deep_area")), "혼자인 G 의 07.deep_area").toBe(0);

  // 혼자인 때의 결제 시작은 solo_group 오류이고 결제 요청이 없다.
  const requester = countingRequester();
  const started = await settle(() =>
    startPeriodPurchase({ product: "group-deep", subjectId: solo.groupId, locale: "ko" }, cookieHeaderOf(sessionOf("A")), {
      ...startDeps(solo.purchases, GROUP_NOW, requester.requester),
      groups: solo.groups,
      owners: { ownedResultIds: async () => ["r-a"] },
    }),
  );
  expect(started.ok ? started.value : { thrown: describeThrown(started.thrown) }, "혼자인 때의 결제 시작").toEqual({ status: "error", code: "solo_group" });
  expect(requester.calls, "혼자인 때의 결제 요청").toHaveLength(0);

  // 한 사람이 들어온 뒤에는 사지 않은 표시 안에 구매 버튼이 있다.
  const added = await solo.groups.addMember({ groupId: solo.groupId, resultId: "r-b", requestId: "join-72", now: GROUP_NOW });
  expect(added.result, "한 사람을 들어오게 한 결과").toBe("added");
  const joined = await renderGroup(sessionOf("A"), solo.groupId);
  const area = deepAreaOf(joined.html, "07", CANONICAL_GROUP_PAGE.deepTitle ?? "");
  expect(area?.keys ?? [], `들어온 뒤 A 의 07.deep_area 안 Key (렌더 던짐: ${describeThrown(joined.thrown)})`).toContain(keyOf("07", "buy_button"));
  expect(textOfKey(joined.html, keyOf("07", "buy_button")), "들어온 뒤 구매 버튼 글자").toBe(BUY_LABEL);

  // G1 에서 B 가 나가면 A 만 남아 다시 혼자인 그룹이다.
  const pair = setupGroupWorld(watch, { groupId: GROUP_IDS.G1, members: ["A", "B"] });
  const left = await callGroupRoute("groups-leave", pair.groupId, sessionOf("B"));
  expect(left.status, `B 의 나가기 (던짐: ${left.thrown ?? "없음"})`).toBe(200);
  const alone = await renderGroup(sessionOf("A"), pair.groupId);
  expect(countKey(alone.html, keyOf("07", "solo_notice")), `B 가 나간 G1 의 07.solo_notice (렌더 던짐: ${describeThrown(alone.thrown)})`).toBe(1);
  expect(countKey(alone.html, keyOf("07", "invite_link")), "B 가 나간 G1 의 07.invite_link").toBe(1);
  expect(countKey(alone.html, keyOf("07", "buy_button")), "B 가 나간 G1 의 07.buy_button").toBe(0);
  expect(countKey(alone.html, keyOf("07", "deep_area")), "B 가 나간 G1 의 07.deep_area").toBe(0);
});
