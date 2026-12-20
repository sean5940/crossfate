// @vitest-environment node
/**
 * 데이트 코스가 정한 목록 값으로만 엮이는지와 화면에 지역 입력이 없는지를 본다.
 * Key 상수는 uxkey:ux.fortune_calendar.01.lotto_line 과 uxkey:ux.fortune_calendar.01.open_button 과
 * uxkey:ux.fortune_calendar.02.consent_label 과 uxkey:ux.fortune_calendar.02.pay_button 이고 UXDR-0005·UXDR-0006 에 나온다.
 * 페이지를 렌더하므로 모듈 대체는 support/module-mocks.ts 머리 주석의 복사용 줄과 같다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { periodCheckoutScreenElement } from "@/components/fortune-calendar/__tests__/period-screens";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { PreOpenBlock } from "@/components/fortune-calendar/PreOpenBlock";
import { fcKey } from "@/components/fortune-calendar/ux-key";
import { computeWeeklyBasis } from "@/server/fortune-calendar/weekly-basis";
import { buildDateCourse } from "@/server/fortune-calendar/weekly-content";
import {
  DATE_COURSE_ACTIVITIES,
  DATE_COURSE_DAYS,
  DATE_COURSE_PARTS,
  DATE_COURSE_PLACE_KINDS,
} from "@/server/fortune-calendar/weekly-dictionary";
import type { WeeklyBasis } from "@/server/fortune-calendar/weekly-basis";
import type { DateCourse } from "@/server/fortune-calendar/weekly-content";

import { clickByKey } from "./support/b09-open-click";
import { setupWeekPage, textsByKey } from "./support/b09-week-page";
import { weeksFrom } from "./support/b09-weeks";
import { kstAt } from "./support/dates";
import { htmlToText } from "./support/forbidden";
import { expectKeysEqualRegistry } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle, settleRender } from "./support/observe";
import { FIXTURE_PAIRS, PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";
import { React } from "../open-to-unlock/support/web-modules";
import { parseHtml } from "../open-to-unlock/support/dom-reading";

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
  { actual: fcKey("01", "lotto_line"), registry: "uxkey:ux.fortune_calendar.01.lotto_line" },
  { actual: fcKey("01", "open_button"), registry: "uxkey:ux.fortune_calendar.01.open_button" },
  { actual: fcKey("01", "week_area"), registry: "uxkey:ux.fortune_calendar.01.week_area" },
  { actual: fcKey("02", "consent_label"), registry: "uxkey:ux.fortune_calendar.02.consent_label" },
  { actual: fcKey("02", "pay_button"), registry: "uxkey:ux.fortune_calendar.02.pay_button" },
];

const WEEK = "2026-10-12";
const NOW = kstAt("2026-10-15");
const PLACE_KINDS = Object.values(DATE_COURSE_PLACE_KINDS).flat();

interface CourseRow {
  matchId: string;
  week: string;
  basis: WeeklyBasis;
  course: DateCourse;
}

function courseViolations(row: CourseRow): string[] {
  const { course } = row;
  const label = `${row.matchId} ${row.week}`;
  const problems: string[] = [];
  const slots = DATE_COURSE_DAYS.flatMap((day) => DATE_COURSE_PARTS.map((part) => `${day} ${part}`));
  if (!slots.includes(course.timeSlot)) problems.push(`${label}: timeSlot ${JSON.stringify(course.timeSlot)}`);
  if (!PLACE_KINDS.includes(course.placeKind)) problems.push(`${label}: placeKind ${JSON.stringify(course.placeKind)}`);
  const activities: readonly string[] = DATE_COURSE_ACTIVITIES[course.placeKind] ?? [];
  if (!activities.includes(course.activity)) problems.push(`${label}: activity ${JSON.stringify(course.activity)}`);
  if (course.text !== `${course.timeSlot} · ${course.placeKind} · ${course.activity}`) problems.push(`${label}: text ${JSON.stringify(course.text)}`);
  return problems;
}

function basisSignature(basis: WeeklyBasis): string {
  return JSON.stringify([basis.bestDay, basis.personalWeekA, basis.personalWeekB, basis.dominantA]);
}

function courseSignature(course: DateCourse): string {
  return JSON.stringify([course.timeSlot, course.placeKind, course.activity]);
}

/** 같은 주에서 근거가 다른데 고른 값이 하나 이상 다른 짝 쌍이 있는지 본다. */
function hasPairsThatDiffer(rows: readonly CourseRow[]): boolean {
  const byWeek = new Map<string, CourseRow[]>();
  for (const row of rows) byWeek.set(row.week, [...(byWeek.get(row.week) ?? []), row]);
  for (const sameWeek of byWeek.values()) {
    for (let i = 0; i < sameWeek.length; i += 1) {
      for (let j = i + 1; j < sameWeek.length; j += 1) {
        const first = sameWeek[i];
        const second = sameWeek[j];
        if (first === undefined || second === undefined) continue;
        if (basisSignature(first.basis) !== basisSignature(second.basis) && courseSignature(first.course) !== courseSignature(second.course)) return true;
      }
    }
  }
  return false;
}

