// @vitest-environment node
/**
 * TC-fortune-calendar-034: 나간 멤버의 궁합은 남은 모두의 화면과 산 상세에서 사라진다.
 * 멤버 A(만든 사람)·B·C·D 그룹 G 에 B 의 연 그룹 상세 구매가 있다. C 의 쿠키로 나가기를 보낸 뒤 A·B·D·C 의 쿠키로 그룹 페이지를 그린다.
 * 멤버가 아닌 브라우저(쿠키 없음)의 나가기는 403 이다.
 * 나간 C 는 B 의 구매를 산 사람이 아니라서 남은 판이 생기지 않는다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 동료 표시 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.member_label  uxkey:ux.fortune_calendar.07.deep_member  uxkey:ux.fortune_calendar.07.deep_member_label
 *   uxkey:ux.fortune_calendar.06.join_area
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { countKey, describeThrown, keyOf, textsOfKeyAll } from "./support/b11-deep-reading";
import { callGroupRoute, groupForbiddenParts, peerLabel, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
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
  { actual: fcKey("07", "member_label"), registry: "uxkey:ux.fortune_calendar.07.member_label" },
  { actual: fcKey("07", "deep_member"), registry: "uxkey:ux.fortune_calendar.07.deep_member" },
  { actual: fcKey("07", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.07.deep_member_label" },
  { actual: fcKey("06", "join_area"), registry: "uxkey:ux.fortune_calendar.06.join_area" },
] as const;

it("TC-fortune-calendar-034 나간 멤버의 궁합은 남은 모두의 화면과 산 상세에서 사라진다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual({ memberLabel3: GROUP_PAGE_MESSAGES_KO.memberLabel(3) }, { memberLabel3: peerLabel(3) });

  const built = await settle(() => buildPeriodForbidden("B 기준 C 상세", groupForbiddenParts({ viewer: "B", peers: ["C"], year: 2027, alsoVisible: [{ viewer: "B", peers: ["A", "D"] }] })));
  expect(built.ok, `B 기준 C 금지 목록 조각이 하나 이상: ${built.ok ? "" : describeThrown(built.thrown)}`).toBe(true);
  if (!built.ok) return;

  const world = setupGroupWorld(watch, { members: ["A", "B", "C", "D"], purchases: [purchaseSeed("group-deep", "opened")] });
  const reply = await callGroupRoute("groups-leave", world.groupId, sessionOf("C"));
  expect(reply.status, `C 의 나가기 상태 (던짐: ${reply.thrown ?? "없음"})`).toBe(200);
  expect(reply.json, "C 의 나가기 응답").toEqual({ status: "left", groupDeleted: false });
  expect(await world.groups.countMembers(world.groupId), "나간 뒤 멤버 수").toBe(3);
  expect(await world.persons.person("r-c"), "C 의 결과는 그대로").not.toBeNull();

  const remaining = [
    { key: "A", peers: [peerLabel(2), peerLabel(4)] },
    { key: "B", peers: [peerLabel(1), peerLabel(4)] },
    { key: "D", peers: [peerLabel(1), peerLabel(2)] },
  ] as const;
  for (const { key, peers } of remaining) {
    const rendered = await renderGroup(sessionOf(key), world.groupId);
    expect(textsOfKeyAll(rendered.html, keyOf("07", "member_label")), `${key} 의 간단판 동료 표시 (렌더 던짐: ${describeThrown(rendered.thrown)})`).toEqual(peers);
    expect(leakedIn(built.value, rendered.html), `${key} 화면의 B 기준 C 금지 조각`).toEqual([]);
    if (key === "B") {
      expect(textsOfKeyAll(rendered.html, keyOf("07", "deep_member_label")), "B 의 연 상세 동료 표시").toEqual([peerLabel(1), peerLabel(4)]);
    }
  }

  const forC = await renderGroup(sessionOf("C"), world.groupId);
  expect(countKey(forC.html, keyOf("06", "join_area")), `나간 C 의 브라우저가 보는 06.join_area (렌더 던짐: ${describeThrown(forC.thrown)})`).toBe(1);
  expect(await world.groups.listKeptPanels("r-c"), "나간 C 의 남은 판").toEqual([]);

  const strangerWorld = setupGroupWorld(watch, { members: ["A", "B", "C", "D"], purchases: [purchaseSeed("group-deep", "opened")] });
  const stranger = await callGroupRoute("groups-leave", strangerWorld.groupId, sessionOf());
  expect(stranger.status, `멤버가 아닌 브라우저의 나가기 (던짐: ${stranger.thrown ?? "없음"})`).toBe(403);
  expect(await strangerWorld.groups.countMembers(strangerWorld.groupId), "멤버가 아닌 브라우저의 나가기 뒤 멤버 수").toBe(4);
});
