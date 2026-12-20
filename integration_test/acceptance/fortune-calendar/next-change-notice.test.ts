// @vitest-environment node
/**
 * 궁합 화면의 다음 월요일 안내(TC-fortune-calendar-048)와 결과 화면의 다음 1월 1일 안내(TC-fortune-calendar-056)를 본다.
 *
 * Key 는 화면 명세 01·03 의 레지스트리와, 문구는 UXDR-0005 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.next_change_notice 부터 uxkey:ux.fortune_calendar.03.next_change_notice 까지 아래 KEY_PAIRS 에 글자 그대로 적었다.
 * 안내 문구의 틀은 `이번 주 운세는 <M>월 <D>일 월요일에 바뀌어요.` 와 `올해 운세는 <YYYY>년 1월 1일에 바뀌어요.` 이다.
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { WEEK_AREA_MESSAGES_KO, YEAR_AREA_MESSAGES_KO } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { nextChangeMonday } from "@/server/fortune-calendar/kst-period";

import { keysInside, prepareStores, registryKey, renderMatchPage, renderResultPage, textOfKey, textsOfKey } from "./support/b07-page";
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
  { actual: fcKey("01", "week_area"), registry: "uxkey:ux.fortune_calendar.01.week_area" },
  { actual: fcKey("01", "week_range"), registry: "uxkey:ux.fortune_calendar.01.week_range" },
  { actual: fcKey("01", "weekly_line"), registry: "uxkey:ux.fortune_calendar.01.weekly_line" },
  { actual: fcKey("01", "next_change_notice"), registry: "uxkey:ux.fortune_calendar.01.next_change_notice" },
  { actual: fcKey("01", "home_screen_notice"), registry: "uxkey:ux.fortune_calendar.01.home_screen_notice" },
  { actual: fcKey("03", "next_change_notice"), registry: "uxkey:ux.fortune_calendar.03.next_change_notice" },
];
const [WEEK_AREA, WEEK_RANGE, WEEKLY_LINE, WEEK_NOTICE, WEEK_HOME, YEAR_NOTICE] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [
  string,
  string,
  string,
  string,
  string,
  string,
];

const WEEK_MESSAGES_CANONICAL = {
  title: "이번 주 운세",
  nextChange: "이번 주 운세는 10월 19일 월요일에 바뀌어요.",
  homeScreen: "이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요.",
};
const YEAR_MESSAGES_CANONICAL = {
  // 올해 영역 제목은 epic-20261104 가 바꾼 글(copy-review E6)이라 ADR-0029 2.9 에 따라 운영 함수에서 읽는다.
  title: YEAR_AREA_MESSAGES_KO.title(2026),
  nextChange: "올해 운세는 2027년 1월 1일에 바뀌어요.",
  homeScreen: "이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요.",
};

describe("바뀌는 날짜 안내", () => {
  it("TC-fortune-calendar-048 궁합 화면에 다음 바뀌는 월요일 날짜가 든 안내가 보인다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(
      { title: WEEK_AREA_MESSAGES_KO.title, nextChange: WEEK_AREA_MESSAGES_KO.nextChange("2026-10-19"), homeScreen: WEEK_AREA_MESSAGES_KO.homeScreen },
      WEEK_MESSAGES_CANONICAL,
    );

    const cases = [
      { at: kstAt("2026-10-14"), notice: "이번 주 운세는 10월 19일 월요일에 바뀌어요.", range: "10월 12일(월) ~ 10월 18일(일)", monday: "2026-10-19" },
      { at: kstAt("2026-10-19", "00:00:00"), notice: "이번 주 운세는 10월 26일 월요일에 바뀌어요.", range: "10월 19일(월) ~ 10월 25일(일)", monday: "2026-10-26" },
    ];
    const seen: { notice: string | null; range: string | null; inside: string[]; monday: string }[] = [];
    for (const row of cases) {
      prepareStores({ now: row.at });
      const { html } = await renderMatchPage();
      seen.push({
        notice: textOfKey(html, WEEK_NOTICE),
        range: textOfKey(html, WEEK_RANGE),
        inside: (keysInside(html, WEEK_AREA) ?? []).filter((key) => [WEEKLY_LINE, WEEK_NOTICE, WEEK_HOME].includes(key)),
        monday: nextChangeMonday(row.at),
      });
    }

    expect(seen).toEqual(
      cases.map((row) => ({ notice: row.notice, range: row.range, inside: [WEEKLY_LINE, WEEK_NOTICE, WEEK_HOME], monday: row.monday })),
    );
  });

  it("TC-fortune-calendar-056 결과 화면에 다음 1월 1일 날짜가 든 올해 운세 안내가 보이고 다음 주 안내는 없다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(
      { title: YEAR_AREA_MESSAGES_KO.title(2026), nextChange: YEAR_AREA_MESSAGES_KO.nextChange(2027), homeScreen: YEAR_AREA_MESSAGES_KO.homeScreen },
      YEAR_MESSAGES_CANONICAL,
    );

    const cases = [
      { at: kstAt("2026-10-14"), notice: "올해 운세는 2027년 1월 1일에 바뀌어요." },
      { at: kstAt("2027-01-01", "00:00:00"), notice: "올해 운세는 2028년 1월 1일에 바뀌어요." },
    ];
    const seen: { notice: string | null; weekNotices: string[]; monthlyPhrase: boolean }[] = [];
    for (const row of cases) {
      prepareStores({ now: row.at });
      const { html } = await renderResultPage();
      seen.push({
        notice: textOfKey(html, YEAR_NOTICE),
        weekNotices: textsOfKey(html, WEEK_NOTICE),
        monthlyPhrase: html.includes("월요일에 바뀌어요"),
      });
    }

    expect(seen).toEqual(cases.map((row) => ({ notice: row.notice, weekNotices: [], monthlyPhrase: false })));
  });
});
