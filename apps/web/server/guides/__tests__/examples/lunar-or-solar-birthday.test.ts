// 「사주 음력으로 보나요」 글의 표와 셈을 엔진으로 다시 얻어 견준다.
import {
  computeNumerologyBirth,
  computePillars,
  computeWestern,
  jdnToSolar,
  julianDayNumber,
  LUNAR_YEAR_TABLE,
  pillarClock,
  solarToLunar,
  type BirthInput,
  type SolarDate,
} from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideArticle, GuideBlock } from "@/server/guides/guide-types";

// 여든 해의 모든 날을 돌린다.
vi.setConfig({ testTimeout: 60_000 });

const SEOUL = { country: "KR", city: "1835848", name: "서울", lat: "37.566", lon: "126.978", tz: "Asia/Seoul" };
const FIRST_YEAR = 1941;
const LAST_YEAR = 2020;
/** 사주의 달은 입춘에 시작하는 인월이 1월이다. */
const MONTH_BRANCHES = "인묘진사오미신유술해자축";

function article(): GuideArticle {
  const found = getGuideArticles().find(({ lang, slug }) => lang === "ko" && slug === "lunar-or-solar-birthday");
  if (!found) throw new Error("한국어 lunar-or-solar-birthday 글이 없다");
  return found;
}

function table(caption: string): Extract<GuideBlock, { kind: "table" }> {
  for (const block of article().body) if (block.kind === "table" && block.caption === caption) return block;
  throw new Error(`표가 없다: ${caption}`);
}

const text = () => article().body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const parse = (date: string, calendar: "solar" | "lunar", leapMonth = false) =>
  parseBirthFields({ date, time: "10:00", unknownTime: false, calendar, leapMonth, place: SEOUL });

function birth(...args: Parameters<typeof parse>): BirthInput {
  const parsed = parse(...args);
  if (!parsed.ok) throw new Error(`${args.join(" ")}: ${parsed.error}`);
  return parsed.input;
}