/**
 * 결제 확인 칸(`consent_label`) 안이 아닌 곳의 입력 요소 수다.
 * `scopeKey` 를 주면 그 Key 요소 안만 센다. 궁합 페이지에는 기존 궁합 상세 결제 폼이 함께 있어서 이번 주 영역으로 좁힌다.
 */
function controlsOutsideConsent(html: string, scopeKey?: string): number {
  const { document, close } = parseHtml(html);
  try {
    const consent = fcKey("02", "consent_label");
    const roots = scopeKey === undefined ? [document.documentElement] : Array.from(document.querySelectorAll(`[data-ux-key="${scopeKey}"]`));
    return roots
      .flatMap((root) => Array.from(root.querySelectorAll("input,select,textarea")))
      .filter((node) => node.closest(`[data-ux-key="${consent}"]`) === null).length;
  } finally {
    close();
  }
}

describe("데이트 코스", () => {
  it("TC-fortune-calendar-014 데이트 코스는 정한 목록 값만으로 엮이고 지역 입력이 없다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);
    const weeks = weeksFrom("2026-01-05", 52);
    const rows: CourseRow[] = FIXTURE_PAIRS.flatMap(({ matchId, pair }) =>
      weeks.map((week) => {
        const basis = computeWeeklyBasis(pair, week);
        return { matchId, week, basis, course: buildDateCourse(basis) };
      }),
    );

    const violations = rows.flatMap(courseViolations);
    expect(violations.length, violations.slice(0, 5).join("; ")).toBe(0);
    expect(rows).toHaveLength(17 * 52);

    // PAIR_X 의 2026-10-12 주 값은 테스트 계획 1절 표 아래 줄의 손계산이다.
    const pairX = computeWeeklyBasis(PAIR_X.pair, WEEK);
    const expectedPlaceKind = DATE_COURSE_PLACE_KINDS.wood[1];
    expect(buildDateCourse(pairX)).toEqual({
      timeSlot: "토요일 오후",
      placeKind: expectedPlaceKind,
      activity: DATE_COURSE_ACTIVITIES[expectedPlaceKind]?.[0],
      text: `토요일 오후 · ${expectedPlaceKind} · ${DATE_COURSE_ACTIVITIES[expectedPlaceKind]?.[0]}`,
    });
    expect(hasPairsThatDiffer(rows), "근거가 다르고 고른 값도 다른 짝 쌍").toBe(true);

    // 연 구매가 있는 궁합 페이지와 결제 화면이다. 열린 쪽에 로또 줄이 있고 결제 화면에 결제 버튼이 있다는 확인을 먼저 둔다.
    setupWeekPage({ now: NOW, purchases: [purchaseSeed("week-deep", "opened")] });
    const page = await settleRender("match-page", { id: PAIR_X.matchId });
    const checkout = await settle(async () => {
      const element = await periodCheckoutScreenElement({ product: "week-deep", subjectId: PAIR_X.matchId, locale: "ko", now: NOW });
      const { renderPageElement } = await import("../open-to-unlock/support/page-env");
      return renderPageElement(element);
    });
    const checkoutHtml = checkout.ok ? checkout.value : "";
    expect(textsByKey(page.html, fcKey("01", "lotto_line")), "연 뒤 궁합 페이지의 로또 줄").toHaveLength(5);
    expect(textsByKey(checkoutHtml, fcKey("02", "pay_button")), "결제 화면의 결제 버튼").toHaveLength(1);
    const weekArea = fcKey("01", "week_area");
    expect(textsByKey(page.html, weekArea), "궁합 페이지의 이번 주 영역").toHaveLength(1);
    const screens = [
      { label: "궁합 페이지의 이번 주 영역", html: page.html, scopeKey: weekArea },
      { label: "결제 화면", html: checkoutHtml, scopeKey: undefined },
    ];
    for (const { label, html, scopeKey } of screens) {
      expect(controlsOutsideConsent(html, scopeKey), `${label}: 결제 확인 칸 밖의 입력 요소 수`).toBe(0);
      for (const word of ["지역", "동네", "위치"]) expect(htmlToText(html), `${label}: ${word}`).not.toContain(word);
    }

    // 열어보기 요청 본문 키는 세 개뿐이다.
    const request = { product: "week-deep", subjectId: PAIR_X.matchId, periodKey: WEEK } as const;
    const clicked = await clickByKey(
      React.createElement(PreOpenBlock<unknown>, {
        screen: "01",
        product: "week-deep",
        toc: [],
        messages: periodDeepMessagesKo("week-deep", WEEK, true).preOpen,
        request,
        onOpened: () => undefined,
      }),
      fcKey("01", "open_button"),
    );
    expect(clicked.found, "열어보기 버튼").toBe(true);
    expect(clicked.calls).toHaveLength(1);
    expect(Object.keys((clicked.calls[0]?.body ?? {}) as object).sort()).toEqual(["periodKey", "product", "subjectId"]);
  });
});
