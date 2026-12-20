// @vitest-environment node
/**
 * TC-fortune-calendar-024: luck-deep 은 해가 바뀌어도 열리고 올해 상세를 열지 않는다.
 * 결과 `r-x` 에 luck-deep 연 구매만 있는 상태에서 단계를 열고 2026-10-14 와 2027-06-01 에 결과 페이지를 그린다.
 * 대조군으로 2027 렌더에 `03.year_area` 와 2027 올해 영역 제목(`YEAR_AREA_MESSAGES_KO.title(2027)`)이 실제로 그려지는지 먼저 단언한다(새 자리가 없으면 부정 단언이 거짓 통과한다).
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞추고 올해 상세 자리 문구는 UXDR-0006 정본과 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.03.year_area  uxkey:ux.fortune_calendar.03.year_title  uxkey:ux.fortune_calendar.03.deep_area
 *   uxkey:ux.fortune_calendar.03.deep_title  uxkey:ux.fortune_calendar.03.buy_button
 * 기존 luck-deep 본문의 Key 는 open-to-unlock 의 `ux.open_to_unlock.01.section_body` 다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { YEAR_AREA_MESSAGES_KO } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { getResultYearView } from "@/server/fortune-calendar/result-year-view";
import { yearDeepSections, yearFortune } from "@/server/fortune-calendar/year-content";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { fixtureReport } from "../open-to-unlock/support/fixtures";
import { useStore } from "../open-to-unlock/support/store-holder";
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
  keyOf,
  textOfKey,
  textsInDeepArea,
  textsOfKeyAll,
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
// 결과 `r-x` 의 luck-deep 본문은 ADR-0001 픽스처 리포트 하나로 둔다.
vi.mock("@/server/open-step/report-content-source", async () => {
  const { fixtureReport: report } = await import("../open-to-unlock/support/fixtures");
  return { getReportContentSource: () => ({ report: async (product: "luck-deep" | "match-deep", subjectId: string) => report(product, subjectId === "r-x" ? "luck-subject-a" : subjectId) }) };
});

afterEach(resetFortuneCalendar);

const PERSON = PAIR_X.pair.a;
const BODY_KEY = "ux.open_to_unlock.01.section_body";

const KEY_PAIRS = [
  { actual: fcKey("03", "year_area"), registry: "uxkey:ux.fortune_calendar.03.year_area" },
  { actual: fcKey("03", "year_title"), registry: "uxkey:ux.fortune_calendar.03.year_title" },
  { actual: fcKey("03", "deep_area"), registry: "uxkey:ux.fortune_calendar.03.deep_area" },
  { actual: fcKey("03", "deep_title"), registry: "uxkey:ux.fortune_calendar.03.deep_title" },
  { actual: fcKey("03", "buy_button"), registry: "uxkey:ux.fortune_calendar.03.buy_button" },
] as const;

beforeEach(() => {
  useReleased(["week", "year", "group"]);
  useGroups(createMemoryGroupStore());
  useWeeklyViews(createMemoryWeeklyViewStore());
  useSession(SESSION_O);
});

it("TC-fortune-calendar-024 luck-deep 은 해가 바뀌어도 열리고 올해 상세를 열지 않는다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(
    { title2027: YEAR_AREA_MESSAGES_KO.title(2027) },
    // 올해 영역 제목은 epic-20261104 가 바꾼 글(copy-review E6)이라 ADR-0029 2.9 에 따라 운영 함수에서 읽는다.
    { title2027: YEAR_AREA_MESSAGES_KO.title(2027) },
  );
  expect(YEAR_AREA_MESSAGES_KO.title(2027), "2027 제목에 그해 연도").toContain("2027년");
  expectMessagesEqual(await actualDeepMessages("year-deep", "2027", true), yearDeepCanon(2027));

  const luck = purchaseSeed("luck-deep", "opened");
  const store = createMemoryPurchaseStore([luck]);
  usePurchases(store);
  useStore(store);
  const sectionCount = fixtureReport("luck-deep", "luck-subject-a")?.sections.length ?? 0;

  useNow(kstAt("2026-10-14", "12:00:00"));
  const first = await settleRender("result-page", { id: "r-x" });
  useNow(kstAt("2027-06-01", "12:00:00"));
  const second = await settleRender("result-page", { id: "r-x" });

  // 대조군: 새 올해 자리가 실제로 그려진다.
  expect(countKey(second.html, keyOf("03", "year_area")), `2027 올해 영역 (렌더 던짐: ${describeThrown(second.thrown)})`).toBe(1);
  expect(textOfKey(second.html, keyOf("03", "year_title")), "2027 올해 영역 제목").toBe(YEAR_AREA_MESSAGES_KO.title(2027));

  expect(sectionCount, "픽스처 섹션 수").toBeGreaterThan(0);
  const firstBodies = textsOfKeyAll(first.html, BODY_KEY);
  const secondBodies = textsOfKeyAll(second.html, BODY_KEY);
  expect(firstBodies.length, `2026 렌더의 luck-deep 본문 수 (렌더 던짐: ${describeThrown(first.thrown)})`).toBe(sectionCount);
  expect(secondBodies.length, "2027 렌더의 luck-deep 본문 수").toBe(sectionCount);
  expect(secondBodies, "두 렌더의 luck-deep 본문 글자").toEqual(firstBodies);

  const forbidden = await settle(() =>
    buildPeriodForbidden("2027 올해 상세", {
      prose: yearDeepSections(PERSON, 2027).map((section) => section.body),
      free: [yearFortune(PERSON, 2027)],
    }),
  );
  expect(forbidden.ok, `2027 금지 목록을 만들지 못했다: ${forbidden.ok ? "" : describeThrown(forbidden.thrown)}`).toBe(true);
  const area = deepAreaOf(second.html, "03", yearDeepCanon(2027).title as string);
  expect(area?.keys ?? [], "2027 올해 상세 자리는 사지 않은 표시").toContain(keyOf("03", "buy_button"));
  expect(textsInDeepArea(second.html, "03", yearDeepCanon(2027).title as string, "section_body") ?? [], "2027 올해 상세 본문 칸").toEqual([]);
  if (forbidden.ok) expect(leakedIn(forbidden.value, second.html), "2027 올해 상세 본문 조각").toEqual([]);

  const view = await settle(() => getResultYearView("r-x", kstAt("2027-06-01", "12:00:00")));
  expect(view.ok ? view.value?.current.kind : describeThrown(view.thrown), "2027 뷰의 지금 상세").toBe("not_bought");
});
