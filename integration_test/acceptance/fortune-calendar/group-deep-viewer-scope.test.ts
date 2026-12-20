// @vitest-environment node
/**
 * TC-fortune-calendar-033: 그룹 상세는 산 멤버 기준만 열린다.
 * 멤버 A·B·C 그룹 G 에서 B 의 연 그룹 상세 구매만 있다.
 * B 의 쿠키로는 동료 1·3 카드와 B 기준 금지 목록이 보인다. C 의 쿠키로는 사지 않은 표시뿐이고 B 기준·C 기준 금지 목록이 없다.
 * C 가 B 기준으로 열어보기를 보내면 404·403 이 나오고 B 구매의 열람 시각은 그대로다.
 * 스텁 위에서는 금지 목록 재료가 비어 누출 0건이 저절로 통과한다.
 * 그래서 금지 조각이 하나 이상이라는 확인과 B 쿠키 화면에 B 기준 금지 조각이 보인다는 대조군을 가장 먼저 단언한다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 그룹 페이지 문구는 UXDR-0007 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.group_page  uxkey:ux.fortune_calendar.07.deep_area  uxkey:ux.fortune_calendar.07.deep_title
 *   uxkey:ux.fortune_calendar.07.deep_member  uxkey:ux.fortune_calendar.07.deep_member_label  uxkey:ux.fortune_calendar.07.buy_button
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";

import { CANONICAL_GROUP_PAGE, textOnly } from "../../../test/acceptance/fortune-calendar/support/group-canonical";
import { cookieHeaderOf } from "../open-to-unlock/support/sessions";
import { countKey, deepAreaOf, describeThrown, keyOf, postOpen, textsOfKeyAll } from "./support/b11-deep-reading";
import { groupForbiddenParts, groupViewOf, memberViewOf, peerLabel, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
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
  { actual: fcKey("07", "group_page"), registry: "uxkey:ux.fortune_calendar.07.group_page" },
  { actual: fcKey("07", "deep_area"), registry: "uxkey:ux.fortune_calendar.07.deep_area" },
  { actual: fcKey("07", "deep_title"), registry: "uxkey:ux.fortune_calendar.07.deep_title" },
  { actual: fcKey("07", "deep_member"), registry: "uxkey:ux.fortune_calendar.07.deep_member" },
  { actual: fcKey("07", "deep_member_label"), registry: "uxkey:ux.fortune_calendar.07.deep_member_label" },
  { actual: fcKey("07", "buy_button"), registry: "uxkey:ux.fortune_calendar.07.buy_button" },
] as const;

const OPEN_BY_B = { product: "group-deep", subjectId: "gfcaaaaaa2", periodKey: "2027", viewerResultId: "r-b" } as const;

it("TC-fortune-calendar-033 그룹 상세는 산 멤버 기준만 열린다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
  expectMessagesEqual({ memberLabel1: GROUP_PAGE_MESSAGES_KO.memberLabel(1) }, { memberLabel1: peerLabel(1) });

  const forbiddenB = await settle(() =>
    buildPeriodForbidden("B 기준 그룹 상세", groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2027, alsoVisible: [{ viewer: "C", peers: ["A", "B"] }] })),
  );
  const forbiddenC = await settle(() =>
    buildPeriodForbidden("C 기준 그룹 상세", groupForbiddenParts({ viewer: "C", peers: ["A", "B"], year: 2027, alsoVisible: [{ viewer: "B", peers: ["A", "C"] }] })),
  );
  expect(forbiddenB.ok, `B 기준 금지 목록 조각이 하나 이상: ${forbiddenB.ok ? "" : describeThrown(forbiddenB.thrown)}`).toBe(true);
  expect(forbiddenC.ok, `C 기준 금지 목록 조각이 하나 이상: ${forbiddenC.ok ? "" : describeThrown(forbiddenC.thrown)}`).toBe(true);
  if (!forbiddenB.ok || !forbiddenC.ok) return;

  const bought = purchaseSeed("group-deep", "opened");
  const world = setupGroupWorld(watch, { members: ["A", "B", "C"], purchases: [bought] });
  const forB = await renderGroup(sessionOf("B"), world.groupId);
  const forC = await renderGroup(sessionOf("C"), world.groupId);

  // 대조군: B 쿠키 화면에는 B 기준 금지 조각이 실제로 보인다.
  expect(leakedIn(forbiddenB.value, forB.html), `B 쿠키 그룹 페이지의 B 기준 금지 조각 (렌더 던짐: ${describeThrown(forB.thrown)})`).not.toEqual([]);
  expect(countKey(forB.html, keyOf("07", "deep_member")), "B 의 상세 동료 카드 수").toBe(2);
  expect(textsOfKeyAll(forB.html, keyOf("07", "deep_member_label")), "B 의 상세 동료 표시").toEqual([peerLabel(1), peerLabel(3)]);

  const areaC = deepAreaOf(forC.html, "07", CANONICAL_GROUP_PAGE.deepTitle ?? "");
  expect(areaC?.keys ?? [], `C 의 그룹 상세 자리는 사지 않은 표시 (렌더 던짐: ${describeThrown(forC.thrown)})`).toContain(keyOf("07", "buy_button"));
  expect(countKey(forC.html, keyOf("07", "deep_member")), "C 의 상세 동료 카드 수").toBe(0);
  expect(leakedIn(forbiddenB.value, forC.html), "C 쿠키 화면의 B 기준 금지 조각").toEqual([]);
  expect(leakedIn(forbiddenC.value, forC.html), "C 쿠키 화면의 C 기준 금지 조각").toEqual([]);

  const cookieC = cookieHeaderOf(sessionOf("C"));
  const firstOpen = await postOpen({ ...OPEN_BY_B, viewerResultId: "r-c" }, cookieC);
  const secondOpen = await postOpen(OPEN_BY_B, cookieC);
  expect(firstOpen.status, "C 기준 구매가 없는 C 의 열어보기").toBe(404);
  expect(secondOpen.status, "C 의 쿠키로 r-b 기준을 연 열어보기").toBe(403);
  expect(Object.keys(secondOpen.json ?? {}), "403 응답의 본문 칸").not.toContain("members");
  const afterOpen = await world.purchases.findById(bought.id);
  expect(afterOpen?.openedAt ?? null, "B 구매의 열람 시각").toEqual(bought.openedAt);

  const viewC = memberViewOf(await groupViewOf(sessionOf("C"), world.groupId));
  expect(viewC?.selfResultId, "C 뷰는 member 이고 본인이 C").toBe("r-c");
  const viewText = JSON.stringify(viewC);
  expect(viewText, "C 뷰의 B 구매 id").not.toContain(bought.id);
  expect(leakedIn(forbiddenB.value, viewText), "C 뷰의 B 기준 본문 조각").toEqual([]);
});
