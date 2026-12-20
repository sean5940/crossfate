// @vitest-environment node
/**
 * 지난 주에 산 상세를 다음 주에 같은 문자열로 다시 보는지 본다.
 * Key 상수는 uxkey:ux.fortune_calendar.01.deep_area 와 uxkey:ux.fortune_calendar.01.deep_title 과 uxkey:ux.fortune_calendar.01.deep_reading 과
 * uxkey:ux.fortune_calendar.01.date_course 와 uxkey:ux.fortune_calendar.01.lotto_line 과 uxkey:ux.fortune_calendar.01.past_weeks 와
 * uxkey:ux.fortune_calendar.01.past_week_item 과 uxkey:ux.fortune_calendar.01.buy_button 과 uxkey:ux.fortune_calendar.01.open_button 이고
 * 화면 명세 UXDR-0005 에 나온다. 제목 문구(이번 주 상세·10월 12일 주 상세)는 ADR-0029 2.9 에 따라 `periodDeepMessagesKo` 에서 읽는다.
 * 페이지를 렌더하므로 모듈 대체는 support/module-mocks.ts 머리 주석의 복사용 줄과 같다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { formatLottoLine, type LottoLine, lottoLines } from "@/server/fortune-calendar/lotto";
import { openPeriodDeep } from "@/server/fortune-calendar/open-period-deep";
import { listBoughtPastPeriods } from "@/server/fortune-calendar/period-deep-view";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";

import { setupWeekPage } from "./support/b09-week-page";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry } from "./support/key-check";
import { resetFortuneCalendar, useNow } from "./support/module-mocks";
import { settle, settleRender } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";
import { findAllByKey, parseHtml } from "../open-to-unlock/support/dom-reading";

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
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/b09-week-page")).libDbFortuneModule }));

afterEach(resetFortuneCalendar);

const KEY_PAIRS = [
  { actual: fcKey("01", "deep_area"), registry: "uxkey:ux.fortune_calendar.01.deep_area" },
  { actual: fcKey("01", "deep_title"), registry: "uxkey:ux.fortune_calendar.01.deep_title" },
  { actual: fcKey("01", "deep_reading"), registry: "uxkey:ux.fortune_calendar.01.deep_reading" },
  { actual: fcKey("01", "date_course"), registry: "uxkey:ux.fortune_calendar.01.date_course" },
  { actual: fcKey("01", "lotto_line"), registry: "uxkey:ux.fortune_calendar.01.lotto_line" },
  { actual: fcKey("01", "past_weeks"), registry: "uxkey:ux.fortune_calendar.01.past_weeks" },
  { actual: fcKey("01", "past_week_item"), registry: "uxkey:ux.fortune_calendar.01.past_week_item" },
  { actual: fcKey("01", "buy_button"), registry: "uxkey:ux.fortune_calendar.01.buy_button" },
  { actual: fcKey("01", "open_button"), registry: "uxkey:ux.fortune_calendar.01.open_button" },
];

const WEEK = "2026-10-12";
const OPEN_AT = kstAt("2026-10-15");
const NEXT_WEEK_AT = kstAt("2026-10-21");
const THIS_WEEK_TITLE = periodDeepMessagesKo("week-deep", WEEK, true).title;
const PAST_WEEK_TITLE = periodDeepMessagesKo("week-deep", WEEK, false).title;

interface DeepArea {
  keys: string[];
  /** 상세 풀이·데이트 코스·로또 줄의 글자를 이 차례로 이은 목록이다. */
  strings: string[];
}

/** 제목 글자로 `deep_area` 하나를 골라 안의 키 목록과 상세 세 문자열 묶음을 읽는다. 없으면 null 이다. */
function deepAreaByTitle(html: string, title: string): DeepArea | null {
  const { document, close } = parseHtml(html);
  try {
    const textOf = (root: Element, key: string) => findAllByKey(root, key).map((node) => (node.textContent ?? "").trim());
    for (const area of findAllByKey(document, fcKey("01", "deep_area"))) {
      if (textOf(area, fcKey("01", "deep_title"))[0] !== title) continue;
      return {
        keys: Array.from(area.querySelectorAll("[data-ux-key]"), (node) => node.getAttribute("data-ux-key") ?? ""),
        strings: [...textOf(area, fcKey("01", "deep_reading")), ...textOf(area, fcKey("01", "date_course")), ...textOf(area, fcKey("01", "lotto_line"))],
      };
    }
    return null;
  } finally {
    close();
  }
}

interface ParsedSnapshot {
  product?: unknown;
  sections?: { reading?: unknown; dateCourse?: { text?: unknown }; lotto?: unknown };
}

/** 스냅숏 문자열을 JSON 으로 읽는다. 비었거나 JSON 이 아니면 null 이라 단언이 기대값 불일치로 실패한다. */
function parseSnapshot(raw: unknown): ParsedSnapshot | null {
  if (typeof raw !== "string") return null;
  try {
    const value: unknown = JSON.parse(raw);
    return value !== null && typeof value === "object" ? (value as ParsedSnapshot) : null;
  } catch {
    return null;
  }
}

