/** 영어 글 「Does Chinese zodiac start in February?」 의 셈을 중국 설과 중국 시각으로 다시 얻어 견준다. */
import { computeSajuBirth, solarToLunar } from "@crossfate/engines";
import { yearGanji, yearTurn } from "@crossfate/engines/birth-year";
import { describe, expect, it } from "vitest";

import zodiacCopy from "@/content/zodiac/en.json";
import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";

const DAY_MS = 86_400_000;
const FIRST_YEAR = 1940;
const LAST_YEAR = 2030;
const TABLE_YEARS = Array.from({ length: 11 }, (_, index) => 2020 + index);
/** 중국 표준시가 세계시보다 앞선 분이다. */
const CHINA = 480;
const MONTHS = ["January", "February"];
const NEW_YORK = { country: "US", city: "5128581", name: "New York", lat: "40.714", lon: "-74.006", tz: "America/New_York" };

interface Day {
  year: number;
  month: number;
  day: number;
}

const article = getGuideArticles().find(({ lang, slug }) => lang === "en" && slug === "zodiac-year-cutoff");
const blocks = article?.body ?? [];
const text = [article?.shortAnswer ?? "", ...blocks.flatMap((block) => (block.kind === "paragraph" ? [block.text] : []))].join("\n");
const tables = blocks.flatMap((block) => (block.kind === "table" ? [block.rows] : []));

const stamp = ({ year, month, day }: Day) => Date.UTC(year, month - 1, day);
const label = ({ month, day }: Day) => `${MONTHS[month - 1]!.slice(0, 3)} ${day}`;
const long = ({ month, day }: Day) => `${MONTHS[month - 1]} ${day}`;
const animal = (year: number) => (zodiacCopy.signs as readonly { name: string }[])[yearGanji(year).branch]!.name;
const chinese = (year: number) => yearTurn(year, "chinese", CHINA);
const after = ({ year, month, day }: Day, days: number): Day => {
  const at = new Date(Date.UTC(year, month - 1, day + days));
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() };
};

const turns = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, index) => chinese(FIRST_YEAR + index));
const gapOf = (turn: (typeof turns)[number]) => (stamp(turn.ipchun.date) - stamp(turn.newYear)) / DAY_MS;

