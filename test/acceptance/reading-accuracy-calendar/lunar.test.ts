/** 음력 달 시작을 한국천문연구원 기준값과 견준다(TC-003). */

import dns from "node:dns";
import net from "node:net";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { CalendarBaseDump, LunarMonthStart } from "@/test-support/reading-calendar";
import type { ReferenceSet } from "@/test-support/reading-accuracy";

import { loadDateTools, loadEngines, loadReadingAccuracy, loadReadingCalendar } from "./support/calendar";

vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

type LunarMonthRow = Omit<LunarMonthStart, "via">;

const FROM_YEAR = 1920;
const TO_YEAR = 2030;
const DAY_MS = 86_400_000;
const DIRECTIONS = ["solarToLunar", "lunarToSolar"] as const;

let restoreNetwork: () => void = () => undefined;
let reference: ReferenceSet<LunarMonthRow>;
let dump: CalendarBaseDump;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
  const calendar = await loadReadingCalendar();
  reference = await calendar.loadCalendarReferenceSet<LunarMonthRow>("kasi-lunar-months");
  dump = await calendar.loadCalendarBaseDump();
});

afterAll(() => restoreNetwork());

const monthName = (year: number, month: number, leap: boolean) => `${year}년 ${leap ? "윤" : "평"}${month}월`;
const nameOf = ({ lunarYear, lunarMonth, leap }: LunarMonthRow) => monthName(lunarYear, lunarMonth, leap);
const dayBefore = (date: string) => new Date(Date.parse(date) - DAY_MS).toISOString().slice(0, 10);

/** 묶음이 스스로 지켜야 하는 것 가운데 어긋난 것을 낸다. */
function selfCheck(rows: readonly LunarMonthRow[]): string[] {
  const problems: string[] = [];
  if (rows.length < 1370 || rows.length > 1375) problems.push(`줄 수 ${rows.length}`);
  for (let year = FROM_YEAR; year <= TO_YEAR; year += 1) {
    const months = rows.filter((row) => row.lunarYear === year);
    const leaps = months.filter(({ leap }) => leap).length;
    if (leaps > 1 || months.length !== 12 + leaps) problems.push(`${year}년 달 ${months.length}개, 윤달 ${leaps}개`);
  }
  rows.slice(1).forEach((row, index) => {
    const previous = rows[index]!;
    const days = (Date.parse(row.solarStart) - Date.parse(previous.solarStart)) / DAY_MS;
    if (days !== 29 && days !== 30) problems.push(`${nameOf(previous)} 길이 ${days}일`);
  });
  return problems;
}

/** 달마다 두 목록의 시작일이 다르거나 한쪽에만 있는 곳을 낸다. 윤달이 놓인 순서는 보지 않는다. */
function monthDiffs(actual: readonly LunarMonthRow[], expected: readonly LunarMonthRow[]): string[] {
  const [mine, theirs] = [actual, expected].map((rows) => new Map(rows.map((row) => [nameOf(row), row.solarStart]))) as [
    Map<string, string>,
    Map<string, string>,
  ];
  return [...new Set([...theirs.keys(), ...mine.keys()])]
    .filter((name) => mine.get(name) !== theirs.get(name))
    .map((name) => `${name}: 기준 ${theirs.get(name) ?? "없음"}, 실제 ${mine.get(name) ?? "없음"}`);
}

describe("음력 달 시작", () => {
  it("TC-reading-accuracy-calendar-003 1920~2030년 음력 초하루 기준값이 두 방향 변환과 모두 같고 바꾸기 전 덤프는 2017년 2월에서 다르다", async () => {
    await expect(fetch("https://example.com"), "fetch").rejects.toThrow();
    expect(() => net.connect(443, "example.com"), "net.connect").toThrow();
    expect(() => dns.lookup("example.com", () => undefined), "dns.lookup").toThrow();

    const rows = reference.values;
    expect(reference.source, "기준값 출처").toMatch(/\S/);
    expect(reference.extractedAt, "기준값을 받은 날").toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(selfCheck(rows), "기준값 묶음의 자체 검사").toEqual([]);
    expect(rows.find((row) => nameOf(row) === "2017년 평2월")?.solarStart, "기준값의 2017년 2월").toBe("2017-02-26");

    for (const via of DIRECTIONS) {
      const oldDiffs = monthDiffs(dump.lunarMonths.filter((row) => row.via === via), rows);
      expect(oldDiffs.filter((diff) => diff.startsWith("2017년 평2월:")), `바꾸기 전 ${via} 가 기준값과 다른 2017년 2월`).toHaveLength(1);
    }

    const { solarToLunar } = await loadDateTools();
    const { lunarToSolar } = await loadEngines();
    const solarOf = (row: LunarMonthRow): string => {
      try {
        const { year, month, day } = lunarToSolar({ year: row.lunarYear, month: row.lunarMonth, day: 1, leap: row.leap });
        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      } catch (error) {
        return `오류(${String(error)})`;
      }
    };
    const mismatches = rows.flatMap((row) => {
      const found: string[] = [];
      const what = `${nameOf(row)} 기준 ${row.solarStart}`;
      const first = solarToLunar(row.solarStart);
      const firstName = first === null ? "없음" : `${monthName(first.year, first.month, first.leap)} ${first.day}일`;
      if (firstName !== `${nameOf(row)} 1일`) found.push(`${what}: solarToLunar 가 ${firstName}`);
      const eve = solarToLunar(dayBefore(row.solarStart));
      const eveName = eve === null ? "없음" : `${monthName(eve.year, eve.month, eve.leap)} ${eve.day}일`;
      if (eve === null || eveName.startsWith(`${nameOf(row)} `) || (eve.day !== 29 && eve.day !== 30)) {
        found.push(`${what}: 하루 전 ${dayBefore(row.solarStart)} 이 ${eveName}`);
      }
      const solar = solarOf(row);
      if (solar !== row.solarStart) found.push(`${what}: lunarToSolar 가 ${solar}`);
      return found;
    });
    expect(mismatches, "기준값과 다른 달").toEqual([]);

    const { lunarMonthStarts } = await loadReadingCalendar();
    const listed = lunarMonthStarts(FROM_YEAR, TO_YEAR);
    for (const via of DIRECTIONS) {
      const direction = listed.filter((row) => row.via === via);
      expect(monthDiffs(direction, rows), `${via} 목록에서 기준값과 다른 달`).toEqual([]);
      expect(direction, `${via} 목록의 줄 수`).toHaveLength(rows.length);
    }
  });
});
