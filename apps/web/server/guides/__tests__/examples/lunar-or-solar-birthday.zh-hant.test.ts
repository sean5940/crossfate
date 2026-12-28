// 번체 「사주 음력으로 보나요」 글의 표와 셈을 대만 음력(중국 음력, UTC+8)과 타이베이로 다시 얻어 견준다.
import {
  computeNumerologyBirth,
  computePillars,
  computeWestern,
  jdnToSolar,
  julianDayNumber,
  lunarToSolar,
  pillarClock,
  solarToLunar,
  type BirthInput,
  type SolarDate,
} from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { parseBirthFields } from "@/lib/parse";

import { numbersOf, TAIPEI, TAIWAN_OFFSET, zhBirth, zhGuide, zhPillar, zhSign } from "./zh-hant-example";

// 여든 해의 모든 날을 돌린다.
vi.setConfig({ testTimeout: 60_000 });

const [FIRST_YEAR, LAST_YEAR] = [1941, 2020];
/** 사주의 달은 입춘에 시작하는 인월이 1월이다. */
const MONTH_BRANCHES = "인묘진사오미신유술해자축";
const guide = zhGuide("lunar-or-solar-birthday");

const parse = (date: string, calendar: "solar" | "lunar", leapMonth = false) =>
  parseBirthFields({ date, time: "10:00", unknownTime: false, calendar, leapMonth, place: TAIPEI, locale: "zh-hant" });
function birth(...args: Parameters<typeof parse>): BirthInput {
  const parsed = parse(...args);
  if (!parsed.ok) throw new Error(`${args.join(" ")}: ${parsed.error}`);
  return parsed.input;
}

const dateKey = ({ year, month, day }: SolarDate) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const sunSign = (input: BirthInput) => zhSign(computeWestern(input).raw.sun.sign.ko);

/** 여든 해의 음력 달이다. 하루씩 걸으며 초하루를 만날 때마다 하나를 더한다. */
function lunarMonths() {
  const months: { year: number; month: number; leap: boolean; days: number; first: number }[] = [];
  for (let jdn = julianDayNumber(FIRST_YEAR, 1, 1); jdn <= julianDayNumber(LAST_YEAR + 1, 3, 1); jdn += 1) {
    const { year, month, day, leap } = solarToLunar(jdnToSolar(jdn), TAIWAN_OFFSET);
    if (day === 1) months.push({ year, month, leap, days: 1, first: jdn });
    else if (months.length > 0) months.at(-1)!.days = day;
  }
  return months.filter(({ year }) => year >= FIRST_YEAR && year <= LAST_YEAR);
}

describe("zh-hant lunar-or-solar-birthday 표", () => {
  it("같은 숫자를 양력·평달·윤달로 넣은 값이 표와 같다", () => {
    const inputs = [birth("1993-03-20", "solar"), birth("1993-03-20", "lunar"), birth("1993-03-20", "lunar", true)];
    const pillars = inputs.map(computePillars);
    const [dates, ...rest] = guide.rows(6).map((row) => row.slice(1));
    expect(dates!.map(numbersOf)).toEqual(inputs.map(({ date }) => date.split("-").slice(1).map(Number)));
    expect(rest).toEqual([
      ...(["year", "month", "day", "hour"] as const).map((key) => pillars.map((one) => zhPillar(one[key]))),
      inputs.map(sunSign),
      inputs.map((input) => String(computeNumerologyBirth(input).raw.lifePath.n)),
    ]);
    expect(inputs.map((input) => pillarClock(input)?.time)).toEqual(["10:06", "10:06", "10:06"]);
    expect(guide.numbers(7)).toEqual([3, 20, 3, 20, 10, 10, 6]);
  });

  it("서류의 날짜를 대만 음력으로 바꾼 칸이 표와 같고 변환 화면의 한국 음력도 같다", () => {
    const rows = guide.rows(11);
    expect(rows).toHaveLength(4);
    const leaps = rows.map(([paper, converted]) => {
      const [year, month, day] = numbersOf(paper!);
      const solar = { year: year!, month: month!, day: day! };
      const lunar = solarToLunar(solar, TAIWAN_OFFSET);
      expect(lunar.year).toBe(1993);
      expect(numbersOf(converted!)).toEqual([lunar.month, lunar.day]);
      expect(solarToLunar(solar)).toEqual(lunar);
      return lunar.leap;
    });
    expect(leaps).toEqual([false, true, false, false]);
    // 윤달인 줄에만 글자가 하나 더 붙는다.
    expect(rows.map(([, converted]) => /^\d/.test(converted!))).toEqual(leaps.map((leap) => !leap));
  });
});

