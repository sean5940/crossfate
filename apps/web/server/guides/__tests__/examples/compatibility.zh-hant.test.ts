/** 번체 「궁합 보는 법」 글의 표와 셈을 타이베이로 다시 얻어 견준다. */
import { BRANCHES, computePillars, computeSajuBirth, isStemUnion, pillarClock, STEMS, type Element } from "@crossfate/engines";
import { tiesOf, type ZodiacTie } from "@crossfate/engines/zodiac-match";
import { branchName, sajuElementName, stemName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import zodiac from "@/content/zodiac/zh-hant.json";
import { readPair } from "@/lib/pair-match/read";

import { stemElement } from "../../../../../../packages/engines/src/saju/ganzhi";

import { COMMA, DOT, numbersOf, zhBirth, zhGuide, zhPillar } from "./zh-hant-example";

// 스무 해의 사주를 모두 세우는 시험이 있다.
vi.setConfig({ testTimeout: 60_000 });

const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const BAD: readonly ZodiacTie[] = ["chung", "wonjin", "hyeong", "pa", "hae"];
const INDEXES = BRANCHES.map((_, index) => index);
const guide = zhGuide("compatibility");
const FIRST = zhBirth("1990-08-18", "11:50");
const SECOND = zhBirth("1994-08-02", "19:50");

const elementsOf = (input: typeof FIRST) => computeSajuBirth(input).raw.elements;
const branch = (index: number) => branchName(BRANCHES[index]!, "zh-hant");
const branchPairs = (tie: ZodiacTie) => INDEXES.flatMap((a) => INDEXES.slice(a + 1).flatMap((b) => (tiesOf(a, b).includes(tie) ? [`${branch(a)}${DOT}${branch(b)}`] : [])));

describe("zh-hant compatibility 의 셈", () => {
  it("두 사람의 네 기둥과 오행이 표와 같다", () => {
    const [a, b] = [computePillars(FIRST), computePillars(SECOND)];
    expect(guide.rows(2).map((row) => row.slice(1))).toEqual((["year", "month", "day", "hour"] as const).map((key) => [zhPillar(a[key]), zhPillar(b[key])]));
    const [first, second] = [elementsOf(FIRST), elementsOf(SECOND)];
    expect(guide.rows(16)).toEqual(ELEMENTS.map((one) => [sajuElementName(one, "zh-hant"), ...[first[one], second[one], first[one] + second[one]].map(String)]));
    expect(guide.numbers(1)).toEqual([1990, 8, 18, 11, 50, 1994, 8, 2, 7, 50]);
    expect(guide.numbers(3)).toEqual([Math.round(pillarClock(FIRST)?.correctionMinutes ?? 0)]);
  });

  it("두 사람 사이에 붙는 이름과 띠가 글과 같다", () => {
    const { day, sign, people } = readPair(FIRST, SECOND);
    expect(day).toMatchObject({ stemUnion: true, ties: ["wonjin"] });
    expect(sign.ties).toEqual(["samhap"]);
    expect(people.map((person) => [person.sign, person.sajuSign])).toEqual([[6, 6], [10, 10]]);
    for (const { sign: index } of people) expect(guide.text(20)).toContain(zodiac.signs[index]!.name);
  });

  it("위 글자 백 가지를 나눈 수가 글과 같다", () => {
    const pairs = STEMS.flatMap((a) => STEMS.map((b) => [a, b] as const));
    const step = ([a, b]: (typeof pairs)[number]) => (ELEMENTS.indexOf(stemElement(b)) - ELEMENTS.indexOf(stemElement(a)) + 5) % 5;
    const count = (...wanted: number[]) => pairs.filter((pair) => wanted.includes(step(pair))).length;
    const unions = pairs.filter(([a, b]) => isStemUnion(a, b));
    expect(unions.every((pair) => [2, 3].includes(step(pair)))).toBe(true);
    expect(guide.numbers(7)).toEqual([pairs.length, count(0), count(1, 4), count(2, 3), unions.length]);
  });

  it("글자 짝 표와 나오는 정도가 엔진과 같다", () => {
    const days = Array.from({ length: 60 }, (_, i) => ({ stem: STEMS[i % 10]!, branch: i % 12 }));
    const pairs = days.flatMap((a) => days.map((b) => [a, b] as const));
    const often = (match: (pair: (typeof pairs)[number]) => boolean) => [pairs.length / pairs.filter(match).length, 1];
    const oftenTie = (tie: ZodiacTie) => often(([a, b]) => tiesOf(a.branch, b.branch).includes(tie));
    const stems = STEMS.flatMap((a, i) => STEMS.slice(i + 1).flatMap((b) => (isStemUnion(a, b) ? [`${stemName(a, "zh-hant")}${DOT}${stemName(b, "zh-hant")}`] : [])));
    // 삼합은 네 자리씩 떨어진 셋이다. 글은 신자진, 사유축, 인오술, 해묘미의 차례로 적었다.
    const trios = [8, 5, 2, 11].map((start) => [start, (start + 4) % 12, (start + 8) % 12]);
    for (const [a, b, c] of trios) for (const [x, y] of [[a, b], [b, c], [a, c]]) expect(tiesOf(x!, y!)).toContain("samhap");
    const rows = guide.rows(12);
    expect(rows[2]![1]!.startsWith(trios.map((trio) => trio.map(branch).join(DOT)).join(COMMA))).toBe(true);
    expect([rows[0]![1], rows[1]![1], rows[3]![1], rows[4]![1]]).toEqual([stems, ...(["yukhap", "chung", "wonjin"] as const).map(branchPairs)].map((list) => list.join(COMMA)));
    expect(rows.map((row) => numbersOf(row[2]!))).toEqual([often(([a, b]) => isStemUnion(a.stem, b.stem)), oftenTie("yukhap"), oftenTie("samhap"), oftenTie("chung"), oftenTie("wonjin")]);
    expect(guide.numbers(13)).toEqual([pairs.length, 12, 1]);
  });

  it("원진과 육해가 겹치는 두 짝이 글과 같다", () => {
    const both = branchPairs("wonjin").filter((pair) => branchPairs("hae").includes(pair));
    expect(both).toHaveLength(2);
    expect(guide.text(11)).toContain(both.map((pair) => pair.replace(DOT, "")).join(COMMA));
  });

  it("일지와 띠에 꺼리는 이름이 붙는 비율이 글과 같다", () => {
    const twelve = INDEXES.flatMap((a) => INDEXES.map((b) => tiesOf(a, b)));
    const all = twelve.flatMap((day) => twelve.map((sign) => [...day, ...sign]));
    const percent = (match: (ties: readonly ZodiacTie[]) => boolean) => Math.round((all.filter(match).length / all.length) * 100);
    const bad = (ties: readonly ZodiacTie[]) => ties.some((tie) => BAD.includes(tie));
    expect(guide.numbers(25)).toEqual([
      100, percent((ties) => ties.includes("chung") || ties.includes("wonjin")), percent(bad), percent((ties) => bad(ties) && (ties.includes("yukhap") || ties.includes("samhap"))),
    ]);
  });

  it("다섯 기운이 다 차는 쌍의 비율이 글과 같다", () => {
    const counts = new Map<number, number>();
    let total = 0;
    for (let ms = Date.UTC(1990, 0, 1); ms < Date.UTC(2010, 0, 1); ms += 86_400_000) {
      const date = new Date(ms).toISOString().slice(0, 10);
      for (let hour = 0; hour < 24; hour += 2) {
        const elements = elementsOf(zhBirth(date, `${String(hour).padStart(2, "0")}:00`));
        const mask = ELEMENTS.reduce((sum, one, i) => (elements[one] > 0 ? sum | (1 << i) : sum), 0);
        counts.set(mask, (counts.get(mask) ?? 0) + 1);
        total += 1;
      }
    }
    let [filled, mutual] = [0, 0];
    for (const [a, countA] of counts) {
      for (const [b, countB] of counts) {
        if ((a | b) !== 31) continue;
        filled += countA * countB;
        if (a !== 31 && b !== 31) mutual += countA * countB;
      }
    }
    expect(guide.numbers(18)).toEqual([1990, 2009, 100, ...[filled, mutual].map((count) => Math.round((count / total ** 2) * 100))]);
  });

  it("둘째 사람의 시각을 비우거나 밤 11시 56분으로 바꾼 값이 글과 같다", () => {
    const [timed, untimed] = [elementsOf(SECOND), elementsOf(zhBirth("1994-08-02"))];
    expect([timed.화, untimed.화, timed.토, untimed.토]).toEqual([1, 0, 3, 2]);
    const late = zhBirth("1994-08-02", "23:56");
    expect(pillarClock(late)?.date).toBe("1994-08-03");
    expect(guide.text(29)).toContain(zhPillar(computePillars(late).day));
    expect(readPair(FIRST, late).day).toMatchObject({ stemUnion: false, ties: ["chung"] });
    expect(guide.numbers(29)).toEqual([12, 8, 2, 11, 56, 8, 3]);
  });
});
