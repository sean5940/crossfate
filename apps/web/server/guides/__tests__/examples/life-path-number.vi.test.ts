// 베트남어 생명수 글의 표를 엔진과 베트남어 화면의 글에서 다시 얻어 견준다. 기간을 센 다른 값은 한국어 시험이 센다.
import { computeNumerologyBirth, lunarToSolar } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

import { numbers } from "../../../../../../packages/narrate/src/locales/vi/names.json";

vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;
const EXAMPLES = ["1987-02-13", "1996-07-24", "1996-04-29", "1995-07-02"];
const body = getGuideArticles().find((a) => a.lang === "vi" && a.slug === "life-path-number")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));

const digitSum = (digits: string) => [...digits.replaceAll("-", "")].reduce((sum, digit) => sum + Number(digit), 0);
function reduceNumber(value: number): number {
  let n = value;
  while (n > 9 && ![11, 22, 33].includes(n)) n = digitSum(`${n}`);
  return n;
}
const lifePath = (date: string) => computeNumerologyBirth({ date }).raw.lifePath.n;
const steps = (sum: number, answer: number) => (sum === answer ? `${sum}` : `${sum} → ${answer}`);

describe("베트남어 생명수 글의 보기", () => {
  it("생일 넷을 두 셈법으로 더한 칸이 엔진과 같다", () => {
    expect(tables[0]).toEqual(EXAMPLES.map((date) => {
      const [year, month, day] = date.split("-").map(Number) as [number, number, number];
      const parts = [day, month, year].map(reduceNumber);
      const sum = parts.reduce((a, b) => a + b, 0);
      return [`${day}/${month}/${year}`, steps(digitSum(date), lifePath(date)), `${parts.join("+")}=${steps(sum, reduceNumber(sum))}`];
    }));
  });

  it("수마다 나온 날과 한 줄 풀이가 엔진과 베트남어 화면과 같다", () => {
    const counts = new Map<number, number>();
    let all = 0;
    for (let ms = Date.UTC(1950, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += DAY_MS) {
      const n = lifePath(new Date(ms).toISOString().slice(0, 10));
      counts.set(n, (counts.get(n) ?? 0) + 1);
      all += 1;
    }
    const upper = (raw: string) => raw.charAt(0).toUpperCase() + raw.slice(1);
    expect(tables[1]).toEqual([...counts].sort(([a], [b]) => a - b).map(([n, days]) => [
      `${n}`,
      upper(numbers[`${n}` as keyof typeof numbers].keyword),
      `${days.toLocaleString("de-DE")} ngày (${((days / all) * 100).toFixed(1).replace(".", ",")}%)`,
    ]));
  });

  it("음력 보기는 베트남 음력으로도 양력 9월 6일이다", () => {
    expect(lunarToSolar({ year: 1996, month: 7, day: 24, leap: false }, 420)).toEqual({ year: 1996, month: 9, day: 6 });
    expect([digitSum("1996-07-24"), digitSum("1996-09-06")].map(reduceNumber)).toEqual([11, 4]);
  });
});
