/** 한국 시계 이력의 경계(TC-004·005). */

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { CalendarBaseDump } from "@/test-support/reading-calendar";
import type { ReferenceSet } from "@/test-support/reading-accuracy";

import {
  asJson,
  dayPillarByHand,
  hourPillarByHand,
  loadEngines,
  loadReadingAccuracy,
  loadReadingCalendar,
  sampleFinder,
  valueDiffs,
  type ClockBoundaryRow,
  type ClockTransitionRow,
} from "./support/calendar";

let restoreNetwork: () => void = () => undefined;
let table: ReferenceSet<ClockBoundaryRow> & { history: ClockTransitionRow[] };
let dump: CalendarBaseDump;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  const calendar = await loadReadingCalendar();
  table = (await calendar.loadCalendarReferenceSet<ClockBoundaryRow>("korea-clock-boundaries")) as typeof table;
  dump = await calendar.loadCalendarBaseDump();
});

afterAll(() => restoreNetwork());

describe("한국 시계 이력의 경계", () => {
  it("TC-reading-accuracy-calendar-004 이력 경계 표의 모든 행이 기대한 출생 순간과 일주·시주로 나온다", async () => {
    const { KOREA_CLOCK_HISTORY, KOREA_CLOCK_HISTORY_SOURCE, birthInstant, computePillars, pillarClock } = await loadEngines();
    const { calendarInput } = await loadReadingCalendar();
    expect(asJson(KOREA_CLOCK_HISTORY), "이력 표").toEqual(table.history);
    const { name, url, checkedAt } = KOREA_CLOCK_HISTORY_SOURCE;
    expect([name, url, checkedAt].filter((part) => part.trim() === ""), "비어 있는 이력 출처 칸").toEqual([]);

    const korean = table.values.flatMap(({ input, expected }) => (expected === null ? [] : [{ spec: input, expected }]));
    const legacy = table.values.filter(({ expected }) => expected === null).map(({ input }) => input);
    expect(korean, "한국 이력을 쓰는 행 수").toHaveLength(24);
    expect(legacy.map(({ id }) => id), "한국 이력을 쓰지 않는 행(해외 도시는 경도만 더한다)").toEqual(["kcb-25"]);
    // 표가 틀리면 새 빌드와 견주는 뜻이 없어 따로 셈한 값과 먼저 맞춘다.
    const tableErrors = korean.filter(({ expected: { pillarClock: clock, dayPillar, hourPillar } }) =>
      dayPillar !== dayPillarByHand(clock.date) || hourPillar !== hourPillarByHand(clock.date, clock.time));
    expect(tableErrors.map(({ spec }) => spec.id), "표의 간지가 따로 셈한 값과 다른 행").toEqual([]);

    const actual = korean.map(({ spec }) => {
      const input = calendarInput(spec);
      const instant = birthInstant(input);
      const clock = pillarClock(input);
      const pillars = computePillars(input);
      return {
        id: spec.id,
        instantUtc: instant === null ? null : new Date(instant.utcMs).toISOString(),
        gap: instant?.gap,
        overlap: instant?.overlap,
        basis: clock?.basis,
        clock: `${clock?.date} ${clock?.time}`,
        day: pillars.day,
        hour: pillars.hour,
      };
    });
    const wanted = korean.map(({ spec, expected }) => ({
      id: spec.id,
      instantUtc: new Date(expected.instantUtc).toISOString(),
      gap: expected.gap,
      overlap: expected.overlap,
      basis: "standard",
      clock: `${expected.pillarClock.date} ${expected.pillarClock.time}`,
      day: expected.dayPillar,
      hour: expected.hourPillar,
    }));
    expect(wanted.filter(({ gap }) => gap).map(({ id }) => id), "표에서 없는 시각인 행").toEqual(["kcb-02"]);
    expect(wanted.filter(({ overlap }) => overlap).map(({ id }) => id), "표에서 겹친 시각인 행").toEqual(["kcb-06", "kcb-09", "kcb-21"]);
    expect(actual, "이력 경계 24행").toEqual(wanted);

    for (const spec of legacy) {
      const input = calendarInput(spec);
      const before = sampleFinder(dump)(spec.id);
      expect(pillarClock(input)?.basis, `${spec.id} 시계 기준`).toBe("mean_solar");
      expect(birthInstant(input)?.utcMs, `${spec.id} 출생 순간`).toBe(before.instantUtcMs);
      expect(asJson(computePillars(input)), `${spec.id} 네 기둥`).toEqual(before.pillars);
    }
  });

  it("TC-reading-accuracy-calendar-005 이력 경계 표의 모든 행이 수비학 값과 태국 요일을 바꾸기 전 그대로 낸다", async () => {
    const { computeBirthReadings } = await loadEngines();
    const { calendarInput } = await loadReadingCalendar();
    const sampleOf = sampleFinder(dump);
    expect(table.values, "이력 경계 표의 행 수").toHaveLength(25);
    const diffs = table.values.flatMap(({ input: spec }) => {
      const { numerology, thai } = computeBirthReadings(calendarInput(spec));
      const before = sampleOf(spec.id);
      return valueDiffs(
        { numerology: asJson(numerology.raw), thaiDayKey: thai.raw.day.key },
        { numerology: before.numerology, thaiDayKey: before.thaiDayKey },
        spec.id,
      );
    });
    expect(diffs, "바꾸기 전과 다른 값").toEqual([]);
  });
});
