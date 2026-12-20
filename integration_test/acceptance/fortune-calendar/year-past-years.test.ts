// @vitest-environment node
/**
 * TC-fortune-calendar-023: 2027년에 산 올해 상세는 2028년에도 같은 문자열로 보이고 2028년 판은 열지 않는다.
 * 결과 `r-x` 의 2027 연 구매를 2027-12-31 23:59:59 KST 와 2028-01-01 00:00:00 KST 에 그려 본다.
 * 지난해 항목은 `?year=2027` 로 가고 그 주소로 그린 상세는 기록한 문자열과 같다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞추고 문구는 UXDR-0006 의 올해 상세 자리 문구와 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.03.deep_area  uxkey:ux.fortune_calendar.03.deep_title  uxkey:ux.fortune_calendar.03.section_title
 *   uxkey:ux.fortune_calendar.03.section_body  uxkey:ux.fortune_calendar.03.buy_button
 *   uxkey:ux.fortune_calendar.03.past_years  uxkey:ux.fortune_calendar.03.past_year_item
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { YEAR_DEEP_SECTION_TITLES, yearDeepSections, yearFortune } from "@/server/fortune-calendar/year-content";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { settle, settleRender } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";
import {
  SESSION_O,
  resetFortuneCalendar,
  useGroups,
  useNow,
  usePurchases,
  useReleased,
  useSession,
  useWeeklyViews,
} from "./support/module-mocks";
import {
  actualDeepMessages,
  countKey,
  deepAreaOf,
  describeThrown,
  hrefOfKey,
  keyOf,
  textsInDeepArea,
  yearDeepCanon,
} from "./support/b11-deep-reading";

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

const PERSON = PAIR_X.pair.a;

const KEY_PAIRS = [
  { actual: fcKey("03", "deep_area"), registry: "uxkey:ux.fortune_calendar.03.deep_area" },
  { actual: fcKey("03", "deep_title"), registry: "uxkey:ux.fortune_calendar.03.deep_title" },
  { actual: fcKey("03", "section_title"), registry: "uxkey:ux.fortune_calendar.03.section_title" },
  { actual: fcKey("03", "section_body"), registry: "uxkey:ux.fortune_calendar.03.section_body" },
  { actual: fcKey("03", "buy_button"), registry: "uxkey:ux.fortune_calendar.03.buy_button" },
  { actual: fcKey("03", "past_years"), registry: "uxkey:ux.fortune_calendar.03.past_years" },
  { actual: fcKey("03", "past_year_item"), registry: "uxkey:ux.fortune_calendar.03.past_year_item" },
] as const;

beforeEach(() => {
  useReleased(["week", "year", "group"]);
  useGroups(createMemoryGroupStore());
  useWeeklyViews(createMemoryWeeklyViewStore());
  useSession(SESSION_O);
});

it("TC-fortune-calendar-023 2027년에 산 올해 상세는 2028년에도 같은 문자열로 보이고 2028년 판은 열지 않는다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(await actualDeepMessages("year-deep", "2028", true), yearDeepCanon(2028));
  expectMessagesEqual(await actualDeepMessages("year-deep", "2027", false), yearDeepCanon(2027));

  const bought = purchaseSeed("year-deep", "opened", {
    periodKey: "2027",
    paymentConfirmedAt: kstAt("2027-03-01", "10:00:00"),
    openedAt: kstAt("2027-03-01", "11:00:00"),
  });
  const store = createMemoryPurchaseStore([bought]);
  usePurchases(store);

  const forbidden = await settle(() =>
    buildPeriodForbidden("2028 올해 상세", {
      prose: yearDeepSections(PERSON, 2028).map((section) => section.body),
      free: [yearFortune(PERSON, 2028)],
    }),
  );
  expect(forbidden.ok, `2028 금지 목록을 만들지 못했다: ${forbidden.ok ? "" : describeThrown(forbidden.thrown)}`).toBe(true);

  useNow(kstAt("2027-12-31", "23:59:59"));
  const recordedPage = await settleRender("result-page", { id: "r-x" });
  const recordedTitles = textsInDeepArea(recordedPage.html, "03", yearDeepCanon(2027).title as string, "section_title");
  const recordedBodies = textsInDeepArea(recordedPage.html, "03", yearDeepCanon(2027).title as string, "section_body");
  expect(recordedTitles, `2027 기록 시점의 섹션 제목 (렌더 던짐: ${describeThrown(recordedPage.thrown)})`).toEqual([...YEAR_DEEP_SECTION_TITLES]);
  expect(recordedBodies?.length, "2027 기록 시점의 섹션 본문 수").toBe(YEAR_DEEP_SECTION_TITLES.length);
  expect(recordedBodies?.every((body) => body !== ""), "2027 기록 시점의 섹션 본문이 비지 않음").toBe(true);

  useNow(kstAt("2028-01-01", "00:00:00"));
  const nextYearPage = await settleRender("result-page", { id: "r-x" });
  const current = deepAreaOf(nextYearPage.html, "03", yearDeepCanon(2028).title as string);
  expect(current, `2028 올해 상세 자리 (렌더 던짐: ${describeThrown(nextYearPage.thrown)})`).not.toBeNull();
  expect(current?.keys ?? [], "2028 자리는 사지 않은 표시").toContain(keyOf("03", "buy_button"));
  expect(countKey(nextYearPage.html, keyOf("03", "past_years")), "지난해 목록").toBe(1);
  expect(countKey(nextYearPage.html, keyOf("03", "past_year_item")), "지난해 항목").toBe(1);
  expect(hrefOfKey(nextYearPage.html, keyOf("03", "past_year_item")) ?? "", "지난해 항목 주소").toContain("?year=2027");
  if (forbidden.ok) expect(leakedIn(forbidden.value, nextYearPage.html), "2028 본문 조각").toEqual([]);

  const pastPage = await settleRender("result-page", { id: "r-x", searchParams: { year: "2027" } });
  expect(textsInDeepArea(pastPage.html, "03", yearDeepCanon(2027).title as string, "section_title"), "?year=2027 섹션 제목").toEqual(recordedTitles);
  expect(textsInDeepArea(pastPage.html, "03", yearDeepCanon(2027).title as string, "section_body"), "?year=2027 섹션 본문").toEqual(recordedBodies);
  expect(await store.getDeepSnapshot(bought.id), "열람 스냅숏").not.toBeNull();
});