const dateKey = ({ year, month, day }: SolarDate) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const shortDate = (date: string) => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8, 10))}일`;
const comma = (value: number) => value.toLocaleString("en-US");
const lunarYears = () => Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => ({ year: FIRST_YEAR + i, months: LUNAR_YEAR_TABLE[FIRST_YEAR + i]! }));

describe("lunar-or-solar-birthday 표", () => {
  it("같은 숫자를 양력·평달·윤달로 넣은 값이 표와 같다", () => {
    const inputs = [birth("1993-03-20", "solar"), birth("1993-03-20", "lunar"), birth("1993-03-20", "lunar", true)];
    const pillars = inputs.map(computePillars);
    expect(table("1993년 3월 20일을 세 가지로 넣은 값").rows).toEqual([
      ["양력 날짜", ...inputs.map(({ date }) => shortDate(date))],
      ["연주", ...pillars.map(({ year }) => year)],
      ["월주", ...pillars.map(({ month }) => month)],
      ["일주", ...pillars.map(({ day }) => day)],
      ["시주", ...pillars.map(({ hour }) => hour)],
      ["별자리(태양)", ...inputs.map((input) => computeWestern(input).raw.sun.sign.ko)],
      ["생명수", ...inputs.map((input) => String(computeNumerologyBirth(input).raw.lifePath.n))],
    ]);
    expect(inputs.every(({ date }) => date.startsWith("1993-"))).toBe(true);
    expect(inputs.map((input) => 10 * 60 + Math.round(pillarClock(input)?.correctionMinutes ?? 0))).toEqual([568, 568, 568]);
    expect(text()).toContain("오전 10시는 서울에서 해의 자리로 치면 9시 28분쯤이에요.");
    // 음력으로 넣은 결과는 바꾼 양력 날짜를 넣은 결과와 같다.
    expect(birth("1993-03-20", "lunar")).toEqual(birth("1993-04-11", "solar"));
  });

  it("서류의 날짜를 음력으로 바꾼 칸이 표와 같다", () => {
    const { rows } = table("서류의 생일이 양력인지 음력인지 가리기(집에서 음력 3월 20일을 챙길 때)");
    expect(rows).toHaveLength(4);
    for (const [paper = "", converted] of rows) {
      const [year, month, day] = [...paper.matchAll(/\d+/g)].map(Number);
      const lunar = solarToLunar({ year: year!, month: month!, day: day! });
      expect(lunar.year).toBe(1993);
      expect(converted).toBe(`${lunar.leap ? "윤" : ""}${lunar.month}월 ${lunar.day}일`);
    }
  });
});

describe("lunar-or-solar-birthday 여든 해를 센 값", () => {
  it("음력 달과 사주의 달이 같은 날 수가 글과 같다", () => {
    let days = 0;
    let same = 0;
    const last = julianDayNumber(LAST_YEAR, 12, 31);
    for (let jdn = julianDayNumber(FIRST_YEAR, 1, 1); jdn <= last; jdn += 1) {
      const solar = jdnToSolar(jdn);
      const sajuMonth = MONTH_BRANCHES.indexOf(computePillars({ date: dateKey(solar) }).month[1]!) + 1;
      const gap = (((sajuMonth - solarToLunar(solar).month) % 12) + 12) % 12;
      expect([0, 1, 11]).toContain(gap);
      days += 1;
      if (gap === 0) same += 1;
    }
    expect(text()).toContain(`${FIRST_YEAR}년부터 ${LAST_YEAR}년까지 ${comma(days)}일을 하루씩 견줬어요. 두 달의 숫자가 같은 날은 ${comma(same)}일이었어요.`);
    // 「나흘에 하루」
    expect(Math.round(days / (days - same))).toBe(4);
  });

  it("같은 숫자의 양력 날과 음력 평달 날을 견준 값이 글과 같다", () => {
    const gaps: number[] = [];
    const same = { day: 0, month: 0, sign: 0 };
    for (const { year, months } of lunarYears()) {
      for (const { month, leap, days, start } of months) {
        if (leap) continue;
        const first = julianDayNumber(start.year, start.month, start.day);
        for (let day = 1; day <= days; day += 1) {
          const jdn = julianDayNumber(year, month, day);
          // 2월 30일처럼 양력에 없는 날짜는 뺀다.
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
    const range = gaps.reduce(({ min, max, sum }, gap) => ({ min: Math.min(min, gap), max: Math.max(max, gap), sum: sum + gap }), { min: Infinity, max: 0, sum: 0 });
    expect(same.day).toBe(0);
    expect(text()).toContain(
      `두 달력에 다 있는 날짜는 ${comma(gaps.length)}개였어요. 음력 날은 같은 숫자의 양력 날보다 ${range.min}일에서 ${range.max}일 늦었어요. 평균은 ${Math.round(range.sum / gaps.length)}일이에요. 일주가 같은 날짜는 하나도 없었어요. 월주가 같은 날짜는 ${comma(same.month)}개, 태양 별자리가 같은 날짜는 ${comma(same.sign)}개였어요.`,
    );
  });

  it("윤달과 29일에서 끝나는 달의 수가 글과 같다", () => {
    const months = lunarYears().flatMap(({ months: list }) => list);
    expect(months.filter(({ leap }) => leap)).toHaveLength(30);
    expect(text()).toContain("윤달은 서른 번 있었어요.");
    expect(text()).toContain(`음력 ${months.length}달 가운데 ${months.filter(({ days }) => days === 29).length}달이 29일에서 끝났어요.`);
    expect(LUNAR_YEAR_TABLE[1993]!.find(({ month, leap }) => month === 3 && leap)?.days).toBe(29);
    expect(parse("1993-03-30", "lunar", true)).toEqual({ ok: false, error: "badLunarDate" });
  });

  it("음력 12월은 대개 양력 이듬해다", () => {
    const starts = lunarYears().flatMap(({ year, months }) => {
      const last = months.at(-1)!;
      const first = julianDayNumber(last.start.year, last.start.month, last.start.day);
      return Array.from({ length: last.days }, (_, i) => jdnToSolar(first + i).year > year);
    });
    expect(starts.filter(Boolean).length / starts.length).toBeGreaterThan(0.9);
    expect(birth("1993-12-10", "lunar").date).toBe("1994-01-21");
    expect(text()).toContain("음력 1993년 12월 10일은 양력 1994년 1월 21일이에요.");
  });
});
