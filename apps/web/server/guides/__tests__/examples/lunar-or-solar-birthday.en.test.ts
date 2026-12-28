// 영어 글 「Is my birthday lunar or solar calendar?」 의 표와 중국 음력을 견준 셈을 엔진으로 다시 얻는다. 여든 해를 센 다른 값은 한국어 시험이 센다.
import { computeNumerologyBirth, computePillars, computeWestern, LUNAR_YEAR_TABLE, lunarToSolar, SIGNS, solarToLunar, type BirthInput } from "@crossfate/engines";
import { signName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import { getGuideArticles } from "@/server/guides/guide-source";

const NAMES = dateToolScreenCopy("en").names;
const CHINA = 480;
const MONTHS = ["January", "February", "March", "April", "May", "June"];
const SEOUL = { time: "10:00", place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" }, lat: 37.566, lon: 126.978 };

const body = getGuideArticles().find(({ lang, slug }) => lang === "en" && slug === "lunar-or-solar-birthday")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const roman = (pillar: string | null) => {
  if (pillar === null) throw new Error("기둥이 없다");
  const [stem, branch] = pillar as unknown as [keyof typeof NAMES.stems, keyof typeof NAMES.branches];
  return `${NAMES.stems[stem]}-${NAMES.branches[branch]}`;
};
const dateKey = ({ year, month, day }: { year: number; month: number; day: number }) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

describe("영어 lunar-or-solar-birthday 글", () => {
  it("같은 숫자를 세 가지로 읽은 표가 엔진과 같다", () => {
    const lunar = [false, true].map((leap) => lunarToSolar({ year: 1993, month: 3, day: 20, leap })!);
    const inputs: BirthInput[] = ["1993-03-20", ...lunar.map(dateKey)].map((date) => ({ date, ...SEOUL }));
    const pillars = inputs.map(computePillars);
    expect(tables[0]).toEqual([
      ["Solar date", ...inputs.map(({ date }) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${Number(date.slice(8))}`)],
      ["Year pillar", ...pillars.map(({ year }) => roman(year))],
      ["Month pillar", ...pillars.map(({ month }) => roman(month))],
      ["Day pillar", ...pillars.map(({ day }) => roman(day))],
      ["Hour pillar", ...pillars.map(({ hour }) => roman(hour))],
      ["Sun sign", ...inputs.map((input) => signName(SIGNS.findIndex(({ ko }) => ko === computeWestern(input).raw.sun.sign.ko), "en"))],
      ["Life path number", ...inputs.map((input) => String(computeNumerologyBirth(input).raw.lifePath.n))],
    ]);
  });

  it("서류의 날짜를 음력으로 바꾼 칸은 한국 음력과 중국 음력에서 같다", () => {
    expect(tables[1]).toHaveLength(4);
    for (const [paper = "", converted] of tables[1] ?? []) {
      const [, month = "", day, year] = /^(\w+) (\d+), (\d+)$/.exec(paper) ?? [];
      const solar = { year: Number(year), month: MONTHS.indexOf(month) + 1, day: Number(day) };
      const korean = solarToLunar(solar);
      expect(solarToLunar(solar, CHINA)).toMatchObject({ year: korean.year, month: korean.month, day: korean.day, leap: korean.leap });
      expect(converted).toBe(`${korean.leap ? "Leap month" : "Month"} ${korean.month}, day ${korean.day}`);
    }
  });

  it("한국 음력과 중국 음력의 첫날이 다른 달의 수가 글과 같다", () => {
    const months = Array.from({ length: 80 }, (_, index) => LUNAR_YEAR_TABLE[1941 + index]!).flat();
    const chinese = months.map((korean) => ({ korean, at: solarToLunar(korean.start, CHINA) }));
    const moved = chinese.filter(({ at }) => at.day !== 1);
    expect(text).toContain(`That happened in ${moved.length} of the ${months.length} months.`);
    // 첫날은 같은데 달 이름이 다른 해다. 윤달이 든 자리가 두 나라에서 다르다.
    const renamed = chinese.filter(({ korean, at }) => at.day === 1 && (at.month !== korean.month || at.leap !== korean.leap));
    expect(text).toContain(`In ${[...new Set(renamed.map(({ korean }) => korean.start.year))].join(" and ")} the two calendars also put the leap month in different places`);
    expect(months.filter(({ leap }) => leap)).toHaveLength(30);
    expect(text).toContain(`Of the ${months.length} lunar months in those years, ${months.filter(({ days }) => days === 29).length} stopped at 29.`);
  });
});