describe("zh-hant lunar-or-solar-birthday 여든 해를 센 값", () => {
  const months = lunarMonths();

  it("대만 음력의 달과 사주의 달이 같은 날 수가 글과 같다", () => {
    let [days, same] = [0, 0];
    for (let jdn = julianDayNumber(FIRST_YEAR, 1, 1); jdn <= julianDayNumber(LAST_YEAR, 12, 31); jdn += 1) {
      const solar = jdnToSolar(jdn);
      const sajuMonth = MONTH_BRANCHES.indexOf(computePillars(zhBirth(dateKey(solar))).month[1]!) + 1;
      const gap = (((sajuMonth - solarToLunar(solar, TAIWAN_OFFSET).month) % 12) + 12) % 12;
      expect([0, 1, 11]).toContain(gap);
      days += 1;
      if (gap === 0) same += 1;
    }
    expect(guide.numbers(2)).toEqual([1, FIRST_YEAR, LAST_YEAR, days, same]);
    // 글은 나흘에 하루라고 말로 적었다.
    expect(Math.round(days / (days - same))).toBe(4);
  });

  it("같은 숫자의 양력 날과 음력 평달 날을 견준 값이 글과 같다", () => {
    const gaps: number[] = [];
    const same = { day: 0, month: 0, sign: 0 };
    for (const { year, month, leap, days, first } of months) {
      if (leap) continue;
      for (let day = 1; day <= days; day += 1) {
        const jdn = julianDayNumber(year, month, day);
        // 2월 30일처럼 양력에 없는 날짜는 뺀다.
        if (jdnToSolar(jdn).month !== month) continue;
        const [solar, lunar] = [zhBirth(dateKey({ year, month, day })), zhBirth(dateKey(jdnToSolar(first + day - 1)))];
        const [a, b] = [computePillars(solar), computePillars(lunar)];
        gaps.push(first + day - 1 - jdn);
        if (a.day === b.day) same.day += 1;
        if (a.month === b.month) same.month += 1;
        if (sunSign(solar) === sunSign(lunar)) same.sign += 1;
      }
    }
    const { min, max, sum } = gaps.reduce((r, gap) => ({ min: Math.min(r.min, gap), max: Math.max(r.max, gap), sum: r.sum + gap }), { min: Infinity, max: 0, sum: 0 });
    expect(same.day).toBe(0);
    expect(guide.numbers(8)).toEqual([FIRST_YEAR, LAST_YEAR, gaps.length, min, max, Math.round(sum / gaps.length), same.month, same.sign]);
  });

  it("윤달과 29일에서 끝나는 달, 음력 12월이 글과 같다", () => {
    expect(guide.numbers(15)).toEqual([FIRST_YEAR, LAST_YEAR, months.filter(({ leap }) => leap).length]);
    expect(guide.numbers(16)).toEqual([30, 30, 29, months.length, months.filter(({ days }) => days === 29).length, 29, 1993, 3, 3, 30]);
    expect(months.find(({ year, month, leap }) => year === 1993 && month === 3 && leap)?.days).toBe(29);
    expect(parse("1993-03-30", "lunar", true)).toEqual({ ok: false, error: "badLunarDate" });

    const next = months.filter(({ month }) => month === 12).flatMap(({ year, days, first }) => Array.from({ length: days }, (_, i) => jdnToSolar(first + i).year > year));
    expect(next.filter(Boolean).length / next.length).toBeGreaterThan(0.9);
    expect(lunarToSolar({ year: 1993, month: 12, day: 10, leap: false }, TAIWAN_OFFSET)).toEqual({ year: 1994, month: 1, day: 21 });
    expect(guide.numbers(17)).toEqual([12, 12, 1993, 12, 10, 1994, 1, 21, 1993]);
  });
});
