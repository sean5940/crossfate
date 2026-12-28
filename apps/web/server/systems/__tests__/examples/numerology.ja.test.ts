// 일본어 「수비학」 쪽의 보기와 물음에 적은 덧셈과 답을 엔진으로 다시 셈해 견준다.
import { crossRead } from "@crossfate/axes";
import { computeAll, computeNumerology, computeNumerologyBirth } from "@crossfate/engines";
import { axisNames, numberName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { reduceNumber } from "../../../../../../packages/engines/src/numerology/index";
import names from "../../../../../../packages/narrate/src/locales/ja/names.json";
import { personalYearNumber } from "../../../fortune-calendar/calendar-math";
import { numbersOf } from "../../../guides/__tests__/examples/ja-example";
import { birthIn, PERSON, writtenIn } from "./person";

const page = writtenIn("ja", "numerology");
const paragraphs = page.text.split("\n");
const [, newYear, letters, other] = page.answers;
const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];

const raw = computeNumerologyBirth(birthIn("ja")).raw;
const digits = (text: string) => [...text].map(Number);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const keyword = (n: number) => (names.numbers as Record<string, { keyword: string }>)[String(n)]!.keyword;
/** 올해 운세의 문장을 고르는 수다. 엔진의 개인년과 달리 마지막 11과 22도 한 자리로 줄인다. */
const yearNumber = (of: number) => personalYearNumber({ year, month, day }, of);

describe("ja 수비학 보기", () => {
  const rows = page.tables[0]!.rows;
  const birthDigits = [...digits(String(year)), ...digits(String(month)), ...digits(String(day))];

  it("날짜와 시각이 보기의 사람이다", () => {
    const [hour, minute] = PERSON.time.split(":").map(Number);
    expect(numbersOf(paragraphs[0]!)).toEqual([year, month, day, hour! - 12, minute]);
    expect(numbersOf(page.tables[0]!.caption)).toEqual([year, month, day]);
  });

  it("표의 덧셈과 답이 엔진과 같다", () => {
    const total = sum(birthDigits);
    expect(numbersOf(rows[0]![1]!)).toEqual([...birthDigits, total, ...digits(String(total))]);
    expect(numbersOf(rows[1]![1]!)).toEqual(digits(String(day)));
    expect(rows.map((row) => Number(row[2]))).toEqual([raw.lifePath.n, raw.birthday.n, yearNumber(2026), yearNumber(2027)]);
    expect(rows.slice(2).map((row) => numbersOf(row[0]!)[0])).toEqual([2026, 2027]);
    const parts = (of: number) => [reduceNumber(month), reduceNumber(day), reduceNumber(sum(digits(String(of))))];
    expect(numbersOf(rows[2]![1]!)).toEqual(parts(2026));
    const total2027 = sum(parts(2027));
    expect(numbersOf(rows[3]![1]!)).toEqual([...parts(2027), total2027, ...digits(String(total2027))]);
  });

  it("해마다의 수가 하나씩 나아가고 2028년에 1로 돌아온다", () => {
    const yearSum = (of: number) => sum(digits(String(of)));
    expect(numbersOf(paragraphs[1]!)).toEqual([2026, yearSum(2026), reduceNumber(yearSum(2026)), 2027, yearSum(2027), 11, 9, 2028, yearNumber(2028)]);
    const cycle = Array.from({ length: 9 }, (_, i) => yearNumber(2028 + i));
    expect(cycle).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (let of = 1950; of <= 2050; of += 1) expect(yearNumber(of)).toBeLessThanOrEqual(9);
  });

  it("수에 붙인 말과 두 수를 섞은 답이 엔진과 같다", () => {
    const [life, gift] = [raw.lifePath.n, raw.birthday.n];
    expect(numbersOf(paragraphs[2]!)).toEqual([life, gift, 2, life, gift, yearNumber(2026), yearNumber(2027)]);
    for (const n of [life, gift]) expect(paragraphs[2]).toContain(keyword(n));
    expect(numberName(life, "ja").length).toBeGreaterThan(0);
    expect([raw.lifePath.traits.outward * 2, raw.birthday.traits.outward]).toEqual([-2, 2]);
    const verdict = crossRead(computeAll(birthIn("ja"), new Date("2026-12-28T00:00:00Z"))).verdicts.find(({ axis }) => axis.id === "A1")!;
    expect(verdict.scores.find(({ system }) => system === "numerology")!.score).toBe(0);
    for (const word of [axisNames("A1", "ja").label, axisNames("A1", "ja").negative, axisNames("A1", "ja").positive]) expect(paragraphs[2]).toContain(word);
  });

  it("연호의 해로 더하면 다른 답이 나온다", () => {
    const era = Number(new Intl.DateTimeFormat("en-u-ca-japanese", { year: "numeric", timeZone: "Asia/Tokyo" }).format(new Date(`${PERSON.date}T12:00:00Z`)).match(/\d+/)![0]);
    const parts = [era, ...digits(String(month)), ...digits(String(day))];
    const total = sum(parts);
    expect(numbersOf(paragraphs[3]!)).toEqual([year, era, ...parts, total, ...digits(String(total)), reduceNumber(total), raw.lifePath.n]);
    expect(reduceNumber(total)).not.toBe(raw.lifePath.n);
  });
});

describe("ja 수비학 물음", () => {
  it("올해의 수는 한국 시각 새해 0시에 바뀐다", () => {
    const at = (iso: string) => computeNumerology(birthIn("ja"), new Date(iso)).raw.personalYear.number.n;
    expect([at("2026-12-31T23:59:59+09:00"), at("2027-01-01T00:00:00+09:00")]).toEqual([yearNumber(2026), yearNumber(2027)]);
    expect(numbersOf(newYear!)).toEqual([1, 1, 0, 0, yearNumber(2027), 2027, 1, 1, 2027, month, day]);
  });

  it("이름을 넣어도 수가 바뀌지 않는다", () => {
    expect(numbersOf(letters!)).toEqual([1, 9]);
    expect(Object.keys(birthIn("ja"))).not.toContain("name");
  });

  it("나눠서 줄여도 보기의 사람은 같은 수다", () => {
    const apart = reduceNumber(sum([year, month, day].map((part) => reduceNumber(sum(digits(String(part)))))));
    expect(numbersOf(other!)).toEqual([apart]);
    expect(apart).toBe(raw.lifePath.n);
  });
});
