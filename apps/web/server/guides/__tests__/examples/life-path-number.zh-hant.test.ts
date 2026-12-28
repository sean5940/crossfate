// 번체 「생명수 구하는 법」 글의 표를 엔진과 번체 화면의 글에서 다시 얻어 견준다. 기간을 센 다른 값은 한국어 시험이 센다.
import { computeNumerology, computeNumerologyBirth, lunarToSolar } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { numbers as NUMBER_WORDS } from "../../../../../../packages/narrate/src/locales/zh-hant/names.json";

import { numbersOf, TAIWAN_OFFSET, zhGuide } from "./zh-hant-example";

vi.setConfig({ testTimeout: 60_000 });

const EXAMPLES = ["1987-02-13", "1996-07-24", "1996-04-29", "1995-07-02"];
/** 민국 원년은 1912년이다. */
const MINGUO_ZERO = 1911;
const guide = zhGuide("life-path-number");

const digitSum = (digits: string) => [...digits.replaceAll("-", "")].reduce((sum, digit) => sum + Number(digit), 0);
function reduceNumber(value: number): number {
  let n = value;
  while (n > 9 && ![11, 22, 33].includes(n)) n = digitSum(`${n}`);
  return n;
}
const lifePath = (date: string) => computeNumerologyBirth({ date }).raw.lifePath.n;
const steps = (sum: number, answer: number) => (sum === answer ? `${sum}` : `${sum} → ${answer}`);

describe("zh-hant life-path-number 의 보기", () => {
  it("생일 넷을 두 셈법으로 더한 칸이 엔진과 같다", () => {
    expect(guide.rows(5).map((row) => [numbersOf(row[0]!), row[1], row[2]])).toEqual(
      EXAMPLES.map((date) => {
        const ymd = date.split("-").map(Number);
        const parts = ymd.map(reduceNumber);
        const sum = parts.reduce((a, b) => a + b, 0);
        return [ymd, steps(digitSum(date), lifePath(date)), `${parts.join("+")}=${steps(sum, reduceNumber(sum))}`];
      }),
    );
  });

  it("수마다 나온 날과 한 줄 풀이가 엔진과 번체 화면과 같다", () => {
    const counts = new Map<number, number>();
    let total = 0;
    for (let ms = Date.UTC(1950, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += 86_400_000) {
      const n = lifePath(new Date(ms).toISOString().slice(0, 10));
      counts.set(n, (counts.get(n) ?? 0) + 1);
      total += 1;
    }
    const words: Record<string, { keyword: string }> = NUMBER_WORDS;
    expect(guide.rows(10).map((row) => [row[0], row[1], numbersOf(row[2]!)])).toEqual(
      [...counts].toSorted((a, b) => a[0] - b[0]).map(([n, days]) => [`${n}`, words[`${n}`]!.keyword, [days, Number(((days / total) * 100).toFixed(1))]]),
    );
    expect(guide.numbers(9)).toEqual([1950, 1, 1, 2009, 12, 31, total]);
  });

  it("두 자리 연도와 민국 연도, 대만 음력 날짜로 더한 답이 글과 같다", () => {
    const short = digitSum("87-02-13");
    const minguo = 1987 - MINGUO_ZERO;
    const minguoSum = digitSum(`${minguo}-02-13`);
    expect(guide.numbers(16)).toEqual([1987, 87, short, lifePath("1987-02-13"), reduceNumber(short), minguo, 2, 13, minguoSum, reduceNumber(minguoSum), 0, 2, 2]);

    const solar = lunarToSolar({ year: 1996, month: 7, day: 24, leap: false }, TAIWAN_OFFSET);
    expect(solar.year).toBe(1996);
    expect(guide.numbers(17)).toEqual([1996, 7, 24, solar.month, solar.day, lifePath("1996-07-24"), lifePath("1996-09-06")]);
  });

  it("재능수와 2027년의 수가 엔진과 같다", () => {
    const { birthday, personalYear } = computeNumerology({ date: "1987-02-13" }, new Date("2027-06-01T00:00:00Z")).raw;
    const parts = [2, 13, 2027].map(reduceNumber);
    const sum = parts.reduce((a, b) => a + b, 0);
    expect(reduceNumber(sum)).toBe(personalYear.number.n);
    expect(guide.numbers(20)).toEqual([13, 1, 3, birthday.n, 1987, 2, 13, 2027, ...parts, sum, 1, 7, personalYear.number.n, 11, 2027]);
  });
});
