// 생명수 글의 표와 본문 숫자를 엔진을 다시 돌려 견준다.
import { computeNumerology, computeNumerologyBirth, lunarToSolar } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideBlock } from "@/server/guides/guide-types";

vi.setConfig({ testTimeout: 60_000 });

const DAY_MS = 86_400_000;

function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let ms = Date.parse(`${from}T00:00:00Z`); ms <= Date.parse(`${to}T00:00:00Z`); ms += DAY_MS) dates.push(new Date(ms).toISOString().slice(0, 10));
  return dates;
}

const partsOf = (date: string) => date.split("-").map(Number) as [number, number, number];
const digitSum = (digits: string) => [...digits.replaceAll("-", "")].reduce((sum, digit) => sum + Number(digit), 0);

/** 엔진이 밖에 내지 않는 줄이는 법. 첫 시험이 모든 날짜에서 엔진과 견준다. */
function reduceNumber(value: number): number {
  let n = value;
  while (n > 9 && ![11, 22, 33].includes(n)) n = digitSum(`${n}`);
  return n;
}

/** 교차운세 셈법. 모든 숫자를 한 번에 더한다. */
const atOnce = (date: string) => computeNumerologyBirth({ date }).raw.lifePath.n;
/** 연, 월, 일을 따로 줄여 더한다. 중간의 마스터 넘버는 그대로 둔다. */
const reducedParts = (date: string) => partsOf(date).map(reduceNumber);
const separateSum = (date: string) => reducedParts(date).reduce((sum, n) => sum + n, 0);
const separately = (date: string) => reduceNumber(separateSum(date));

/** 합을 줄이지 않고 끝나면 합만 적는다. */
const steps = (sum: number, answer: number) => (sum === answer ? `${sum}` : `${sum} → ${answer}`);

const EXAMPLES = ["1987-02-13", "1996-07-24", "1996-04-29", "1995-07-02"];
const PERIOD = datesBetween("1950-01-01", "2009-12-31");

const article = getGuideArticles().find((a) => a.lang === "ko" && a.slug === "life-path-number")!;
const tables = article.body.filter((b): b is Extract<GuideBlock, { kind: "table" }> => b.kind === "table");
const text = article.body.flatMap((b) => (b.kind === "paragraph" ? [b.text] : [])).join("\n");

describe("생명수 글의 보기", () => {
  it("교차운세 셈법은 모든 숫자를 한 번에 더해 줄인 값이다", () => {
    expect(PERIOD.filter((date) => atOnce(date) !== reduceNumber(digitSum(date)))).toEqual([]);
  });

  it("생일 넷을 두 셈법으로 더한 칸이 엔진과 같다", () => {
    const rows = EXAMPLES.map((date) => {
      const [year, month, day] = partsOf(date);
      return [`${year}년 ${month}월 ${day}일`, steps(digitSum(date), atOnce(date)), `${reducedParts(date).join("+")}=${steps(separateSum(date), separately(date))}`];
    });
    expect(tables[0]?.rows).toEqual(rows);
    expect(text).toContain(`1+9+8+7+2+1+3을 더하면 ${digitSum("1987-02-13")}이에요`);
    expect(text).toContain(`1+9+9+6+7+2+4가 ${digitSum("1996-07-24")}이고 3+8이 ${atOnce("1996-07-24")}이에요`);
  });

  it("1950~2009년에 수마다 나온 날과 한 줄 풀이가 엔진과 같다", () => {
    const counts = new Map<number, number>();
    const keywords = new Map<number, string>();
    for (const date of PERIOD) {
      const { n, keyword } = computeNumerologyBirth({ date }).raw.lifePath;
      counts.set(n, (counts.get(n) ?? 0) + 1);
      keywords.set(n, keyword);
    }
    const rows = [...counts]
      .toSorted((a, b) => a[0] - b[0])
      .map(([n, days]) => [`${n}`, keywords.get(n), `${days.toLocaleString("en-US")}일 (${((days / PERIOD.length) * 100).toFixed(1)}%)`]);
    expect(tables[1]?.rows).toEqual(rows);
    expect(text).toContain(`${PERIOD.length.toLocaleString("en-US")}일을 교차운세 셈법으로`);
    expect([...counts].toSorted((a, b) => a[1] - b[1])[0]?.[0]).toBe(2);

    const separate33 = PERIOD.filter((date) => separately(date) === 33).length;
    expect(text).toContain(`한 번에 더하면 ${(counts.get(33) ?? 0).toLocaleString("en-US")}일이고 따로 줄여 더하면 ${separate33}일`);
  });

  it("두 셈법의 답이 다른 짝은 셋뿐이고 백 날에 열네 날이다", () => {
    const differing = PERIOD.filter((date) => atOnce(date) !== separately(date));
    const pairs = new Set(differing.map((date) => [atOnce(date), separately(date)].toSorted((a, b) => a - b).join("-")));
    expect([...pairs].toSorted()).toEqual(["2-11", "4-22", "6-33"]);
    expect(Math.round((differing.length / PERIOD.length) * 100)).toBe(14);
    expect(text).toContain("2와 11, 4와 22, 6과 33뿐");
    expect(text).toContain("백 날에 열네 날쯤");
  });

  it("2와 33이 나오지 않는 기간이 본문과 같다", () => {
    const century = datesBetween("1950-01-01", "2030-12-31");
    const twos = century.filter((date) => atOnce(date) === 2);
    expect(twos.filter((date) => date < "2000").at(-1)).toBe("1980-10-10");
    expect(twos.find((date) => date > "2000")).toBe("2000-07-29");
    expect(text).toContain("1980년 10월 11일부터 2000년 7월 28일까지 태어난 사람은 교차운세 셈법으로 2가 나오지 않아요.");

    expect(Math.min(...datesBetween("1980-10-11", "1999-12-31").map(digitSum))).toBe(21);
    expect(Math.max(...datesBetween("2000-01-01", "2000-07-28").map(digitSum))).toBeLessThan(20);

    const thirtyThrees = century.filter((date) => atOnce(date) === 33);
    expect(thirtyThrees.slice(-2)).toEqual(["1999-12-20", "2029-09-29"]);
    expect(text).toContain("33은 1999년 12월 20일 생일을 끝으로 끊겼다가 2029년 9월 29일에");
    expect(datesBetween("2000-01-01", "2009-12-31").some((date) => separately(date) === 33)).toBe(true);
  });

  it("두 자리 연도와 음력 날짜로 더한 답이 본문과 같다", () => {
    const short = digitSum("87-02-13");
    expect(text).toContain(`합이 ${short}이 되어 답이 ${atOnce("1987-02-13")}에서 ${reduceNumber(short)}으로`);

    const solar = lunarToSolar({ year: 1996, month: 7, day: 24, leap: false });
    expect(solar).toEqual({ year: 1996, month: 9, day: 6 });
    expect(text).toContain("양력으로 9월 6일");
    expect(text).toContain(`그대로 더하면 ${atOnce("1996-07-24")}이고 양력으로 바꿔 더하면 ${atOnce("1996-09-06")}예요`);
  });

  it("재능수와 2027년의 수가 엔진과 같다", () => {
    const { birthday, personalYear } = computeNumerology({ date: "1987-02-13" }, new Date("2027-06-01T00:00:00Z")).raw;
    expect(text).toContain(`1+3으로 ${birthday.n}예요`);
    expect(personalYear.year).toBe(2027);
    expect(text).toContain(`2027년은 ${reduceNumber(2)}+${reduceNumber(13)}+${reduceNumber(2027)}=17이고 1+7이 ${personalYear.number.n}이에요`);
  });
});
