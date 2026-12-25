// @vitest-environment node
/** 달력 자료를 정부 발표 숫자와 엔진 셈, 두 곳에 견준다. */
import { JIE_TERM_ORDER, jieEntry } from "@crossfate/engines";
import { solarToLunar } from "@crossfate/engines/date-tools";
import { describe, expect, it } from "vitest";

import { CALENDAR_2027 } from "@/content/calendar";

import { CALENDAR_DAYS, CALENDAR_MONTHS, LONG_RESTS, monthToShow, REST_TOTALS, SON_FREE_DAYS, weeksOf } from "../year-calendar";

const folkDate = (key: string) => CALENDAR_2027.folk.find((day) => day.key === key)?.date;
const holidayDate = (key: string) => CALENDAR_2027.holidays.find((day) => day.key === key)?.date;
const dayAfter = (date: string, days: number) => new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

describe("정부 발표(우주항공청 2027년 월력요항)와 견준다", () => {
  it("일요일과 공휴일은 72일, 토요일까지 쉬면 119일, 사흘 이상 이어 쉬는 때는 열 번이다", () => {
    expect(REST_TOTALS).toEqual({ off: 72, week: 119 });
    expect(LONG_RESTS.map(({ from, to }) => [from.date, to.date])).toEqual([
      ["2027-01-01", "2027-01-03"],
      ["2027-02-06", "2027-02-09"],
      ["2027-02-27", "2027-03-01"],
      ["2027-05-01", "2027-05-03"],
      ["2027-07-17", "2027-07-19"],
      ["2027-08-14", "2027-08-16"],
      ["2027-09-14", "2027-09-16"],
      ["2027-10-02", "2027-10-04"],
      ["2027-10-09", "2027-10-11"],
      ["2027-12-25", "2027-12-27"],
    ]);
  });

  it("발표에 적힌 명절과 한식, 복날의 날짜와 같다", () => {
    expect(["daeboreum", "hansik", "dano", "chobok", "jungbok", "malbok", "chilseok"].map(folkDate)).toEqual([
      "2027-02-21",
      "2027-04-06",
      "2027-06-09",
      "2027-07-20",
      "2027-07-30",
      "2027-08-09",
      "2027-08-08",
    ]);
  });

  it("추석 앞뒤 이틀을 쉬면 9월 11일부터 19일까지 아흐레다", () => {
    const off = new Set([...CALENDAR_DAYS.filter((day) => day.weekday % 6 === 0 || day.holiday !== null).map(({ date }) => date), "2027-09-13", "2027-09-17"]);
    const run = Array.from({ length: 9 }, (_, index) => dayAfter("2027-09-11", index));
    expect(run.at(-1)).toBe("2027-09-19");
    expect(run.every((date) => off.has(date))).toBe(true);
    expect([off.has("2027-09-10"), off.has("2027-09-20")]).toEqual([false, false]);
  });

  it("대체공휴일은 모두 월요일이거나 설 연휴 다음 날이다", () => {
    const substitutes = CALENDAR_2027.holidays.filter(({ substitute }) => substitute);
    expect(substitutes).toHaveLength(7);
    for (const { date, key } of substitutes) {
      expect(new Date(date).getUTCDay(), key).toBe(key === "seollal_substitute" ? 2 : 1);
    }
  });
});

describe("엔진 셈과 견준다", () => {
  it("날마다 적은 음력이 엔진과 같다", () => {
    expect(CALENDAR_DAYS).toHaveLength(365);
    for (const { date, lunar } of CALENDAR_DAYS) {
      const { month, day, leap } = solarToLunar(date) ?? {};
      expect({ month, day, leap }, date).toEqual({ ...lunar, leap: false });
    }
  });

  it("음력으로 정한 날이 그 음력 날짜에 있다", () => {
    const expected: Record<string, [number, number]> = {
      seollal: [1, 1],
      buddha: [4, 8],
      chuseok: [8, 15],
      daeboreum: [1, 15],
      samjinnal: [3, 3],
      dano: [5, 5],
      yudu: [6, 15],
      chilseok: [7, 7],
      baekjung: [7, 15],
      jungyang: [9, 9],
    };
    for (const [key, [month, day]] of Object.entries(expected)) {
      const date = folkDate(key) ?? holidayDate(key);
      expect(CALENDAR_DAYS.find((item) => item.date === date)?.lunar, key).toEqual({ month, day });
    }
  });

  it("열두 절의 시각이 엔진 표와 같다", () => {
    for (const term of JIE_TERM_ORDER) {
      // 엔진은 소한을 앞선 해의 끝 절로 센다.
      const { at } = jieEntry(term === "sohan" ? 2026 : 2027, term);
      const korea = new Date(at.getTime() + 9 * 3_600_000).toISOString().slice(0, 16);
      expect(CALENDAR_2027.terms.find(({ key }) => key === term)?.at, term).toBe(korea);
    }
  });

  it("절기 스물넷이 보름 남짓마다 차례로 든다", () => {
    const times = CALENDAR_2027.terms.map(({ at }) => Date.parse(`${at}Z`) / 86_400_000);
    expect(times).toHaveLength(24);
    times.slice(1).forEach((time, index) => {
      const gap = time - (times[index] ?? 0);
      expect(gap).toBeGreaterThan(14.6);
      expect(gap).toBeLessThan(15.9);
    });
  });

  it("한식은 동지에서 105일째, 복날은 하지 뒤 셋째·넷째 경일과 입추 뒤 첫 경일이다", () => {
    expect(dayAfter("2026-12-22", 105)).toBe(folkDate("hansik"));
    // 2000년 1월 7일이 갑자일이라 경일은 여섯 날 뒤부터 열흘마다 온다.
    const isGyeong = (date: string) => ((Date.parse(date) - Date.parse("2000-01-07")) / 86_400_000) % 10 === 6;
    const nth = (from: string, count: number) => {
      const days = Array.from({ length: 50 }, (_, index) => dayAfter(from, index)).filter(isGyeong);
      return days[count - 1];
    };
    expect([nth("2027-06-21", 3), nth("2027-06-21", 4), nth("2027-08-08", 1)]).toEqual([folkDate("chobok"), folkDate("jungbok"), folkDate("malbok")]);
  });
});

describe("달력 틀", () => {
  it("손 없는 날은 음력 날짜 끝자리가 9나 0이다", () => {
    expect(SON_FREE_DAYS.every(({ lunar }) => [9, 0].includes(lunar.day % 10))).toBe(true);
    expect(SON_FREE_DAYS.slice(0, 2).map(({ date }) => date)).toEqual(["2027-01-06", "2027-01-07"]);
  });

  it("주마다 일곱 칸이고 1월 1일은 금요일 칸에 든다", () => {
    const [january] = CALENDAR_MONTHS;
    const weeks = weeksOf(january?.days ?? []);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0]?.findIndex((day) => day !== null)).toBe(5);
  });

  it("보일 달은 한국 날짜로 고른다", () => {
    expect(monthToShow(new Date("2026-12-25T00:00:00Z"))).toBe(1);
    expect(monthToShow(new Date("2027-04-30T14:59:00Z"))).toBe(4);
    expect(monthToShow(new Date("2027-04-30T15:00:00Z"))).toBe(5);
    expect(monthToShow(new Date("2028-01-02T00:00:00Z"))).toBe(12);
  });
});
