// @vitest-environment node
/**
 * 결제하지 않은 브라우저에서도 연 주의 상세가 결제한 브라우저와 같은 문자열로 보이는지 본다. TC-fortune-calendar-009.
 * 세션 P 는 결제한 브라우저의 소유 쿠키를 갖고 세션 O 는 쿠키가 없다(open-to-unlock 시험의 두 세션 규칙).
 * 소유 쿠키 판정은 대체하지 않고 실제 구현에 쿠키 헤더를 준다.
 *
 * Key 는 화면 명세 01 의 레지스트리와, 문구는 UXDR-0005 2절 표와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.section_title 부터 uxkey:ux.fortune_calendar.01.lotto_note 까지 아래 KEY_PAIRS 에 글자 그대로 적었다.
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { formatLottoLine } from "@/server/fortune-calendar/lotto";
import { WEEK_DEEP_SECTION_TITLES, weeklyDeepSections } from "@/server/fortune-calendar/weekly-content";

import { prepareStores, registryKey, renderMatchPage } from "./support/b07-page";
import { DEEP_AREA_QUERY, WEEK_DEEP_MESSAGES_CANONICAL, areaItems, valueOf, weekDeepMessagesFlat } from "./support/b08-week-deep";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry, expectMessagesEqual } from "./support/key-check";
import { SESSION_O, resetFortuneCalendar, sessionP, useSession } from "./support/module-mocks";
import type { BrowserSession } from "../open-to-unlock/support/sessions";
import { settle } from "./support/observe";
import { PAIR_X } from "./support/pairs";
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
  { actual: fcKey("01", "section_title"), registry: "uxkey:ux.fortune_calendar.01.section_title" },
  { actual: fcKey("01", "deep_reading"), registry: "uxkey:ux.fortune_calendar.01.deep_reading" },
  { actual: fcKey("01", "date_course"), registry: "uxkey:ux.fortune_calendar.01.date_course" },
  { actual: fcKey("01", "lotto_lines"), registry: "uxkey:ux.fortune_calendar.01.lotto_lines" },
  { actual: fcKey("01", "lotto_line"), registry: "uxkey:ux.fortune_calendar.01.lotto_line" },
  { actual: fcKey("01", "lotto_note"), registry: "uxkey:ux.fortune_calendar.01.lotto_note" },
  { actual: fcKey("01", "buy_button"), registry: "uxkey:ux.fortune_calendar.01.buy_button" },
  { actual: fcKey("01", "open_button"), registry: "uxkey:ux.fortune_calendar.01.open_button" },
];
const [SECTION_TITLE, DEEP_READING, DATE_COURSE, LOTTO_LINES, LOTTO_LINE, LOTTO_NOTE, BUY_BUTTON, OPEN_BUTTON] = KEY_PAIRS.map((pair) =>
  registryKey(pair.registry),
) as [string, string, string, string, string, string, string, string];

const NOW = kstAt("2026-10-15");

async function readDeepArea(session: BrowserSession) {
  prepareStores({ now: NOW, purchases: [purchaseSeed("week-deep", "opened")] });
  useSession(session);
  const { html } = await renderMatchPage();
  return {
    keys: areaTextByTitle(html, DEEP_AREA_QUERY)?.keys ?? [],
    sectionTitles: areaItems(html, DEEP_AREA_QUERY, SECTION_TITLE),
    reading: areaItems(html, DEEP_AREA_QUERY, DEEP_READING),
    course: areaItems(html, DEEP_AREA_QUERY, DATE_COURSE),
    lottoLines: areaItems(html, DEEP_AREA_QUERY, LOTTO_LINE),
    note: areaItems(html, DEEP_AREA_QUERY, LOTTO_NOTE),
  };
}

describe("두 세션의 연 주 상세", () => {
  it("TC-fortune-calendar-009 결제하지 않은 브라우저에서도 연 주의 상세가 같은 문자열로 보인다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(weekDeepMessagesFlat(), WEEK_DEEP_MESSAGES_CANONICAL);

    const expected = valueOf(
      await settle(() => weeklyDeepSections(PAIR_X.pair, "m-fc-x", "2026-10-12")),
      "weeklyDeepSections",
    );
    expect(expected.reading, "상세 풀이 기대값").not.toBe("");
    expect(expected.lotto, "로또 기대값 줄 수").toHaveLength(5);

    const paidBrowser = await readDeepArea(sessionP(["m-fc-x", "r-x"]));
    const otherBrowser = await readDeepArea(SESSION_O);

    for (const reading of [paidBrowser, otherBrowser]) {
      expect(reading.sectionTitles).toEqual([...WEEK_DEEP_SECTION_TITLES]);
      expect(reading.keys).toContain(LOTTO_LINES);
      expect(reading.lottoLines).toEqual(expected.lotto.map((line) => formatLottoLine(line)));
      expect(reading.reading).toEqual([expected.reading]);
      expect(reading.course).toEqual([expected.dateCourse.text]);
      expect(reading.note).toEqual(["재미로 보는 번호예요."]);
      expect(reading.keys).not.toContain(BUY_BUTTON);
      expect(reading.keys).not.toContain(OPEN_BUTTON);
    }
    expect(otherBrowser).toEqual(paidBrowser);
  });
});
