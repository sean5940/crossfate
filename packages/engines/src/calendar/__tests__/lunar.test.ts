import { describe, expect, it, vi } from "vitest";

import { julianDayNumber } from "../../julian";
import { hasLeapMonth, jdnToSolar, lunarToSolar as computeLunarToSolar } from "../../lunar";
import { LUNAR_YEAR_ROWS } from "../lunar-year-table.generated";
import {
  LUNAR_YEAR_TABLE,
  lunarMonthDays,
  lunarToSolar,
  solarToLunar,
  SUPPORTED_YEAR_RANGE,
  type SolarDate,
} from "../lunar";

vi.setConfig({ testTimeout: 60_000 });

const YEARS = Array.from(
  { length: SUPPORTED_YEAR_RANGE.max - SUPPORTED_YEAR_RANGE.min + 1 },
  (_, index) => SUPPORTED_YEAR_RANGE.min + index,
);

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

const dayNumber = ({ year, month, day }: SolarDate) => julianDayNumber(year, month, day);

/** 표의 출처인 `../../lunar` 계산으로 그달 1일의 율리우스일을 센다. */
const computedStart = (year: number, month: number, leap = false) =>
  dayNumber(computeLunarToSolar({ year, month, day: 1, leap }));

describe("음력 달 표", () => {
  it("1940~2030 의 91해를 모두 담고 해마다 평달 열둘과 많아야 윤달 하나가 차례로 있다", () => {
    expect(YEARS).toHaveLength(91);
    expect(Object.keys(LUNAR_YEAR_TABLE).map(Number)).toEqual(YEARS);

    for (const year of YEARS) {
      const months = LUNAR_YEAR_TABLE[year]!;
      expect(months.filter((m) => !m.leap).map((m) => m.month), `${year}년 평달`).toEqual(MONTHS);
      expect(months.filter((m) => m.leap).length, `${year}년 윤달 수`).toBeLessThanOrEqual(1);
      months.forEach((m, index) => {
        if (m.leap) expect(months[index - 1], `${year}년 윤${m.month}월 앞 달`).toMatchObject({ month: m.month, leap: false });
      });
    }
  });

  it("달 머리 날 수 합이 다음 해 설까지의 날 수와 같다", () => {
    expect(Object.keys(LUNAR_YEAR_TABLE)).toHaveLength(91);

    for (const year of YEARS) {
      const months = LUNAR_YEAR_TABLE[year]!;
      const seol = dayNumber(months[0]!.start);
      // 표에 없는 2031년 설만 출처 계산에서 읽는다.
      const nextSeol = LUNAR_YEAR_TABLE[year + 1]?.[0]?.start;
      const end = nextSeol === undefined ? computedStart(year + 1, 1) : dayNumber(nextSeol);

      let start = seol;
      for (const m of months) {
        expect(dayNumber(m.start), `${year}년 ${m.leap ? "윤" : ""}${m.month}월 머리`).toBe(start);
        start += m.days;
      }
      expect(start - seol, `${year}년 날 수`).toBe(end - seol);
    }
  });
});

describe("음양력 변환", () => {
  it("표의 모든 날이 음력에서 양력으로 갔다가 그대로 돌아온다", () => {
    let expectedDay = dayNumber(LUNAR_YEAR_TABLE[1940]![0]!.start);
    const problems: string[] = [];
    for (const year of YEARS) {
      for (const { month, leap, days } of LUNAR_YEAR_TABLE[year]!) {
        for (let day = 1; day <= days; day += 1) {
          const lunar = { year, month, day, leap };
          const solar = lunarToSolar(lunar);
          if (solar === null || dayNumber(solar) !== expectedDay) problems.push(`${JSON.stringify(lunar)} 의 양력`);
          else if (JSON.stringify(solarToLunar(solar)) !== JSON.stringify(lunar)) problems.push(`${JSON.stringify(lunar)} 되돌리기`);
          expectedDay += 1;
        }
      }
    }
    expect(problems.slice(0, 10)).toEqual([]);
  });

  it("없는 날짜와 지원하는 해 밖은 null 이다", () => {
    const smallMonth = LUNAR_YEAR_TABLE[2027]!.find((m) => m.days === 29)!;
    expect(lunarToSolar({ year: 2027, month: smallMonth.month, day: 30, leap: smallMonth.leap })).toBeNull();
    expect(lunarToSolar({ year: 2024, month: 2, day: 1, leap: true })).toBeNull();
    expect(lunarToSolar({ year: 2027, month: 1, day: 0, leap: false })).toBeNull();
    expect(lunarToSolar({ year: 2027, month: 1, day: 1.5, leap: false })).toBeNull();
    expect(lunarToSolar({ year: 1939, month: 12, day: 1, leap: false })).toBeNull();
    expect(lunarToSolar({ year: 2031, month: 1, day: 1, leap: false })).toBeNull();

    expect(solarToLunar({ year: 1990, month: 2, day: 30 })).toBeNull();
    expect(solarToLunar({ year: 1990, month: 5, day: Number.NaN })).toBeNull();
    // 1940년 설(2월 8일) 전날은 음력 1939년이다.
    expect(solarToLunar({ year: 1940, month: 2, day: 7 })).toBeNull();
    expect(solarToLunar({ year: 1940, month: 2, day: 8 })).toEqual({ year: 1940, month: 1, day: 1, leap: false });

    expect(lunarMonthDays(2023, 2, true)).toBe(29);
    expect(lunarMonthDays(2024, 2, true)).toBeNull();
    expect(lunarMonthDays(2027, 13, false)).toBeNull();
  });
});

describe("생성 표", () => {
  // 표를 다시 만들 때는 이 시험이 실패하며 보여 주는 계산 줄을 생성 파일에 옮긴다.
  it("모든 줄이 출처인 lunar 계산과 같다", () => {
    const computedRow = (year: number) => {
      const leapMonth = MONTHS.find((month) => hasLeapMonth(year, month)) ?? 0;
      const starts = MONTHS.flatMap((month) => [
        computedStart(year, month),
        ...(month === leapMonth ? [computedStart(year, month, true)] : []),
      ]);
      starts.push(computedStart(year + 1, 1));
      const sizes = starts.slice(1).map((next, index) => (next - starts[index]! === 30 ? "1" : "0"));
      const seol = jdnToSolar(starts[0]!);
      return JSON.stringify([year, seol.month, seol.day, leapMonth, sizes.join("")]);
    };
    expect(LUNAR_YEAR_ROWS.map((row) => JSON.stringify(row)).join("\n")).toBe(YEARS.map(computedRow).join("\n"));
  });
});