function isLottoArray(value: unknown): value is LottoLine[] {
  return (
    Array.isArray(value) &&
    value.length === 5 &&
    value.every((row) => Array.isArray(row) && row.length === 6 && row.every((n) => typeof n === "number" && Number.isInteger(n)))
  );
}

function deepAreaCount(html: string): number {
  const { document, close } = parseHtml(html);
  try {
    return findAllByKey(document, fcKey("01", "deep_area")).length;
  } finally {
    close();
  }
}

/** 지난 주 목록 항목의 링크 주소와 현재 표시(`aria-current`)를 읽는다. */
function pastItems(html: string): { href: string | null; current: string | null }[] {
  const { document, close } = parseHtml(html);
  try {
    return findAllByKey(document, fcKey("01", "past_week_item")).map((node) => {
      const link = node.tagName === "A" ? node : node.querySelector("a");
      return { href: link?.getAttribute("href") ?? null, current: node.getAttribute("aria-current") ?? link?.getAttribute("aria-current") ?? null };
    });
  } finally {
    close();
  }
}

describe("지난 주 다시 보기", () => {
  it("TC-fortune-calendar-010 지난 주에 산 상세를 다음 주에 같은 문자열로 다시 본다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    const preOpen = purchaseSeed("week-deep", "preOpen");
    const store = setupWeekPage({ now: OPEN_AT, purchases: [preOpen] });

    const opened = await settle(() =>
      openPeriodDeep({ product: "week-deep", subjectId: PAIR_X.matchId, periodKey: WEEK }, null, {
        store,
        clock: { now: () => OPEN_AT },
        owners: { ownedResultIds: async () => [] },
        groups: createMemoryGroupStore({}),
      }),
    );
    const afterOpen = await settleRender("match-page", { id: PAIR_X.matchId });
    const recorded = deepAreaByTitle(afterOpen.html, THIS_WEEK_TITLE)?.strings ?? [];

    const snapshot = await settle(() => store.getDeepSnapshot(preOpen.id));
    expect(opened.ok && opened.value.status, "열어보기 결과").toBe("opened");
    expect(snapshot.ok ? snapshot.value : null, "열기 직후 스냅숏").not.toBeNull();
    expect(recorded.length, "기록한 문자열 수(상세 풀이 1·데이트 코스 1·로또 5)").toBe(7);
    const [recordedReading, recordedDateCourse, ...recordedLotto] = recorded;
    const parsed = parseSnapshot(snapshot.ok ? snapshot.value : null);
    const sections = parsed?.sections ?? {};
    expect(parsed?.product, "스냅숏의 상품").toBe("week-deep");
    expect(sections.reading, "스냅숏의 상세 풀이").toBe(recordedReading);
    expect(sections.dateCourse?.text, "스냅숏의 데이트 코스").toBe(recordedDateCourse);
    expect(isLottoArray(sections.lotto), "스냅숏의 로또는 숫자 여섯씩 다섯 줄").toBe(true);
    const lottoRows = isLottoArray(sections.lotto) ? sections.lotto : [];
    expect(lottoRows.map(formatLottoLine), "스냅숏 로또 줄을 formatLottoLine 한 글").toEqual(recordedLotto);
    expect(lottoRows, "스냅숏 로또 숫자").toEqual(lottoLines("m-fc-x", "2026-10-12"));

    useNow(NEXT_WEEK_AT);
    const nextWeek = await settleRender("match-page", { id: PAIR_X.matchId });
    const items = pastItems(nextWeek.html);
    expect(items, "지난 주 항목").toHaveLength(1);
    expect(items[0]?.href ?? "", "지난 주 항목 링크").toContain(`/match/${PAIR_X.matchId}?week=${WEEK}`);
    const thisWeek = deepAreaByTitle(nextWeek.html, THIS_WEEK_TITLE);
    expect(thisWeek?.keys ?? [], "이번 주 자리는 사지 않은 표시").toContain(fcKey("01", "buy_button"));
    expect(thisWeek?.keys ?? []).not.toContain(fcKey("01", "open_button"));

    const selected = await settleRender("match-page", { id: PAIR_X.matchId, searchParams: { week: WEEK } });
    expect(deepAreaByTitle(selected.html, PAST_WEEK_TITLE)?.strings, "고른 지난 주의 문자열").toEqual(recorded);
    expect(pastItems(selected.html)[0]?.current, "고른 항목 표시").toBe("true");

    const listed = await settle(() => listBoughtPastPeriods({ product: "week-deep", subjectId: PAIR_X.matchId, now: NEXT_WEEK_AT }, { store }));
    expect(listed.ok ? listed.value : null, "산 지난 주 목록").toEqual([WEEK]);

    for (const week of ["2026-10-05", "2026-10-13"]) {
      const rejected = await settleRender("match-page", { id: PAIR_X.matchId, searchParams: { week } });
      expect(deepAreaCount(rejected.html), `?week=${week} 의 상세 자리 수`).toBe(1);
    }
  });
});
