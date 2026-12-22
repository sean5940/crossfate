/** 태국 요일의 행운 방향과 피할 색(TC-001·002). */

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { CalendarBaseDump } from "@/test-support/reading-calendar";
import type { ReferenceSet } from "@/test-support/reading-accuracy";

import { loadEngines, loadReadingAccuracy, loadReadingCalendar } from "./support/calendar";

type SourcedDay = "tue" | "wed" | "wedNight";
type Field = "direction" | "avoidColor";
interface ThaiSourceRow {
  day: SourcedDay;
  field: Field;
  value: string;
  source: { name: string; url: string; checkedAt: string } | "none";
}

const SOURCED_DAYS: Readonly<Record<SourcedDay, { date: string; time: string }>> = {
  tue: { date: "2000-03-14", time: "12:00" },
  wed: { date: "2000-03-15", time: "12:00" },
  wedNight: { date: "2000-03-15", time: "20:00" },
};
const OTHER_DAYS = { mon: "2000-03-13", thu: "2000-03-16", fri: "2000-03-17", sat: "2000-03-18", sun: "2000-03-19" } as const;

let restoreNetwork: () => void = () => undefined;
let table: ReferenceSet<ThaiSourceRow>;
let dump: CalendarBaseDump;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  const calendar = await loadReadingCalendar();
  table = await calendar.loadCalendarReferenceSet<ThaiSourceRow>("thai-source-table");
  dump = await calendar.loadCalendarBaseDump();
});

afterAll(() => restoreNetwork());

async function thaiDayAt(date: string, time: string) {
  const { computeThai } = await loadEngines();
  const { key, direction, avoidColor } = computeThai({ date, time }).raw.day;
  return { key, direction, avoidColor };
}

describe("태국 요일 값과 출처", () => {
  it("TC-reading-accuracy-calendar-001 태국 세 요일 여섯 칸이 출처 표와 같고 칸마다 출처나 출처 없음이 있다", async () => {
    const { THAI_DAY_SOURCE_TABLE, thaiSourceGaps } = await loadEngines();
    const cellsOf = (rows: readonly { day: string; field: string }[]) => rows.map(({ day, field }) => `${day}.${field}`).sort();
    expect(cellsOf(table.values), "출처 표의 칸").toEqual(
      ["tue", "wed", "wedNight"].flatMap((day) => [`${day}.avoidColor`, `${day}.direction`]).sort(),
    );
    const badSources = table.values.filter(
      ({ source }) => source !== "none" && !(source.name !== "" && source.url !== "" && /^\d{4}-\d{2}-\d{2}$/.test(source.checkedAt)),
    );
    expect(badSources, "출처 꼴이 틀린 칸").toEqual([]);

    const expected: Record<string, string> = {};
    const actual: Record<string, string> = {};
    for (const { day, field, value, source } of table.values) {
      const { date, time } = SOURCED_DAYS[day];
      const reading = await thaiDayAt(date, time);
      expect(reading.key, `${date} ${time} 요일`).toBe(day);
      actual[`${day}.${field}`] = reading[field];
      expected[`${day}.${field}`] = source === "none" ? dump.thaiDays[day][field] : value;
    }
    expect(actual, "계산한 여섯 칸").toEqual(expected);

    const declared = table.values.map(({ day, field }) => ({ day, field, ...THAI_DAY_SOURCE_TABLE[day][field] }));
    expect(declared, "엔진의 출처 표").toEqual(table.values);
    expect(cellsOf(thaiSourceGaps()), "출처 없음 칸").toEqual(["tue.direction", "wed.direction", "wedNight.direction"]);
  });

  it("TC-reading-accuracy-calendar-002 나머지 다섯 요일의 행운 방향과 피할 색 열 칸이 바꾸기 전과 같다", async () => {
    for (const [day, date] of Object.entries(OTHER_DAYS) as [keyof typeof OTHER_DAYS, string][]) {
      const { direction, avoidColor } = dump.thaiDays[day];
      expect(await thaiDayAt(date, "12:00"), `${date} 값`).toEqual({ key: day, direction, avoidColor });
    }
  });
});
