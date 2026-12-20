// @vitest-environment node
/**
 * 산 주에는 이번 주 상세 구매 버튼이 없고 환불되면 다시 보이는지 본다. TC-fortune-calendar-007.
 *
 * Key 는 화면 명세 01 의 레지스트리와, 문구는 UXDR-0005 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.buy_button 부터 uxkey:ux.fortune_calendar.01.toc 까지 아래 KEY_PAIRS 에 글자 그대로 적었다.
 * 경우마다 구매 저장소를 새로 만든다. 환불 뒤 렌더는 같은 구매 행에 환불 시각을 넣은 행 하나로 새 저장소를 만든다.
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";

import { prepareStores, registryKey, renderMatchPage } from "./support/b07-page";
import { DEEP_AREA_QUERY, WEEK_DEEP_MESSAGES_CANONICAL, weekDeepMessagesFlat } from "./support/b08-week-deep";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { purchaseSeed } from "./support/purchases";
import { areaTextByTitle } from "./support/render";

vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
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
  { actual: fcKey("01", "buy_button"), registry: "uxkey:ux.fortune_calendar.01.buy_button" },
  { actual: fcKey("01", "open_button"), registry: "uxkey:ux.fortune_calendar.01.open_button" },
  { actual: fcKey("01", "toc"), registry: "uxkey:ux.fortune_calendar.01.toc" },
];
const [BUY_BUTTON, OPEN_BUTTON, TOC] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [string, string, string];

const NOW = kstAt("2026-10-15");

async function deepAreaKeysFor(state: "preOpen" | "refunded" | "opened"): Promise<string[] | null> {
  prepareStores({ now: NOW, purchases: [purchaseSeed("week-deep", state)] });
  const { html } = await renderMatchPage();
  return areaTextByTitle(html, DEEP_AREA_QUERY)?.keys ?? null;
}

describe("산 주의 구매 버튼", () => {
  it("TC-fortune-calendar-007 산 주에는 이번 주 상세 구매 버튼이 없고 환불되면 다시 보인다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(weekDeepMessagesFlat(), WEEK_DEEP_MESSAGES_CANONICAL);

    const preOpenKeys = await deepAreaKeysFor("preOpen");
    const refundedKeys = await deepAreaKeysFor("refunded");
    const openedKeys = await deepAreaKeysFor("opened");
    const preOpen = preOpenKeys ?? [];
    const refunded = refundedKeys ?? [];
    const opened = openedKeys ?? [];

    // 열기 전 구매: 열어보기 버튼이 있고 구매 버튼이 없다
    expect(preOpen, "열기 전 구매의 이번 주 상세 자리").toContain(OPEN_BUTTON);
    expect(preOpen).not.toContain(BUY_BUTTON);
    // 환불 뒤: 구매 버튼이 다시 보이고 목차와 열어보기 버튼이 없다
    expect(refunded, "환불 뒤의 이번 주 상세 자리").toContain(BUY_BUTTON);
    expect(refunded).not.toContain(TOC);
    expect(refunded).not.toContain(OPEN_BUTTON);
    // 연 구매: 자리가 있고 구매 버튼이 없다
    expect(openedKeys === null, "연 구매의 이번 주 상세 자리가 없음").toBe(false);
    expect(opened).not.toContain(BUY_BUTTON);
  });
});
