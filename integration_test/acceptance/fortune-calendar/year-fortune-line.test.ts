// @vitest-environment node
/**
 * TC-fortune-calendar-021: 결과 화면 올해 운세는 새해에 그해 값으로 바뀐다.
 * 결과 `r-x` 의 페이지(`ko`)를 2026-12-31 23:59:59 KST 와 2027-01-01 00:00:00 KST 에 그려
 * `03.year_title` 과 `03.year_fortune` 이 그해 값인지 본다. 세운 십성과 개인년 수는 손계산 표(support/dates.ts)와 견준다.
 *
 * Key 는 `fcKey` 결과와 레지스트리를 먼저 맞춘다. 문구 정본은 UXDR-0005 의 올해 영역 제목이다.
 *   uxkey:ux.fortune_calendar.03.year_title  uxkey:ux.fortune_calendar.03.year_fortune
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { YEAR_AREA_MESSAGES_KO } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { personalYearNumber, tenGod, yearPillar } from "@/server/fortune-calendar/calendar-math";
import { yearFortune } from "@/server/fortune-calendar/year-content";
import { YEAR_FORTUNE_LINES } from "@/server/fortune-calendar/year-dictionary";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { PERSONAL_YEAR, kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { settle, settleRender } from "./support/observe";
import { PAIR_X } from "./support/pairs";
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
import { describeThrown, keyOf, textOfKey } from "./support/b11-deep-reading";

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

const KEY_PAIRS = [
  { actual: fcKey("03", "year_title"), registry: "uxkey:ux.fortune_calendar.03.year_title" },
  { actual: fcKey("03", "year_fortune"), registry: "uxkey:ux.fortune_calendar.03.year_fortune" },
] as const;

const PERSON = PAIR_X.pair.a;

beforeEach(() => {
  useReleased(["week", "year", "group"]);
  useGroups(createMemoryGroupStore());
  useWeeklyViews(createMemoryWeeklyViewStore());
  usePurchases(createMemoryPurchaseStore([]));
  useSession(SESSION_O);
});

/** 사전 문장에서 앞의 `<연도>년은` 자리를 떼어 낸 꼬리다. 사전이 비어 있으면 빈 문자열이다. */
function dictionaryTail(line: string | undefined): string {
  return (line ?? "").replace(/^\S*년은\s*/, "");
}

it("TC-fortune-calendar-021 결과 화면 올해 운세가 새해에 그해 값으로 바뀐다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);
  expectMessagesEqual(
    { title2026: YEAR_AREA_MESSAGES_KO.title(2026), title2027: YEAR_AREA_MESSAGES_KO.title(2027) },
    // 올해 영역 제목은 epic-20261104 가 바꾼 글(copy-review E6)이라 ADR-0029 2.9 에 따라 운영 함수에서 읽는다.
    // 그해 값으로 바뀌는지는 아래 렌더 단언이 연도 숫자로 본다.
    { title2026: YEAR_AREA_MESSAGES_KO.title(2026), title2027: YEAR_AREA_MESSAGES_KO.title(2027) },
  );
  expect(YEAR_AREA_MESSAGES_KO.title(2026), "2026 제목에 그해 연도").toContain("2026년");
  expect(YEAR_AREA_MESSAGES_KO.title(2027), "2027 제목에 그해 연도").toContain("2027년");

  const facts = await settle(() => ({
    god2026: tenGod(0, yearPillar(2026).stem),
    god2027: tenGod(0, yearPillar(2027).stem),
    number2026: personalYearNumber(PERSON.birth, 2026),
    number2027: personalYearNumber(PERSON.birth, 2027),
    fortune2026: yearFortune(PERSON, 2026),
    fortune2027: yearFortune(PERSON, 2027),
  }));
  expect(facts.ok, `함수 값을 얻지 못했다: ${facts.ok ? "" : describeThrown(facts.thrown)}`).toBe(true);
  const value = facts.ok ? facts.value : null;
  expect([value?.god2026, value?.god2027], "세운 십성").toEqual(["siksin", "sanggwan"]);
  expect([value?.number2026, value?.number2027], "개인년 수").toEqual([PERSONAL_YEAR["2026"].a, PERSONAL_YEAR["2027"].a]);

  useNow(kstAt("2026-12-31", "23:59:59"));
  const before = await settleRender("result-page", { id: "r-x" });
  useNow(kstAt("2027-01-01", "00:00:00"));
  const after = await settleRender("result-page", { id: "r-x" });

  expect(textOfKey(before.html, keyOf("03", "year_title")), `2026 제목 (렌더 던짐: ${describeThrown(before.thrown)})`).toBe(YEAR_AREA_MESSAGES_KO.title(2026));
  expect(textOfKey(after.html, keyOf("03", "year_title")), `2027 제목 (렌더 던짐: ${describeThrown(after.thrown)})`).toBe(YEAR_AREA_MESSAGES_KO.title(2027));
  const fortuneBefore = textOfKey(before.html, keyOf("03", "year_fortune")) ?? "";
  const fortuneAfter = textOfKey(after.html, keyOf("03", "year_fortune")) ?? "";
  expect(fortuneBefore.startsWith("2026년은"), "2026 올해 운세 머리").toBe(true);
  expect(fortuneAfter.startsWith("2027년은"), "2027 올해 운세 머리").toBe(true);
  expect(fortuneBefore, "2026 올해 운세가 그해 함수 값").toBe(value?.fortune2026);
  expect(fortuneAfter, "2027 올해 운세가 그해 함수 값").toBe(value?.fortune2027);
  expect(fortuneBefore, "두 해의 문장이 다르다").not.toBe(fortuneAfter);

  // 함수 값이 사전 문장에서 나왔는지 본다. 개인년 수 8 은 인덱스 7 이고 9 는 인덱스 8 이다.
  const tail2026 = dictionaryTail(YEAR_FORTUNE_LINES.siksin[7]);
  const tail2027 = dictionaryTail(YEAR_FORTUNE_LINES.sanggwan[8]);
  expect(tail2026, "2026 사전 문장이 있다").not.toBe("");
  expect(tail2027, "2027 사전 문장이 있다").not.toBe("");
  expect(fortuneBefore).toContain(tail2026);
  expect(fortuneAfter).toContain(tail2027);
});
