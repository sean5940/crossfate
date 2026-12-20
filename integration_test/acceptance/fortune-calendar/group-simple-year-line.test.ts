// @vitest-environment node
/**
 * TC-fortune-calendar-058: 그룹 간단판은 동료마다 종합 점수와 그해 한 줄이고 종합 점수는 해가 바뀌어도 같다.
 * 멤버 A·B·C 그룹(그룹 상세 구매 없음)을 B 의 쿠키로 2026-12-31 23:59:59 KST 와 2027-01-01 00:00:00 KST 에 렌더한다.
 * 종합 점수 78·71 은 그룹 픽스처가 입력 표에서 한 번 산술한 값이다. 한 줄 문장의 기대값은 같은 해 같은 사람이면 같은 문장이라는
 * 결정론으로 `workYearLine` 의 반환을 쓴다(문장 사전 안에 있는지는 별도로 대조한다).
 * 그룹 저장소 seed 가 서지 않으면(스텁) expect 로 실패한다.
 *
 * Key 는 레지스트리와, 문구는 UXDR-0007 2절 표(화면 07)와 먼저 맞춘다.
 *   uxkey:ux.fortune_calendar.07.member_card  uxkey:ux.fortune_calendar.07.overall_score  uxkey:ux.fortune_calendar.07.year_line
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { WORK_TIP_LINES, WORK_YEAR_LINES } from "@/server/fortune-calendar/year-dictionary";
import { workYearLine } from "@/server/fortune-calendar/year-content";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { asMember, memoryGroupWorld } from "./support/b15-groups";
import { countKey, describeThrown, keyOf, textsOfKeyAll } from "./support/b11-deep-reading";
import { kstAt } from "./support/dates";
import { GROUP_IDS, GROUP_RESULTS, groupPerson, groupPersonSource } from "./support/groups";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar, useGroups, useNow, usePersons, usePurchases, useReleased } from "./support/module-mocks";
import { settleRender } from "./support/observe";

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

const G = GROUP_IDS.G;

const KEY_PAIRS = [
  { actual: fcKey("07", "member_card"), registry: "uxkey:ux.fortune_calendar.07.member_card" },
  { actual: fcKey("07", "overall_score"), registry: "uxkey:ux.fortune_calendar.07.overall_score" },
  { actual: fcKey("07", "year_line"), registry: "uxkey:ux.fortune_calendar.07.year_line" },
] as const;

beforeEach(() => {
  useReleased(["week", "year", "group"]);
  usePurchases(createMemoryPurchaseStore([]));
  usePersons(groupPersonSource());
});

async function renderAt(day: string, time: string): Promise<{ html: string; thrown: string }> {
  useNow(kstAt(day, time));
  const page = await settleRender("group-page", { id: G, locale: "ko" });
  return { html: page.html, thrown: describeThrown(page.thrown) };
}

it("TC-fortune-calendar-058 그룹 간단판은 동료마다 종합 점수와 그해 한 줄이고 종합 점수는 해가 바뀌어도 같다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(
    {
      overallScore: GROUP_PAGE_MESSAGES_KO.overallScore(78),
      yearLine: GROUP_PAGE_MESSAGES_KO.yearLine(2026, "문장"),
    },
    { overallScore: "종합 78점", yearLine: "2026년: 문장" },
  );

  const made = await memoryGroupWorld([{ groupId: G, creator: GROUP_RESULTS.A.resultId, others: [GROUP_RESULTS.B.resultId, GROUP_RESULTS.C.resultId] }]);
  useGroups(made.store);
  asMember([GROUP_RESULTS.B.resultId]);

  const before = await renderAt("2026-12-31", "23:59:59");
  const after = await renderAt("2027-01-01", "00:00:00");

  const viewerB = groupPerson("B");
  const peers = [groupPerson("A"), groupPerson("C")] as const;
  const cases = [
    { name: "2026-12-31 23:59:59", year: 2026, page: before },
    { name: "2027-01-01 00:00:00", year: 2027, page: after },
  ] as const;

  for (const { name, year, page } of cases) {
    expect(countKey(page.html, keyOf("07", "member_card")), `${name} 동료 카드 수 (렌더 던짐: ${page.thrown})`).toBe(2);
    expect(textsOfKeyAll(page.html, keyOf("07", "overall_score")), `${name} 종합 점수`).toEqual(["종합 78점", "종합 71점"]);
    const lines = peers.map((person) => workYearLine(viewerB, person, year));
    expect(textsOfKeyAll(page.html, keyOf("07", "year_line")), `${name} 그해 한 줄`).toEqual(lines.map((line) => `${year}년: ${line}`));
    for (const line of lines) {
      expect(WORK_YEAR_LINES, `${name} 한 줄 문장이 문장 사전 항목`).toContain(line);
      expect(WORK_TIP_LINES, `${name} 한 줄 문장은 요령 사전에 없음`).not.toContain(line);
      expect(line.startsWith(`${year}년:`), `${name} 한 줄 값이 연도 머리를 달지 않음`).toBe(false);
    }
  }

  // 해가 바뀌어도 종합 점수 글자는 같다.
  expect(textsOfKeyAll(after.html, keyOf("07", "overall_score")), "해가 바뀐 뒤 종합 점수").toEqual(textsOfKeyAll(before.html, keyOf("07", "overall_score")));
});
