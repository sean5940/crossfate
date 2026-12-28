/** 태국어 음력 생일 글의 표와, 한국 음력과 중국 음력의 첫날이 다른 달의 수를 엔진에서 다시 얻어 견준다. */
import { computeNumerologyBirth, computePillars, computeWestern, LUNAR_YEAR_TABLE, SIGNS, solarToLunar, type BirthInput } from "@crossfate/engines";
import { branchName, signName, stemName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";

const SEOUL = { country: "KR", city: "1835848", name: "โซล", lat: "37.566", lon: "126.978", tz: "Asia/Seoul" };
const CHINA_OFFSET = 480;
const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย."];

const body = getGuideArticles().find(({ lang, slug }) => lang === "th" && slug === "lunar-or-solar-birthday")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

function birth(calendar: "solar" | "lunar", leapMonth: boolean): BirthInput {
  const parsed = parseBirthFields({ date: "1993-03-20", time: "10:00", unknownTime: false, calendar, leapMonth, place: SEOUL });
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.input;
}
const pillar = (name: string | null) => (name === null ? "" : stemName(name.charAt(0), "th") + branchName(name.charAt(1), "th"));
const shortDate = (date: string) => `${Number(date.slice(8, 10))} ${MONTHS[Number(date.slice(5, 7)) - 1]}`;

describe("태국어 음력 생일 글의 셈", () => {
  it("같은 숫자를 세 가지로 넣은 값이 표와 같다", () => {
    const inputs = [birth("solar", false), birth("lunar", false), birth("lunar", true)];
    const pillars = inputs.map(computePillars);
    expect(tables[0]).toEqual([
      ["วันที่สากล", ...inputs.map(({ date }) => shortDate(date))],
      ["เสาปี", ...pillars.map(({ year }) => pillar(year))],
      ["เสาเดือน", ...pillars.map(({ month }) => pillar(month))],
      ["เสาวัน", ...pillars.map(({ day }) => pillar(day))],
      ["เสายาม", ...pillars.map(({ hour }) => pillar(hour))],
      ["ราศี (ดวงอาทิตย์)", ...inputs.map((input) => signName(SIGNS.findIndex(({ ko }) => ko === computeWestern(input).raw.sun.sign.ko), "th").replace(/^ราศี/, ""))],
      ["เลขชีวิต", ...inputs.map((input) => String(computeNumerologyBirth(input).raw.lifePath.n))],
    ]);
  });

  it("적힌 날짜를 음력으로 바꾼 칸이 한국 음력과도 중국 음력과도 같다", () => {
    expect(tables[1]).toHaveLength(4);
    for (const [paper = "", converted] of tables[1] ?? []) {
      const [day = "", month = "", year = ""] = paper.split(" ");
      const solar = { year: Number(year) - 543, month: MONTHS.indexOf(month) + 1, day: Number(day) };
      const lunar = solarToLunar(solar);
      expect(solarToLunar(solar, CHINA_OFFSET)).toEqual(lunar);
      expect(converted).toBe(`เดือน ${lunar.month}${lunar.leap ? " (อธิกมาส)" : ""} วันที่ ${lunar.day}`);
    }
    expect(solarToLunar({ year: 1994, month: 1, day: 21 })).toEqual({ year: 1993, month: 12, day: 10, leap: false });
  });

  it("한국 음력과 중국 음력의 첫날이 다른 달의 수가 글과 같다", () => {
    const months = Array.from({ length: 80 }, (_, i) => LUNAR_YEAR_TABLE[1941 + i]!).flat();
    const chineseDays = months.map(({ start }) => solarToLunar(start, CHINA_OFFSET).day);
    const differing = chineseDays.filter((day) => day !== 1);
    // 어긋나면 언제나 하루다. 한국의 초하루가 중국에서는 초이틀이거나 앞달의 마지막 날이다.
    expect(differing.every((day) => day === 2 || day >= 29)).toBe(true);
    expect(text).toContain(`มี ${months.length} เดือน จบที่วันที่ 29 อยู่ ${months.filter(({ days }) => days === 29).length} เดือน`);
    expect(text).toContain(`ใน ${months.length} เดือนนี้มี ${differing.length} เดือนที่วันแรกของเดือนในเกาหลีกับในจีนต่างกันหนึ่งวัน`);
    expect(months.filter(({ leap }) => leap)).toHaveLength(30);
  });
});
