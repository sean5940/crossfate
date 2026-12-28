// 베트남어 음력 생일 글의 표와 셈을 베트남 음력으로 다시 얻어 견준다. 태어난 곳은 하노이다.
import {
  computeNumerologyBirth,
  computePillars,
  computeWestern,
  jdnToSolar,
  julianDayNumber,
  lunarCalendarOffset,
  pillarClock,
  SIGNS,
  solarToLunar,
  type BirthInput,
  type SolarDate,
} from "@crossfate/engines";
import { signName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";

// 여든 해의 모든 날을 돌린다.
vi.setConfig({ testTimeout: 60_000 });

const HANOI = { country: "VN", city: "1581130", name: "Hà Nội", lat: "21.025", lon: "105.841", tz: "Asia/Bangkok" };
const FIRST_YEAR = 1941;
const LAST_YEAR = 2020;
/** 사주의 달은 입춘에 시작하는 인월이 1월이다. */
const MONTH_BRANCHES = "인묘진사오미신유술해자축";
const NAMES = dateToolScreenCopy("vi").names;

const body = getGuideArticles().find(({ lang, slug }) => lang === "vi" && slug === "lunar-or-solar-birthday")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const parse = (date: string, calendar: "solar" | "lunar", leapMonth = false) =>
  parseBirthFields({ date, time: "10:00", unknownTime: false, calendar, leapMonth, place: HANOI, locale: "vi" });

function birth(...args: Parameters<typeof parse>): BirthInput {
  const parsed = parse(...args);
  if (!parsed.ok) throw new Error(`${args.join(" ")}: ${parsed.error}`);
  return parsed.input;
}

const dot = (value: number) => value.toLocaleString("de-DE");
const dateKey = ({ year, month, day }: SolarDate) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
const shortDate = (date: string) => `${Number(date.slice(8, 10))}/${Number(date.slice(5, 7))}`;
const signOf = (input: BirthInput) => signName(SIGNS.findIndex(({ ko }) => ko === computeWestern(input).raw.sun.sign.ko), "vi");
const pillarName = (pillar: string | null | undefined) => {
  const [stem, branch] = pillar as unknown as [keyof typeof NAMES.stems, keyof typeof NAMES.branches];
  return `${NAMES.stems[stem]} ${NAMES.branches[branch]}`;
};
/** 시각 없이 하노이의 자리와 시간대로 센다. */
const onDay = (date: SolarDate): BirthInput => {
  const parsed = parseBirthFields({ date: dateKey(date), time: "", unknownTime: true, place: HANOI });
  if (!parsed.ok) throw new Error(`${dateKey(date)}: ${parsed.error}`);
  return parsed.input;
};

type Calendar = "vietnamese" | "chinese";
const lunarOn = (date: SolarDate, calendar: Calendar = "vietnamese") => solarToLunar(date, lunarCalendarOffset(calendar, date.year));

/** 음력 1941~2020년의 달. 첫날의 율리우스일과 날 수를 담는다. */
function lunarMonths(calendar: Calendar = "vietnamese") {
  const months: { year: number; month: number; leap: boolean; first: number; days: number }[] = [];
  for (let jdn = julianDayNumber(FIRST_YEAR - 1, 12, 1); jdn <= julianDayNumber(LAST_YEAR + 1, 3, 1); jdn += 1) {
    const { year, month, day, leap } = lunarOn(jdnToSolar(jdn), calendar);
    if (year < FIRST_YEAR || year > LAST_YEAR) continue;
    if (day === 1) months.push({ year, month, leap, first: jdn, days: 0 });
    months.at(-1)!.days += 1;
  }
  return months;
}

describe("베트남어 음력 생일 글의 표", () => {
  it("같은 숫자를 양력·평달·윤달로 넣은 값이 표와 같다", () => {
    const inputs = [birth("1993-03-20", "solar"), birth("1993-03-20", "lunar"), birth("1993-03-20", "lunar", true)];
    const pillars = inputs.map(computePillars);
    expect(tables[0]).toEqual([
      ["Ngày dương lịch", ...inputs.map(({ date }) => shortDate(date))],
      ["Trụ năm", ...pillars.map(({ year }) => pillarName(year))],
      ["Trụ tháng", ...pillars.map(({ month }) => pillarName(month))],
      ["Trụ ngày", ...pillars.map(({ day }) => pillarName(day))],
      ["Trụ giờ", ...pillars.map(({ hour }) => pillarName(hour))],
      ["Cung Mặt Trời", ...inputs.map(signOf)],
      ["Số chủ đạo", ...inputs.map((input) => String(computeNumerologyBirth(input).raw.lifePath.n))],
    ]);
    expect(inputs.map((input) => pillarClock(input)?.time)).toEqual(["10:03", "10:03", "10:03"]);
    expect(text).toContain("10 giờ trên đồng hồ là khoảng 10 giờ 3 phút theo Mặt Trời");
  });

  it("서류의 날짜를 베트남 음력으로 바꾼 칸이 표와 같다", () => {
    expect(tables[1]).toHaveLength(4);
    for (const [paper = "", converted] of tables[1] ?? []) {
      const [day, month, year] = paper.split("/").map(Number);
      const lunar = lunarOn({ year: year!, month: month!, day: day! });
      expect(lunar.year).toBe(1993);
      expect(converted).toBe(`${lunar.day}/${lunar.month}${lunar.leap ? " nhuận" : ""}`);
    }
  });
});

describe("베트남어 음력 생일 글이 여든 해를 센 값", () => {
  it("음력 달과 사주의 달이 같은 날 수가 글과 같다", () => {
    let days = 0;
    let same = 0;
    for (let jdn = julianDayNumber(FIRST_YEAR, 1, 1); jdn <= julianDayNumber(LAST_YEAR, 12, 31); jdn += 1) {
      const solar = jdnToSolar(jdn);
      const sajuMonth = MONTH_BRANCHES.indexOf(computePillars(onDay(solar)).month[1]!) + 1;
      const gap = (((sajuMonth - lunarOn(solar).month) % 12) + 12) % 12;
      expect([0, 1, 11]).toContain(gap);
      days += 1;
      if (gap === 0) same += 1;
    }
    expect(text).toContain(`Từ năm ${FIRST_YEAR} đến năm ${LAST_YEAR} có ${dot(days)} ngày, trong đó ${dot(same)} ngày hai số tháng giống nhau.`);
    // 「cứ bốn ngày lại có một ngày」
    expect(Math.round(days / (days - same))).toBe(4);
  });

  it("같은 숫자의 양력 날과 음력 평달 날을 견준 값이 글과 같다", () => {
    const gaps: number[] = [];
    const same = { day: 0, month: 0, sign: 0 };
    for (const { year, month, leap, first, days } of lunarMonths()) {
      if (leap) continue;
      for (let day = 1; day <= days; day += 1) {
        const jdn = julianDayNumber(year, month, day);
        // 2월 30일처럼 양력에 없는 날짜는 뺀다.
        if (jdnToSolar(jdn).month !== month) continue;
        const [solar, lunar] = [onDay({ year, month, day }), onDay(jdnToSolar(first + day - 1))];
        const [a, b] = [computePillars(solar), computePillars(lunar)];
        gaps.push(first + day - 1 - jdn);
        if (a.day === b.day) same.day += 1;
        if (a.month === b.month) same.month += 1;
        if (signOf(solar) === signOf(lunar)) same.sign += 1;
      }
    }
    const range = gaps.reduce(({ min, max, sum }, gap) => ({ min: Math.min(min, gap), max: Math.max(max, gap), sum: sum + gap }), { min: Infinity, max: 0, sum: 0 });
    expect(same.day).toBe(0);
    expect(text).toContain(`Có ${dot(gaps.length)} ngày tồn tại ở cả hai lịch.`);
    expect(text).toContain(`từ ${range.min} đến ${range.max} ngày, trung bình ${Math.round(range.sum / gaps.length)} ngày.`);
    expect(text).toContain(`Chỉ ${dot(same.month)} ngày có cùng trụ tháng và ${dot(same.sign)} ngày có cùng cung Mặt Trời.`);
  });

  it("윤달과 29일에서 끝나는 달과 중국 음력과 초하루가 다른 달의 수가 글과 같다", () => {
    const months = lunarMonths();
    expect(text).toContain(`có ${months.filter(({ leap }) => leap).length} tháng nhuận.`);
    expect(text).toContain(`Trong ${months.length} tháng âm lịch của giai đoạn trên, ${months.filter(({ days }) => days === 29).length} tháng dừng ở ngày 29.`);
    expect(months.find(({ year, month, leap }) => year === 1993 && month === 3 && leap)?.days).toBe(29);
    expect(parse("1993-03-30", "lunar", true)).toEqual({ ok: false, error: "badLunarDate" });

    const chinese = new Set(lunarMonths("chinese").map(({ first }) => first));
    expect(text).toContain(`có ${months.filter(({ first }) => !chinese.has(first)).length} tháng âm lịch mà mùng 1 không trùng với mùng 1 của lịch Trung Quốc.`);
  });

  it("음력 12월은 대개 양력 이듬해다", () => {
    const nextYear = lunarMonths()
      .filter(({ month, leap }) => month === 12 && !leap)
      .flatMap(({ year, first, days }) => Array.from({ length: days }, (_, i) => jdnToSolar(first + i).year > year));
    expect(nextYear.filter(Boolean).length / nextYear.length).toBeGreaterThan(0.9);
    expect(birth("1993-12-10", "lunar").date).toBe("1994-01-21");
    expect(text).toContain("Ngày 10 tháng 12 năm 1993 âm lịch là ngày 21/1/1994 dương lịch.");
  });
});