describe("영어 띠 기준 글의 셈", () => {
  it("둘째 표는 중국 설과 중국 시각의 입춘이다", () => {
    expect(tables[1]).toEqual(
      TABLE_YEARS.map((year) => {
        const turn = chinese(year);
        return [`${year}`, label(turn.newYear), label(turn.ipchun.date), gapOf(turn) > 0 ? "New Year" : "Spring"];
      }),
    );
    for (const year of TABLE_YEARS) expect(chinese(year).ipchun.basis).toBe(year <= 2027 ? "kasi" : "computed");
  });

  it("첫 표는 두 띠가 다른 생일의 처음과 끝이다", () => {
    const expected = TABLE_YEARS.map((year) => {
      const turn = chinese(year);
      const newYearFirst = gapOf(turn) > 0;
      // 입춘날은 시각을 봐야 해서 뺀다.
      const first = newYearFirst ? turn.newYear : after(turn.ipchun.date, 1);
      const last = after(newYearFirst ? turn.ipchun.date : turn.newYear, -1);
      const range = stamp(first) === stamp(last) ? `${label(first)}, ${year} only` : `${label(first)} – ${label(last)}, ${year}`;
      return [range, animal(newYearFirst ? year : year - 1), animal(newYearFirst ? year - 1 : year)];
    });
    expect(tables[0]).toEqual(expected);
  });

  it("아흔한 해의 범위와 먼저 온 쪽과 띠가 둘인 날의 수가 맞다", () => {
    const order = turns.map(({ newYear }) => newYear).toSorted((a, b) => a.month * 100 + a.day - (b.month * 100 + b.day));
    expect(text).toContain(`The earliest Chinese New Year was ${long(order[0]!)} and the latest was ${long(order.at(-1)!)}.`);
    const same = turns.filter((turn) => gapOf(turn) === 0).map(({ year }) => year);
    expect(turns).toHaveLength(91);
    expect(text).toContain(
      `New Year came first in ${turns.filter((turn) => gapOf(turn) > 0).length} of the 91 years and the start of spring in ${turns.filter((turn) => gapOf(turn) < 0).length}. In ${same.join(" and ")} they fell on the same day.`,
    );
    const between = turns.reduce((sum, turn) => sum + Math.abs(gapOf(turn)) - (gapOf(turn) < 0 ? 1 : 0), 0);
    const total = (Date.UTC(LAST_YEAR + 1, 0, 1) - Date.UTC(FIRST_YEAR, 0, 1)) / DAY_MS;
    expect(text).toContain(`it comes to ${between} of the ${total.toLocaleString("en-US")} days in those 91 years.`);
    expect(Math.round(total / between / 10) * 10).toBe(50);
  });

  it("입춘 날짜마다 센 해의 수가 맞다", () => {
    const on = (day: number) => turns.filter(({ ipchun }) => ipchun.date.month === 2 && ipchun.date.day === day).map(({ year }) => year);
    expect(on(3).length + on(4).length + on(5).length).toBe(turns.length);
    expect(text).toContain(`February 4 in ${on(4).length} of the 91 years. It was February 5 in ${on(5).length} years, the last one ${on(5).at(-1)}`);
    expect(on(3)).toEqual([2017, 2021, 2025, 2029]);
    expect(text).toContain("February 3 in 2017, 2021, 2025 and 2029.");
    for (const year of [2026, 2027]) expect(yearTurn(year, "chinese", -300).ipchun.date).toEqual({ year, month: 2, day: 3 });
  });

  it("한국 설날은 2027년과 2028년에 하루 늦다", () => {
    expect([2027, 2028].map((year) => long(yearTurn(year).newYear))).toEqual(["February 7", "January 27"]);
    expect(text).toContain("a day later in 2027 and 2028, on February 7 and January 27");
    const late = TABLE_YEARS.filter((year) => stamp(yearTurn(year).newYear) !== stamp(chinese(year).newYear));
    expect(late).toEqual([2027, 2028]);
  });

  it("지어낸 두 생일의 음력 해와 띠가 맞다", () => {
    expect(solarToLunar({ year: 1993, month: 1, day: 28 }, CHINA)).toMatchObject({ year: 1993, month: 1, day: 6 });
    expect(solarToLunar({ year: 2027, month: 2, day: 5 }, CHINA)).toMatchObject({ year: 2026, month: 12, day: 29 });
    expect([1993, 1992, 2026, 2027].map(animal)).toEqual(["Rooster", "Monkey", "Horse", "Goat"]);
    expect([long(chinese(1993).newYear), long(chinese(1993).ipchun.date)]).toEqual(["January 23", "February 4"]);
    expect(text).toContain("Chinese New Year was January 23 that year and the start of spring was February 4.");
  });

  it("2025년 입춘날 뉴욕에서는 오전 9시 10분에 사주의 띠가 바뀐다", () => {
    expect(chinese(2025).ipchun).toMatchObject({ hour: 22, minute: 10 });
    expect(yearTurn(2025, "chinese", -300).ipchun).toMatchObject({ date: { year: 2025, month: 2, day: 3 }, hour: 9, minute: 10 });
    const yearBranch = (time: string) => {
      const parsed = parseBirthFields({ date: "2025-02-03", time, unknownTime: false, place: NEW_YORK });
      if (!parsed.ok) throw new Error(parsed.error);
      return computeSajuBirth(parsed.input).raw.year.branch;
    };
    expect(["08:00", "12:00"].map(yearBranch)).toEqual(["진", "사"]);
    expect([2024, 2025].map(animal)).toEqual(["Dragon", "Snake"]);
    expect(text).toContain("10:10 PM on February 3 in China, which was 9:10 AM in New York.");
  });
});
