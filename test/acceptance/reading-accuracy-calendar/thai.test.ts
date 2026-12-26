/**
 * 태국 요일의 행운 방향과 피할 색(TC-001·002).
 *
 * 2026-12-26 에 두 시험을 고쳤다. 방향의 출처를 찾아 보니 세 요일만이 아니라 여덟 요일을 모두 견줘야 했다.
 * 앞의 TC-002 는 나머지 다섯 요일이 바꾸기 전과 같은지 봤는데 그 다섯에도 틀린 피할 색이 있었다.
 */

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { CalendarBaseDump } from "@/test-support/reading-calendar";
import type { ReferenceSet } from "@/test-support/reading-accuracy";

import { loadEngines, loadReadingAccuracy, loadReadingCalendar } from "./support/calendar";

const loadCorrections = () => import("../../../packages/engines/src/internal/corrections");

const DAYS = {
  sun: { date: "2000-03-19", time: "12:00" },
  mon: { date: "2000-03-13", time: "12:00" },
  tue: { date: "2000-03-14", time: "12:00" },
  wed: { date: "2000-03-15", time: "12:00" },
  wedNight: { date: "2000-03-15", time: "20:00" },
  thu: { date: "2000-03-16", time: "12:00" },
  fri: { date: "2000-03-17", time: "12:00" },
  sat: { date: "2000-03-18", time: "12:00" },
} as const;
type Day = keyof typeof DAYS;
const DAY_KEYS = Object.keys(DAYS) as Day[];

interface ThaiSourceRow {
  day: Day;
  field: "direction" | "avoidColor";
  value: string;
}

/** 출처를 확인하며 바꿀 수 있는 칸. 나머지 칸은 판정이 읽거나 이름이다. */
const SOURCED_FIELDS = ["avoidColor", "color", "colorHex", "direction"];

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

describe("태국 요일 값과 출처", () => {
  it("TC-reading-accuracy-calendar-001 태국 여덟 요일의 행운 방향과 피할 색 열여섯 칸이 출처 표와 같다", async () => {
    const { computeThai } = await loadEngines();
    const actual = DAY_KEYS.flatMap((day) => {
      const { key, direction, avoidColor } = computeThai(DAYS[day]).raw.day;
      return [
        { day: key, field: "direction", value: direction },
        { day: key, field: "avoidColor", value: avoidColor },
      ];
    });
    expect(actual).toEqual(table.values);
  });

  it("TC-reading-accuracy-calendar-002 출처를 확인한 갈래는 요일의 색과 방향만 바꾸고 끄면 바꾸기 전 값이 나온다", async () => {
    const { ALL_CORRECTIONS, NO_CORRECTIONS, computeBirthReadingsWith } = await loadCorrections();
    for (const day of DAY_KEYS) {
      const [before, after] = [NO_CORRECTIONS, ALL_CORRECTIONS].map(
        (corrections) => computeBirthReadingsWith(DAYS[day], corrections).thai.raw.day,
      );
      expect({ direction: before!.direction, avoidColor: before!.avoidColor }, `${day} 바꾸기 전`).toEqual(dump.thaiDays[day]);
      const rest = (value: object) => Object.fromEntries(Object.entries(value).filter(([key]) => !SOURCED_FIELDS.includes(key)));
      expect(rest(after!), `${day} 나머지 칸`).toEqual(rest(before!));
    }
  });
});
