/** 출생지 경도와 23시 경계(TC-006), 시각을 모르는 표본의 일주(TC-008). */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { CalendarBaseDump } from "@/test-support/reading-calendar";
import type { ReferenceSet } from "@/test-support/reading-accuracy";

import {
  clockRowAt,
  dayPillarByHand,
  hourPillarByHand,
  loadEngines,
  loadReadingAccuracy,
  loadReadingCalendar,
  sampleFinder,
  wallMs,
  type ClockBoundaryRow,
  type ClockTransitionRow,
  type LongitudeBoundaryHead,
  type LongitudeBoundaryRow,
} from "./support/calendar";

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const MINUTE_MS = 60_000;

let restoreNetwork: () => void = () => undefined;
let table: ReferenceSet<LongitudeBoundaryRow> & LongitudeBoundaryHead;
let history: readonly ClockTransitionRow[];
let dump: CalendarBaseDump;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  const calendar = await loadReadingCalendar();
  table = (await calendar.loadCalendarReferenceSet<LongitudeBoundaryRow>("longitude-zi-boundaries")) as typeof table;
  const clock = await calendar.loadCalendarReferenceSet<ClockBoundaryRow>("korea-clock-boundaries");
  history = (clock as typeof clock & { history: ClockTransitionRow[] }).history;
  dump = await calendar.loadCalendarBaseDump();
});

afterAll(() => restoreNetwork());

/** 출생 순간(UT)에 경도 × 4분을 더한다. 출생지를 고르지 않은 행은 그때의 표준시를 더한다. */
function pillarClockByHand({ input }: LongitudeBoundaryRow): number {
  const time = input.time;
  if (time === null) throw new Error(`${input.id} 에 시각이 없다`);
  const row = clockRowAt(history, input.date, time);
  const utcMs = wallMs(input.date, time) - row.utcOffsetMinutes * MINUTE_MS;
  if (input.birthplace === null) return utcMs + row.standardOffsetMinutes * MINUTE_MS;
  const place = table.birthplaces.find(({ id }) => id === input.birthplace?.city);
  if (place === undefined) throw new Error(`${input.id} 의 출생지가 fixture 머리에 없다`);
  return utcMs + place.lon * 4 * MINUTE_MS;
}

describe("출생지 경도와 23시 경계", () => {
  it("TC-reading-accuracy-calendar-006 경도·23시 경계 표의 모든 행이 기대한 기둥 시계와 일주·시주로 나온다", async () => {
    const engines = await loadEngines();
    const { calendarInput } = await loadReadingCalendar();
    const { name, url, checkedAt } = table.ziRule;
    expect([name, url, checkedAt].filter((part) => part.trim() === ""), "비어 있는 23시대 규칙 출처 칸").toEqual([]);
    expect(new Set(table.birthplaces.map(({ lon }) => lon)).size, "서로 다른 경도 수").toBe(3);
    expect(table.values, "경도·23시 경계 표의 행 수").toHaveLength(20);

    const tableErrors = table.values.filter((row) => {
      const { pillarClock: clock, dayPillar, hourPillar } = row.expected;
      return (
        Math.abs(wallMs(clock.date, clock.time) - pillarClockByHand(row)) > 1 ||
        dayPillar !== dayPillarByHand(clock.date) ||
        hourPillar !== hourPillarByHand(clock.date, clock.time)
      );
    });
    expect(tableErrors.map(({ input }) => input.id), "표가 따로 셈한 값과 다른 행").toEqual([]);

    expect(engines.ZI_HOUR_RULE, "일주가 바뀌는 때").toBe("day_changes_at_00");
    expect(engines.PILLAR_CLOCK_MINUTES_PER_DEGREE, "경도 1도의 분").toBe(4);

    const actual = table.values.map(({ input: spec, expected }) => {
      const input = calendarInput(spec);
      const clock = engines.pillarClock(input);
      const clockMs = clock === null ? Number.NaN : wallMs(clock.date, clock.time) + clock.seconds * 1000;
      const pillars = engines.computePillars(input);
      return {
        id: spec.id,
        place: engines.birthplaceClassOf(input),
        placeId: engines.koreanBirthplaceOf(input)?.id ?? null,
        basis: clock?.basis,
        clockMatches: Math.abs(clockMs - wallMs(expected.pillarClock.date, expected.pillarClock.time)) <= 1,
        day: pillars.day,
        hour: pillars.hour,
      };
    });
    const wanted = table.values.map(({ input: spec, expected }) => ({
      id: spec.id,
      place: spec.birthplace === null ? "empty" : "korea",
      placeId: spec.birthplace?.city ?? null,
      basis: spec.birthplace === null ? "standard" : "mean_solar",
      clockMatches: true,
      day: expected.dayPillar,
      hour: expected.hourPillar,
    }));
    expect(wanted.filter(({ place }) => place === "empty").map(({ id }) => id), "표에서 출생지가 빈 행").toEqual(["lzb-18", "lzb-19", "lzb-20"]);
    expect(actual, "경도·23시 경계 20행").toEqual(wanted);
    expect(engines.LATE_ZI_HOUR_STEM, "23시대 시주의 천간을 세는 날").toBe("next_day");
  });

  it("TC-reading-accuracy-calendar-008 점검 표본 가운데 출생 시각을 모르는 표본은 일주가 바꾸기 전과 같다", async () => {
    const { birthplaceClassOf, computePillars } = await loadEngines();
    const { calendarAuditSample } = await loadReadingCalendar();
    const sample = calendarAuditSample();
    expect(sample.length, "점검 표본 수").toBeGreaterThanOrEqual(1000);
    expect(new Set(sample.map(({ input }) => input.time === undefined)).size, "시각을 아는 표본과 모르는 표본").toBe(2);

    const untimed = sample.filter(({ input }) => input.time === undefined);
    expect(untimed, "시각을 모르는 표본 수").toHaveLength(300);
    const places = untimed.map(({ input }) => birthplaceClassOf(input));
    expect(places.filter((place) => place === "empty").length, "빈 출생지 수").toBeGreaterThanOrEqual(1);
    expect(places.filter((place) => place === "korea").length, "한국 출생지 수").toBeGreaterThanOrEqual(1);

    const sampleOf = sampleFinder(dump);
    const changed = untimed.flatMap(({ id, input }) => {
      const [before, after] = [sampleOf(id).pillars.day, computePillars(input).day];
      return before === after ? [] : [`${id}: 기준 ${before}, 실제 ${after}`];
    });
    expect(changed, "일주가 바뀐 표본").toEqual([]);
  });
});
