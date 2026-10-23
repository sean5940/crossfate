// @vitest-environment node
/**
 * 궁합 페이지 맨 앞에 결제와 상관없는 무료 한 줄 운세가 있는지 본다. TC-fortune-calendar-003.
 *
 * Key 는 화면 명세 01 의 레지스트리와, 문구는 UXDR-0005 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.week_area 부터 uxkey:ux.fortune_calendar.01.paid_notice 까지 아래 KEY_PAIRS 에 글자 그대로 적었다.
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { kstWeekKey } from "@/server/fortune-calendar/kst-period";
import { weeklyLine } from "@/server/fortune-calendar/weekly-content";
import { computeWeeklyBasis } from "@/server/fortune-calendar/weekly-basis";

import { keysInside, orderOfKeys, prepareStores, registryKey, renderMatchPage, textOfKey, textsOfKey } from "./support/b07-page";
import { WEEK_DEEP_MESSAGES_CANONICAL, firstBlockText, followsInDocument, weekDeepMessagesFlat } from "./support/b08-week-deep";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { PAIR_X } from "./support/pairs";

vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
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
  { actual: fcKey("01", "week_area"), registry: "uxkey:ux.fortune_calendar.01.week_area" },
  { actual: fcKey("01", "week_title"), registry: "uxkey:ux.fortune_calendar.01.week_title" },
  { actual: fcKey("01", "week_range"), registry: "uxkey:ux.fortune_calendar.01.week_range" },
  { actual: fcKey("01", "weekly_line"), registry: "uxkey:ux.fortune_calendar.01.weekly_line" },
  { actual: fcKey("01", "deep_area"), registry: "uxkey:ux.fortune_calendar.01.deep_area" },
  { actual: fcKey("01", "deep_intro"), registry: "uxkey:ux.fortune_calendar.01.deep_intro" },
  { actual: fcKey("01", "contents"), registry: "uxkey:ux.fortune_calendar.01.contents" },
  { actual: fcKey("01", "buy_button"), registry: "uxkey:ux.fortune_calendar.01.buy_button" },
  { actual: fcKey("01", "paid_notice"), registry: "uxkey:ux.fortune_calendar.01.paid_notice" },
];
const [WEEK_AREA, WEEK_TITLE, WEEK_RANGE, WEEKLY_LINE, DEEP_AREA, DEEP_INTRO, CONTENTS, BUY_BUTTON, PAID_NOTICE] = KEY_PAIRS.map((pair) =>
  registryKey(pair.registry),
) as [string, string, string, string, string, string, string, string, string];

const NOW = kstAt("2026-10-14");

describe("궁합 페이지 맨 앞 무료 한 줄 운세", () => {
  it("TC-fortune-calendar-003 궁합 페이지 맨 앞에 무료 한 줄 운세가 있다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(weekDeepMessagesFlat(), WEEK_DEEP_MESSAGES_CANONICAL);

    // 단계를 닫은 채 그린 기존 궁합 내용의 첫 블록
    prepareStores({ now: NOW, released: false });
    const closed = await renderMatchPage();
    const originalFirstBlock = firstBlockText(closed.html);

    // 단계를 연 채 같은 페이지를 다시 그린다
    prepareStores({ now: NOW });
    const { html } = await renderMatchPage();

    expect(originalFirstBlock, "단계를 닫은 궁합 페이지의 첫 블록 글자").not.toBe("");
    expect(keysInside(html, WEEK_AREA)?.filter((key) => [WEEK_TITLE, WEEK_RANGE, WEEKLY_LINE].includes(key))).toEqual([WEEK_TITLE, WEEK_RANGE, WEEKLY_LINE]);
    expect(textOfKey(html, WEEKLY_LINE)).toBe(weeklyLine(computeWeeklyBasis(PAIR_X.pair, kstWeekKey(NOW))));
    expect(followsInDocument(html, WEEK_AREA, originalFirstBlock), "week_area 가 기존 첫 블록보다 앞").toBe(true);
    expect(followsInDocument(html, DEEP_AREA, originalFirstBlock), "deep_area 가 기존 첫 블록보다 앞").toBe(true);
    const [weekAt, deepAt] = orderOfKeys(html, [WEEK_AREA, DEEP_AREA]) as [number, number];
    expect(weekAt >= 0 && weekAt < deepAt, "week_area 다음에 deep_area").toBe(true);
    expect(keysInside(html, DEEP_AREA)?.filter((key) => [DEEP_INTRO, CONTENTS, BUY_BUTTON].includes(key))).toEqual([DEEP_INTRO, CONTENTS, BUY_BUTTON]);
    expect(textsOfKey(html, PAID_NOTICE)).toEqual([]);
  });
});
