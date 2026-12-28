// 영어 글 「How to calculate life path number」 의 표를 엔진과 영어 화면의 글에서 다시 얻어 견준다. 기간을 센 다른 값은 한국어 시험이 센다.
import { computeNumerology, computeNumerologyBirth } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { numbers } from "../../../../../../packages/narrate/src/locales/en/names.json";
import { getGuideArticles } from "@/server/guides/guide-source";

vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July"];
const EXAMPLES = ["1987-02-13", "1996-07-24", "1996-04-29", "1995-07-02"];

const body = getGuideArticles().find((a) => a.lang === "en" && a.slug === "life-path-number")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const digitSum = (digits: string) => [...digits.replaceAll("-", "")].reduce((sum, digit) => sum + Number(digit), 0);
function reduceNumber(value: number): number {
  let n = value;
  while (n > 9 && ![11, 22, 33].includes(n)) n = digitSum(`${n}`);
  return n;
}
const lifePath = (date: string) => computeNumerologyBirth({ date }).raw.lifePath.n;
const steps = (sum: number, answer: number) => (sum === answer ? `${sum}` : `${sum} → ${answer}`);

describe("영어 생명수 글의 보기", () => {
  it("생일 넷을 두 셈법으로 더한 칸이 엔진과 같다", () => {
    const rows = EXAMPLES.map((date) => {
      const [year, month, day] = date.split("-").map(Number) as [number, number, number];
      const parts = [month, day, year].map(reduceNumber);
      const sum = parts.reduce((a, b) => a + b, 0);
      return [`${MONTHS[month - 1]} ${day}, ${year}`, steps(digitSum(date), lifePath(date)), `${parts.join("+")}=${steps(sum, reduceNumber(sum))}`];
    });
    expect(tables[0]).toEqual(rows);
    expect(text).toContain(`2+1+3+1+9+8+7 makes ${digitSum("1987-02-13")}`);
    expect(text).toContain(`7+2+4+1+9+9+6 makes ${digitSum("1996-07-24")}`);
  });

  it("수마다 나온 날과 한 줄 풀이가 엔진과 영어 화면과 같다", () => {
    const counts = new Map<number, number>();
    let total = 0;
    for (let ms = Date.UTC(1950, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += DAY_MS) {
      const n = lifePath(new Date(ms).toISOString().slice(0, 10));
      counts.set(n, (counts.get(n) ?? 0) + 1);
      total += 1;
    }
    // 화면의 한 줄 풀이는 모두 「the one who」 로 시작한다. 표에서는 그 말을 머리에 한 번만 적었다.
    const keywordOf = (n: number) => (numbers as Record<string, { keyword: string }>)[`${n}`]!.keyword;
    expect(tables[1]?.map(([n, line, days]) => [n, `the one who ${line}`, days])).toEqual(
      [...counts].toSorted((a, b) => a[0] - b[0]).map(([n, days]) => [`${n}`, keywordOf(n),`${days.toLocaleString("en-US")} (${((days / total) * 100).toFixed(1)}%)`]),
    );
  });

  it("2027년의 수가 엔진과 같다", () => {
    const { birthday, personalYear } = computeNumerology({ date: "1987-02-13" }, new Date("2027-06-01T00:00:00Z")).raw;
    expect([birthday.n, personalYear.number.n]).toEqual([4, 8]);
    expect(text).toContain("the year 2027 is 2+4+11=17, and 1+7 makes 8");
  });
});
