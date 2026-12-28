// 일본어 「라이프 패스 넘버」 글의 표와 셈을 엔진으로 다시 얻어 견준다.
import { computeNumerology, computeNumerologyBirth, lunarToSolar } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import names from "../../../../../../packages/narrate/src/locales/ja/names.json";

import { jaGuide, numbersOf } from "./ja-example";

vi.setConfig({ testTimeout: 60_000 });

const guide = jaGuide("life-path-number");
const KEYWORDS = names.numbers as Record<string, { keyword: string }>;

function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let ms = Date.parse(from); ms <= Date.parse(to); ms += 86_400_000) dates.push(new Date(ms).toISOString().slice(0, 10));
  return dates;
}
const digitSum = (digits: string) => [...digits.replaceAll("-", "")].reduce((sum, digit) => sum + Number(digit), 0);
function reduceNumber(value: number): number {
  let n = value;
  while (n > 9 && ![11, 22, 33].includes(n)) n = digitSum(`${n}`);
  return n;
}
const atOnce = (date: string) => computeNumerologyBirth({ date }).raw.lifePath.n;
const parts = (date: string) => date.split("-").map((part) => reduceNumber(Number(part)));
const partSum = (date: string) => parts(date).reduce((sum, n) => sum + n, 0);
const separately = (date: string) => reduceNumber(partSum(date));
const steps = (sum: number, answer: number) => (sum === answer ? `${sum}` : `${sum} \u2192 ${answer}`);
const PERIOD = datesBetween("1950-01-01", "2009-12-31");

describe("ja life-path-number 의 보기", () => {
  it("생일 넷을 두 셈법으로 더한 칸이 엔진과 같다", () => {
    const dates = ["1987-02-13", "1996-07-24", "1996-04-29", "1995-07-02"];
    expect(guide.rows(5).map((row) => [numbersOf(row[0]!), row[1], row[2]])).toEqual(
      dates.map((date) => [date.split("-").map(Number), steps(digitSum(date), atOnce(date)), `${parts(date).join("+")}=${steps(partSum(date), separately(date))}`]),
    );
  });

  it("예순 해에 수마다 나온 날과 한 줄 풀이가 자료와 같다", () => {
    const counts = new Map<number, number>();
    for (const date of PERIOD) counts.set(atOnce(date), (counts.get(atOnce(date)) ?? 0) + 1);
    const rows = [...counts].toSorted((a, b) => a[0] - b[0]).map(([n, days]) => [`${n}`, KEYWORDS[n]!.keyword, days, Number(((days / PERIOD.length) * 100).toFixed(1))]);
    expect(guide.rows(10).map((row) => [row[0], row[1], ...numbersOf(row[2]!)])).toEqual(rows);
    expect(guide.numbers(9)).toEqual([1950, 1, 1, 2009, 12, 31, PERIOD.length]);
    expect(guide.numbers(11).slice(-2)).toEqual([counts.get(33), PERIOD.filter((date) => separately(date) === 33).length]);
    const differing = PERIOD.filter((date) => atOnce(date) !== separately(date)).length;
    expect(guide.numbers(6).slice(-2)).toEqual([100, Math.round((differing / PERIOD.length) * 100)]);
  });

  it("2와 33이 나오지 않는 기간, 음력과 올해의 수가 글과 같다", () => {
    const century = datesBetween("1950-01-01", "2030-12-31");
    const twos = century.filter((date) => atOnce(date) === 2);
    expect([twos.filter((date) => date < "2000").at(-1), twos.find((date) => date > "2000")]).toEqual(["1980-10-10", "2000-07-29"]);
    expect(guide.numbers(13).slice(0, 6)).toEqual([1980, 10, 11, 2000, 7, 28]);
    expect(century.filter((date) => atOnce(date) === 33).slice(-2)).toEqual(["1999-12-20", "2029-09-29"]);
    expect(guide.numbers(14).slice(0, 7)).toEqual([33, 1999, 12, 20, 2029, 9, 29]);

    // 한국 음력과 중국 음력이 같은 날이다.
    for (const offset of [undefined, 480]) expect(lunarToSolar({ year: 1996, month: 7, day: 24, leap: false }, offset)).toEqual({ year: 1996, month: 9, day: 6 });
    expect(guide.numbers(17)).toEqual([1996, 7, 24, 9, 6, atOnce("1996-07-24"), atOnce("1996-09-06")]);

    const { birthday, personalYear } = computeNumerology({ date: "1987-02-13" }, new Date("2027-06-01T00:00:00Z")).raw;
    expect(guide.numbers(20)).toEqual([13, 1, 3, birthday.n, 1987, 2, 13, 2027, 2, 4, 11, 17, 1, 7, personalYear.number.n, 11, 2027]);
  });
});
