// @vitest-environment node
/**
 * 결과·궁합 화면에 홈 화면 추가·즐겨찾기 안내가 보이는지 본다. TC-fortune-calendar-049.
 *
 * Key 는 화면 명세 01·03 의 레지스트리와, 문구는 UXDR-0005 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.home_screen_notice 와 uxkey:ux.fortune_calendar.03.home_screen_notice 를 아래 KEY_PAIRS 에 글자 그대로 적었다.
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { WEEK_AREA_MESSAGES_KO, YEAR_AREA_MESSAGES_KO } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";

import { prepareStores, registryKey, renderMatchPage, renderResultPage, textsOfKey } from "./support/b07-page";
import { hasInteractiveInside } from "./support/b08-week-deep";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";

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
  { actual: fcKey("01", "home_screen_notice"), registry: "uxkey:ux.fortune_calendar.01.home_screen_notice" },
  { actual: fcKey("03", "home_screen_notice"), registry: "uxkey:ux.fortune_calendar.03.home_screen_notice" },
];
const [MATCH_NOTICE, RESULT_NOTICE] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [string, string];

const HOME_SCREEN_NOTICE = "이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요.";

describe("홈 화면 추가 안내", () => {
  it("TC-fortune-calendar-049 결과·궁합 화면에 홈 화면 추가·즐겨찾기 안내가 보인다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual({ homeScreen: WEEK_AREA_MESSAGES_KO.homeScreen }, { homeScreen: HOME_SCREEN_NOTICE });
    expectMessagesEqual({ homeScreen: YEAR_AREA_MESSAGES_KO.homeScreen }, { homeScreen: HOME_SCREEN_NOTICE });

    prepareStores({ now: kstAt("2026-10-14") });
    const match = await renderMatchPage();
    const result = await renderResultPage();

    // 궁합 HTML 에는 01 안내 하나, 결과 HTML 에는 03 안내 하나가 있고 두 글자가 같다
    expect(textsOfKey(match.html, MATCH_NOTICE)).toEqual([HOME_SCREEN_NOTICE]);
    expect(textsOfKey(result.html, RESULT_NOTICE)).toEqual([HOME_SCREEN_NOTICE]);
    expect(textsOfKey(match.html, MATCH_NOTICE)[0]).toContain("홈 화면");
    expect(textsOfKey(match.html, MATCH_NOTICE)[0]).toContain("즐겨찾기");
    // 안내는 읽기만 하는 글이라 안에 버튼도 링크도 없다
    expect(hasInteractiveInside(match.html, MATCH_NOTICE)).toBe(false);
    expect(hasInteractiveInside(result.html, RESULT_NOTICE)).toBe(false);
  });
});
