// 일본어 「음력과 양력 생일」 글의 표와 셈을 견준다. 음력은 일본어 변환 화면과 같은 한국 음력이다.
import {
  computeNumerologyBirth,
  computePillars,
  computeWestern,
  jdnToSolar,
  julianDayNumber,
  LUNAR_YEAR_TABLE,
  lunarToSolar,
  pillarClock,
  SIGNS,
  solarToLunar,
  type SolarDate,
} from "@crossfate/engines";
import { signName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { readInput } from "@/lib/lunar/convert";

import { jaBirth, jaGuide, jaPillar, numbersOf } from "./ja-example";

vi.setConfig({ testTimeout: 60_000 });

const [FIRST_YEAR, LAST_YEAR] = [1941, 2020];
/** 사주의 달은 입춘에 시작하는 인월이 1월이다. */
const MONTH_BRANCHES = "인묘진사오미신유술해자축";
const guide = jaGuide("lunar-or-solar-birthday");

const pad = (value: number) => String(value).padStart(2, "0");
const dateKey = ({ year, month, day }: SolarDate) => `${year}-${pad(month)}-${pad(day)}`;
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => ({ year: FIRST_YEAR + i, months: LUNAR_YEAR_TABLE[FIRST_YEAR + i]! }));
const MONTHS = YEARS.flatMap(({ months }) => months);

describe("ja lunar-or-solar-birthday 보기", () => {
  it("같은 숫자를 세 가지로 읽은 표가 엔진과 같다", () => {
    const dates = ["1993-03-20", ...[false, true].map((leap) => dateKey(lunarToSolar({ year: 1993, month: 3, day: 20, leap })!))];
    const inputs = dates.map((date) => jaBirth(date, "10:00"));
    const pillars = inputs.map(computePillars);
    const rows = guide.rows(6);
    expect(rows[0]!.slice(1).map(numbersOf)).toEqual(dates.map((date) => date.split("-").slice(1).map(Number)));
    expect(rows.slice(1).map((row) => row.slice(1))).toEqual([
      ...(["year", "month", "day", "hour"] as const).map((key) => pillars.map((one) => jaPillar(one[key]!))),
      inputs.map((input) => signName(SIGNS.findIndex(({ ko }) => ko === computeWestern(input).raw.sun.sign.ko), "ja")),
      inputs.map((input) => String(computeNumerologyBirth(input).raw.lifePath.n)),
    ]);
    expect(pillarClock(inputs[0]!)?.time).toBe("10:18");
    expect(guide.numbers(7)).toEqual([3, 20, 3, 20, 10, 10, 18]);
  });

  it("서류의 날짜를 음력으로 바꾼 칸이 표와 같다", () => {
    for (const [paper, converted, , ...rest] of guide.rows(11)) {
      const [year, month, day] = numbersOf(paper!);
      const lunar = solarToLunar({ year: year!, month: month!, day: day! });
      expect(rest).toEqual([]);
      expect(lunar.year).toBe(1993);
      expect(numbersOf(converted!)).toEqual([lunar.month, lunar.day]);
      // 윤달이면 달 앞에 한 글자가 붙는다.
      expect(/^\d/.test(converted!)).toBe(!lunar.leap);
    }
  });

  it("변환 화면은 그해에 있는 읽기만 답으로 낸다", () => {
    const ways = (year: number, month: number, day: number) => {
      const reading = readInput({ year: String(year), month: String(month), day: String(day), leap: false });
      return reading.kind === "answers" ? reading.answers.map(({ way }) => way) : [];
    };
    expect(ways(1993, 3, 20)).toEqual(["lunar", "leap", "solar"]);
    expect(ways(1994, 3, 20)).toEqual(["lunar", "solar"]);
    // 1993년 윤3월은 29일까지라 30일을 넣으면 윤달 답이 없다.
    expect(ways(1993, 3, 30)).not.toContain("leap");
    expect(guide.numbers(16)).toEqual([30, 30, 29, MONTHS.length, MONTHS.filter(({ days }) => days === 29).length, 29, 1993, 3, 29, 3, 30]);
    expect(lunarToSolar({ year: 1993, month: 12, day: 10, leap: false })).toEqual({ year: 1994, month: 1, day: 21 });
    expect(guide.numbers(17)).toEqual([12, 12, 1993, 12, 10, 1994, 1, 21, 1993]);
  });
});

