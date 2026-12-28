/** 일본어 「띠가 바뀌는 날」 글의 표와 셈을 견준다. 견주는 상대는 1월 1일과 입춘이다. */
import { computePillars, computeSajuBirth, BRANCHES } from "@crossfate/engines";
import { yearTurn } from "@crossfate/engines/birth-year";
import { solarToLunar } from "@crossfate/engines/date-tools";
import { branchName, stemName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import zodiac from "@/content/zodiac/ja.json";

import { jaGuide, numbersOf } from "./ja-example";

const DAY_MS = 86_400_000;
const [FIRST_YEAR, LAST_YEAR] = [1940, 2030];
const guide = jaGuide("zodiac-year-cutoff");

const turns = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => yearTurn(FIRST_YEAR + i));
const tableTurns = turns.filter(({ year }) => year >= 2020);
/** 1월 1일부터 입춘 전날까지의 날 수다. */
const splitDays = ({ year, ipchun }: (typeof turns)[number]) => (Date.UTC(year, ipchun.date.month - 1, ipchun.date.day) - Date.UTC(year, 0, 1)) / DAY_MS;
/** 돼지는 일본에서 멧돼지라 화면의 이름 대신 줄마다 글자만 본다. */
const signCell = (branch: number) => `${branchName(BRANCHES[branch]!, "ja")}\uff08`;
const sajuBranch = (date: string, time?: string) => computeSajuBirth({ date, ...(time === undefined ? {} : { time }) }).raw.year.branch;

describe("ja zodiac-year-cutoff 의 셈", () => {
  it("첫 표는 1월 1일부터 입춘 전날까지와 두 띠다", () => {
    const shown = guide.rows(9);
    expect(shown.map((row) => numbersOf(row[0]!))).toEqual(tableTurns.map(({ year, ipchun }) => [year, 1, 1, 2, ipchun.date.day - 1]));
    shown.forEach((row, i) => {
      const { ganji, previousGanji, year, ipchun } = tableTurns[i]!;
      expect([row[1]!.slice(0, 2), row[2]!.slice(0, 2)]).toEqual([signCell(ganji.branch), signCell(previousGanji.branch)]);
      // 돼지를 뺀 열한 동물은 띠 화면의 이름과 같다.
      for (const [cell, branch] of [[row[1]!, ganji.branch], [row[2]!, previousGanji.branch]] as const) if (branch !== 11) expect(cell.slice(2, -1)).toBe(zodiac.signs[branch]!.name);
      // 표의 처음과 끝 날은 엔진의 연주도 앞 해다.
      for (const day of [`${year}-01-01`, `${year}-02-0${ipchun.date.day - 1}`]) expect(sajuBranch(day)).toBe(BRANCHES[previousGanji.branch]);
    });
  });

  it("둘째 표는 해 이름, 입춘, 날 수다", () => {
    expect(guide.rows(10).map((row) => [numbersOf(row[0]!), row[1], numbersOf(row[2]!), numbersOf(row[3]!)])).toEqual(
      tableTurns.map((turn) => {
        const [stem, branch] = computePillars({ date: `${turn.year}-06-01` }).year;
        return [[turn.year], `${stemName(stem!, "ja")}${branchName(branch!, "ja")}`, [turn.ipchun.date.month, turn.ipchun.date.day], [splitDays(turn)]];
      }),
    );
    for (const { year, ipchun } of tableTurns) expect(ipchun.basis).toBe(year <= 2027 ? "kasi" : "computed");
    expect(guide.numbers(11)).toEqual([2027, 2028]);
  });

  it("아흔한 해를 센 값이 글과 같다", () => {
    const on = (day: number) => turns.filter(({ ipchun }) => ipchun.date.month === 2 && ipchun.date.day === day).map(({ year }) => year);
    expect(on(3).length + on(4).length + on(5).length).toBe(turns.length);
    expect(guide.numbers(1)).toEqual([FIRST_YEAR, LAST_YEAR, 2, 3, 5, 1, 1, 2, 2, 2, 6]);
    expect(guide.numbers(14)).toEqual([2, 4, FIRST_YEAR, LAST_YEAR, 2, 4, on(4).length, 2, 5, on(5).length, on(5).at(-1), 2, 3, ...on(3), 2021, 2025, 2, 2]);

    const all = (Date.UTC(LAST_YEAR + 1, 0, 1) - Date.UTC(FIRST_YEAR, 0, 1)) / DAY_MS;
    const counts = turns.map(splitDays);
    const split = counts.reduce((sum, days) => sum + days, 0);
    expect(guide.numbers(2)).toEqual([2, 3, 5, turns.length, all, split, Math.round(all / split), 1, Math.min(...counts), Math.max(...counts)]);
  });

  it("한국의 음력설과 입춘의 앞뒤, 2027년 대만의 음력설이 글과 같다", () => {
    const gap = ({ year, newYear, ipchun }: (typeof turns)[number]) => Date.UTC(year, ipchun.date.month - 1, ipchun.date.day) - Date.UTC(year, newYear.month - 1, newYear.day);
    const count = (match: (ms: number) => boolean) => turns.filter((turn) => match(gap(turn))).length;
    const [taiwan, korea] = [yearTurn(2027, "chinese", 480).newYear, yearTurn(2027).newYear];
    expect(guide.numbers(7)).toEqual([
      FIRST_YEAR, LAST_YEAR, count((ms) => ms > 0), count((ms) => ms < 0), count((ms) => ms === 0), 2027, taiwan.month, taiwan.day, korea.month, korea.day,
    ]);
  });

  it("지어낸 생일들의 띠가 글과 같다", () => {
    const [chicken, monkey] = [branchName("유", "ja"), branchName("신", "ja")];
    expect([sajuBranch("1993-01-28"), sajuBranch("1992-10-10"), sajuBranch("1993-03-10")]).toEqual(["신", "신", "유"]);
    expect(guide.numbers(4)).toEqual([1993, 1, 28, 1993, 2, yearTurn(1993).ipchun.date.day]);
    expect(guide.text(4).indexOf(chicken)).toBeGreaterThan(-1);
    expect(guide.text(4).lastIndexOf(monkey)).toBeGreaterThan(guide.text(4).lastIndexOf(chicken));

    expect(solarToLunar("1993-01-28")).toMatchObject({ year: 1993, month: 1, day: 6, leap: false });
    expect(solarToLunar("2027-02-05")).toMatchObject({ year: 2026, month: 12, day: 29, leap: false });
    expect(sajuBranch("2027-02-05")).toBe("미");
    expect(guide.numbers(21)).toEqual([1993, 1, 28, 1993, 1, 6, 2027, 2, 5, 2026, 12, 29]);
  });

  it("2025년 입춘날은 시각으로 사주의 띠가 바뀐다", () => {
    const { ipchun } = yearTurn(2025);
    expect(guide.numbers(13)).toEqual([2025, ipchun.date.month, ipchun.date.day, ipchun.hour - 12, ipchun.minute, 3, 11, 30]);
    expect([sajuBranch("2025-02-03", "15:00"), sajuBranch("2025-02-03", "23:30")]).toEqual(["진", "사"]);
  });
});
