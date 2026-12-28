/** 태국어 เลขชีวิต 글에서 พ.ศ. 로 더한 답과 수마다 붙은 풀이를 다시 얻어 견준다. */
import { computeNumerologyBirth } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import thaiNames from "../../../../../../packages/narrate/src/locales/th/names.json";
import { getGuideArticles } from "@/server/guides/guide-source";

const DAY_MS = 86_400_000;
const body = getGuideArticles().find(({ lang, slug }) => lang === "th" && slug === "life-path-number")?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

const digitSum = (digits: string) => [...digits.replaceAll("-", "")].reduce((sum, digit) => sum + Number(digit), 0);
function reduceNumber(value: number): number {
  let n = value;
  while (n > 9 && ![11, 22, 33].includes(n)) n = digitSum(`${n}`);
  return n;
}
/** 해만 불기로 바꿔 모든 숫자를 한 번에 더한다. */
const buddhistSum = (date: string) => digitSum(`${Number(date.slice(0, 4)) + 543}${date.slice(4)}`);

describe("태국어 생명수 글의 셈", () => {
  it("불기로 더한 답은 서기로 더한 답과 하루도 같지 않다", () => {
    let days = 0;
    let same = 0;
    const counts = new Map<number, number>();
    for (let ms = Date.UTC(1950, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += DAY_MS) {
      const date = new Date(ms).toISOString().slice(0, 10);
      const { n } = computeNumerologyBirth({ date }).raw.lifePath;
      days += 1;
      counts.set(n, (counts.get(n) ?? 0) + 1);
      if (reduceNumber(buddhistSum(date)) === n) same += 1;
    }
    expect(same).toBe(0);
    expect(text).toContain(`เราลองกับ ${days.toLocaleString("en-US")} วันเดิม ใช้ พ.ศ. แล้วไม่ตรงกับ ค.ศ. เลยสักวัน`);
    const sum = buddhistSum("1987-02-13");
    expect(text).toContain(`ถ้าใช้ พ.ศ. ${1987 + 543} แทน ผลรวมจะเป็น ${sum} แล้วได้ ${reduceNumber(sum)}`);

    const keywords = thaiNames.numbers as Record<string, { keyword: string }>;
    expect(tables[1]).toEqual(
      [...counts]
        .toSorted((a, b) => a[0] - b[0])
        .map(([n, count]) => [`${n}`, keywords[n]!.keyword, `${count.toLocaleString("en-US")} วัน (${((count / days) * 100).toFixed(1)}%)`]),
    );
  });
});
