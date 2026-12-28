// @vitest-environment node
// 번체 수비학 해설의 더하기와 답을 엔진을 다시 돌려 견준다.
import { crossRead } from "@crossfate/axes";
import { computeAll, computeNumerology } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { personalYearNumber } from "@/server/fortune-calendar/calendar-math";
import { numbersOf } from "@/server/guides/__tests__/examples/zh-hant-example";

import { reduceNumber } from "../../../../../../packages/engines/src/numerology/index";
import { numbers as NUMBER_WORDS } from "../../../../../../packages/narrate/src/locales/zh-hant/names.json";

import { birthIn, PERSON, writtenIn } from "./person";

const L = "zh-hant";
/** 민국 원년은 1912년이다. */
const MINGUO_ZERO = 1911;
const { tables, text, answers } = writtenIn(L, "numerology");
const paragraphs = text.split("\n");
const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];
const [hour, minute] = PERSON.time.split(":").map(Number) as [number, number];

const digits = (value: string | number) => [...String(value)].map(Number);
const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
const birth = computeNumerology(birthIn(L), new Date("2026-12-28T00:00:00Z")).raw;
const [life, gift] = [birth.lifePath.n, birth.birthday.n];
const personal = (y: number) => personalYearNumber({ year, month, day }, y);
/** 「더하기=합」 뒤에 합이 두 자리면 한 번 더 더한 칸이다. */
function addition(parts: readonly number[]): string {
  const total = sum(parts);
  const first = `${parts.join("+")}=${total}`;
  return total > 9 ? `${first}\uff0c${digits(total).join("+")}=${sum(digits(total))}` : first;
}
const parts = (y: number) => [month, day, sum(digits(y))].map(reduceNumber);
const birthDigits = [year, month, day].flatMap(digits);

describe("zh-hant numerology 의 보기", () => {
  it("세 가지 수의 더하기와 답이 엔진과 같다", () => {
    expect(tables[0]!.rows.map((row) => [row[1], row[2]])).toEqual([
      [addition(birthDigits), `${life}`],
      [addition(digits(day)), `${gift}`],
      [addition(parts(2026)), `${personal(2026)}`],
      [addition(parts(2027)), `${personal(2027)}`],
    ]);
    expect(tables[0]!.rows.map((row) => numbersOf(row[0]!))).toEqual([[], [], [2026], [2027]]);
    expect(numbersOf(tables[0]!.caption)).toEqual([year, month, day]);
    expect(numbersOf(paragraphs[0]!)).toEqual([year, month, day, hour - 12, minute]);
  });

  it("유년수의 세 수를 줄인 풀이가 엔진과 같다", () => {
    const [m, d, y2026] = parts(2026);
    expect(numbersOf(paragraphs[1]!)).toEqual([month, m, day, d, 2026, sum(digits(2026)), y2026, 2027, parts(2027)[2], 1, 9, 2028, personal(2028)]);
  });

  it("두 수의 한 줄 풀이와 몫이 화면과 엔진과 같다", () => {
    const words: Record<string, { keyword: string }> = NUMBER_WORDS;
    expect(numbersOf(paragraphs[2]!)).toEqual([life, gift, life, gift]);
    for (const n of [life, gift]) expect(paragraphs[2]).toContain(words[`${n}`]!.keyword);
    const [a, b] = [birth.lifePath.traits.outward, birth.birthday.traits.outward];
    expect([a, b, a * 2 + b]).toEqual([-1, 2, 0]);
    const a1 = crossRead(computeAll(birthIn(L), new Date("2026-12-28T00:00:00Z"))).verdicts.find((one) => one.axis.id === "A1")!;
    expect(a1.scores.find((one) => one.system === "numerology")!.score).toBe(0);
  });

  it("민국 연도로 더한 답과 줄이기 전 합이 엔진과 같다", () => {
    const minguo = year - MINGUO_ZERO;
    const minguoDigits = [minguo, month, day].flatMap(digits);
    expect(numbersOf(paragraphs[3]!)).toEqual([year, minguo, ...minguoDigits, sum(minguoDigits), reduceNumber(sum(minguoDigits)), life, sum(birthDigits)]);
    expect(paragraphs).toHaveLength(4);
  });
});

describe("zh-hant numerology 의 물음", () => {
  it("서평의 해 말고 다른 숫자가 없다", () => {
    expect(numbersOf(answers[0]!)).toEqual([2000]);
  });

  it("해가 바뀌는 때와 유년수가 엔진과 같다", () => {
    expect(numbersOf(answers[1]!)).toEqual([1, 1, 2026, personal(2026), 2027, personal(2027), 12, 31, 11, 2027, month, day, personal(2027)]);
    // 대만의 12월 31일 밤 11시가 한국의 1월 1일 0시다.
    const yearAt = (at: string) => computeNumerology(birthIn(L), new Date(at)).raw.personalYear.year;
    expect([yearAt("2026-12-31T22:59:59+08:00"), yearAt("2026-12-31T23:00:00+08:00")]).toEqual([2026, 2027]);
  });

  it("다른 더하기로도 같은 답이 나온다", () => {
    expect(numbersOf(answers[2]!)).toEqual([1, 9]);
    expect(numbersOf(answers[3]!)).toEqual([11, 22, 33, life]);
    expect([11, 22, 33].map(reduceNumber)).toEqual([11, 22, 33]);
    expect(reduceNumber(sum([year, month, day].map((one) => reduceNumber(sum(digits(one))))))).toBe(life);
  });
});