describe("ja lunar-or-solar-birthday 여든 해를 센 값", () => {
  it("음력 달과 사주의 달이 같은 날 수가 글과 같다", () => {
    let [days, same] = [0, 0];
    for (let jdn = julianDayNumber(FIRST_YEAR, 1, 1); jdn <= julianDayNumber(LAST_YEAR, 12, 31); jdn += 1) {
      const solar = jdnToSolar(jdn);
      days += 1;
      if (MONTH_BRANCHES.indexOf(computePillars({ date: dateKey(solar) }).month[1]!) + 1 === solarToLunar(solar).month) same += 1;
    }
    expect(guide.numbers(2)).toEqual([1, FIRST_YEAR, LAST_YEAR, days, same, Math.round(days / (days - same)), 1]);
  });

  it("같은 숫자의 양력 날과 음력 평달 날을 견준 값이 글과 같다", () => {
    const gaps: number[] = [];
    const same = { day: 0, month: 0, sign: 0 };
    for (const { year, months } of YEARS) {
      for (const { month, leap, days, start } of months) {
        if (leap) continue;
        const first = julianDayNumber(start.year, start.month, start.day);
        for (let day = 1; day <= days; day += 1) {
          const jdn = julianDayNumber(year, month, day);
          if (jdnToSolar(jdn).month !== month) continue;
          const [solar, lunar] = [{ date: dateKey({ year, month, day }) }, { date: dateKey(jdnToSolar(first + day - 1)) }];
          const [a, b] = [computePillars(solar), computePillars(lunar)];
          gaps.push(first + day - 1 - jdn);
          if (a.day === b.day) same.day += 1;
          if (a.month === b.month) same.month += 1;
          if (computeWestern(solar).raw.sun.sign.ko === computeWestern(lunar).raw.sun.sign.ko) same.sign += 1;
        }
      }
    }
    const [min, max, sum] = gaps.reduce(([low, high, all], gap) => [Math.min(low!, gap), Math.max(high!, gap), all! + gap], [Infinity, 0, 0]);
    expect(same.day).toBe(0);
    expect(guide.numbers(8)).toEqual([FIRST_YEAR, LAST_YEAR, gaps.length, min, max, Math.round(sum! / gaps.length), same.month, same.sign]);
  });

  it("일본 시각으로 셈한 음력과는 모두 같고 중국 음력과는 첫날이 다른 달이 있다", () => {
    const firstDay = (offset: number) => MONTHS.filter(({ start }) => solarToLunar(start, offset).day === 1).length;
    for (const { month, leap, start } of MONTHS) expect(solarToLunar(start, 540)).toMatchObject({ month, day: 1, leap });
    // 첫날은 같은데 달 이름이 다른 해다. 윤달이 든 자리가 두 나라에서 다르다.
    const renamed = MONTHS.filter(({ month, leap, start }) => {
      const chinese = solarToLunar(start, 480);
      return chinese.day === 1 && (chinese.month !== month || chinese.leap !== leap);
    });
    expect(guide.numbers(10)).toEqual([1993, 3, 20, FIRST_YEAR, LAST_YEAR, MONTHS.length, MONTHS.length - firstDay(480), ...new Set(renamed.map(({ start }) => start.year))]);
    expect(guide.numbers(15)).toEqual([FIRST_YEAR, LAST_YEAR, MONTHS.filter(({ leap }) => leap).length]);
  });
});
