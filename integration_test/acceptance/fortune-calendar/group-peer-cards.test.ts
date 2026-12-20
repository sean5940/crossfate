// @vitest-environment node
/**
 * TC-fortune-calendar-031: 멤버마다 자기 기준 궁합을 나머지 멤버 수만큼 본다.
 * 멤버 A·B·C·D 그룹을 B 의 쿠키와 C 의 쿠키로 `getGroupView` 와 그룹 페이지(ko)로 읽는다. 종합 점수 기대값은
 * 그룹 픽스처(support/groups.ts `GROUP_AXIS_EXPECTED`)가 입력 표에서 한 번 산술한 값이고 구현 함수를 기대값 쪽에 두지 않는다.
 * 그룹 저장소 seed 가 서지 않으면(스텁) expect 로 실패한다.
 *
 * Key 는 레지스트리와, 문구는 UXDR-0007 2절 표(화면 07)와 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.member_card  uxkey:ux.fortune_calendar.07.member_label
 *   uxkey:ux.fortune_calendar.07.self_label  uxkey:ux.fortune_calendar.07.overall_score
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { getGroupView } from "@/server/groups/group-view";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { asMember, memoryGroupWorld } from "./support/b15-groups";
import { countKey, describeThrown, keyOf, textsOfKeyAll, valueOrThrown } from "./support/b11-deep-reading";
import { kstAt } from "./support/dates";
import { GROUP_IDS, GROUP_RESULTS, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useGroups, useNow, usePersons, usePurchases, useReleased } from "./support/module-mocks";
import { settle, settleRender } from "./support/observe";

// 루트에는 server-only·next 가 없어 apps/web 쪽 실제 경로로 대체한다(module-mocks.ts 머리 주석).
vi.setConfig({ testTimeout: 60_000 });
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

const NOW = kstAt("2027-03-02", "12:00:00");
const G = GROUP_IDS.G;

const KEY_PAIRS = [
  { actual: fcKey("07", "member_card"), registry: "uxkey:ux.fortune_calendar.07.member_card" },
  { actual: fcKey("07", "member_label"), registry: "uxkey:ux.fortune_calendar.07.member_label" },
  { actual: fcKey("07", "self_label"), registry: "uxkey:ux.fortune_calendar.07.self_label" },
  { actual: fcKey("07", "overall_score"), registry: "uxkey:ux.fortune_calendar.07.overall_score" },
] as const;

beforeEach(() => {
  useNow(NOW);
  useReleased(["week", "year", "group"]);
  usePurchases(createMemoryPurchaseStore([]));
  usePersons(groupPersonSource());
});

async function read(resultId: string) {
  const cookie = asMember([resultId]);
  const view = await settle(() => getGroupView({ groupId: G, locale: "ko", now: NOW }, cookie));
  const page = await settleRender("group-page", { id: G, locale: "ko" });
  const value = valueOrThrown(view);
  return {
    view: value,
    peers: "peers" in value ? value.peers.map((peer) => peer.memberNo) : null,
    html: page.html,
    thrown: describeThrown(page.thrown),
  };
}

it("TC-fortune-calendar-031 멤버마다 자기 기준 궁합을 나머지 멤버 수만큼 본다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(
    {
      selfLabel: GROUP_PAGE_MESSAGES_KO.selfLabel(2),
      memberLabel: GROUP_PAGE_MESSAGES_KO.memberLabel(1),
      overallScore: GROUP_PAGE_MESSAGES_KO.overallScore(78),
    },
    // 나 표시는 epic-20261104 가 바꾼 글(copy-review E7)이라 ADR-0029 2.9 에 따라 운영 함수에서 읽는다.
    { selfLabel: GROUP_PAGE_MESSAGES_KO.selfLabel(2), memberLabel: "동료 1", overallScore: "종합 78점" },
  );

  const made = await memoryGroupWorld([{ groupId: G, creator: GROUP_RESULTS.A.resultId, others: [GROUP_RESULTS.B.resultId, GROUP_RESULTS.C.resultId, GROUP_RESULTS.D.resultId] }]);
  useGroups(made.store);

  // B 는 A·C·D 를 본다. 자기 카드는 없고 나는 따로 적힌다.
  const b = await read(GROUP_RESULTS.B.resultId);
  expect(b.view, "B 의 뷰").toMatchObject({ kind: "member", selfMemberNo: 2 });
  expect(b.peers, "B 의 동료 번호").toEqual([1, 3, 4]);
  expect(countKey(b.html, keyOf("07", "member_card")), `B 의 동료 카드 수 (렌더 던짐: ${b.thrown})`).toBe(3);
  expect(textsOfKeyAll(b.html, keyOf("07", "member_label")), "B 의 동료 이름표").toEqual(["동료 1", "동료 3", "동료 4"]);
  expect(textsOfKeyAll(b.html, keyOf("07", "self_label")), "B 의 나 표시").toEqual([GROUP_PAGE_MESSAGES_KO.selfLabel(2)]);
  expect(textsOfKeyAll(b.html, keyOf("07", "overall_score")), "B 의 종합 점수").toEqual(["종합 78점", "종합 71점", "종합 82점"]);

  // C 는 A·B·D 를 본다. 같은 동료 1 이라도 C 기준 점수다.
  const c = await read(GROUP_RESULTS.C.resultId);
  expect(c.view, "C 의 뷰").toMatchObject({ kind: "member", selfMemberNo: 3 });
  expect(c.peers, "C 의 동료 번호").toEqual([1, 2, 4]);
  expect(textsOfKeyAll(c.html, keyOf("07", "member_label")), "C 의 동료 이름표").toEqual(["동료 1", "동료 2", "동료 4"]);
  expect(textsOfKeyAll(c.html, keyOf("07", "overall_score"))[0], "C 의 동료 1 종합 점수").toBe("종합 74점");
  expect(textsOfKeyAll(c.html, keyOf("07", "member_label")), "C 의 화면에 자기 카드 없음").not.toContain("동료 3");
});
