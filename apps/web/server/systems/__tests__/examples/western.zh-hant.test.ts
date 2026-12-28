// @vitest-environment node
// 번체 서양 점성술 해설의 각도·별자리·날짜를 엔진을 다시 돌려 견준다.
import { crossRead } from "@crossfate/axes";
import { computeAll, computeWestern, SIGNS } from "@crossfate/engines";
import { signName, westernElementName, westernModeName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { numbersOf } from "@/server/guides/__tests__/examples/zh-hant-example";

import { birthIn, PERSON, writtenIn } from "./person";

const L = "zh-hant";
const { tables, text, answers } = writtenIn(L, "western");
const paragraphs = text.split("\n");
const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];
const [hour, minute] = PERSON.time.split(":").map(Number) as [number, number];

const sky = (date: string, time: string | null, lang: "zh-hant" | "en" = L) => computeWestern(birthIn(lang, { date, time })).raw;
const mine = sky(PERSON.date, PERSON.time);
const bodies = [mine.sun, mine.moon, mine.asc!];
const zh = (sign: { index: number }) => signName(sign.index, L);
const pad = (n: number) => String(n).padStart(2, "0");
const ARIES = 0;
const TAURUS = 1;
const SAGITTARIUS = 8;

/** 그 도시에서 해가 그 별자리로 처음 들어가는 날이다. */
function firstDay(inYear: number, inMonth: number, sign: number, lang: "zh-hant" | "en" = L): number[] {
  for (let date = 10; date <= 30; date += 1) {
    if (sky(`${inYear}-${pad(inMonth)}-${pad(date)}`, "23:59", lang).sun.sign.index === sign) return [inMonth, date];
  }
  throw new Error("그달에 들지 않는다");
}

describe("zh-hant western 의 보기", () => {
  it("세 별의 각도와 별자리 표가 엔진과 같다", () => {
    expect(numbersOf(paragraphs[0]!)).toEqual([year, month, day, hour - 12, minute]);
    expect(numbersOf(tables[0]!.caption)).toEqual([year, month, day, hour - 12, minute]);
    expect(tables[0]!.rows.map((row) => [numbersOf(row[1]!), row[2]])).toEqual(bodies.map((one) => [[Math.floor(one.longitude)], zh(one.sign)]));
  });

  it("각도를 30으로 나눈 풀이가 엔진과 같다", () => {
    const parts = bodies.map(({ longitude }) => ({ whole: Math.floor(longitude), quotient: Math.floor(longitude / 30), rest: Math.floor(longitude % 30) }));
    const [sun, moon, asc] = parts as [(typeof parts)[0], (typeof parts)[0], (typeof parts)[0]];
    expect(numbersOf(paragraphs[1]!)).toEqual([
      30,
      ...[sun.whole, sun.quotient + 1],
      ...[moon.whole, 30, moon.quotient, moon.rest, moon.quotient, moon.quotient + 1],
      ...[asc.whole, 30, asc.quotient, asc.rest, asc.quotient + 1],
    ]);
    expect(parts.map(({ quotient }) => quotient)).toEqual(bodies.map(({ sign }) => sign.index));
    expect(bodies.map(({ sign }) => paragraphs[1]!.indexOf(zh(sign))).every((index) => index >= 0)).toBe(true);
  });

  it("달이 머문 날과 상승궁이 바뀌는 폭이 엔진과 같다", () => {
    const stay: { date: number; hour: number }[] = [];
    for (let date = day - 3; date <= day + 3; date += 1) {
      for (let h = 0; h < 24; h += 1) if (sky(`1995-04-${pad(date)}`, `${pad(h)}:00`).moon.sign.index === mine.moon.sign.index) stay.push({ date, hour: h });
    }
    const [from, to] = [stay[0]!, stay.at(-1)!];
    expect(from.hour).toBeGreaterThanOrEqual(18);
    expect(to.hour).toBeLessThan(6);
    expect(numbersOf(paragraphs[2]!)).toEqual([month, from.date, to.date, 30, 30, 1]);
    expect(zh(sky(PERSON.date, null).moon.sign)).toBe(zh(mine.moon.sign));
    expect(paragraphs[2]).toContain(zh(mine.moon.sign));

    const rising = ["18:50", "19:50", "18:20"].map((time) => zh(sky(PERSON.date, time).asc!.sign));
    expect(rising.slice(0, 2)).toEqual([zh(mine.asc!.sign), zh(mine.asc!.sign)]);
    expect(rising[2]).not.toBe(rising[0]);
    expect(paragraphs[2]!.indexOf(rising[2]!)).toBeGreaterThan(paragraphs[2]!.indexOf(rising[0]!));
  });

  it("원소와 움직임의 이름과 평균이 엔진과 같다", () => {
    const written = paragraphs[3]!;
    for (const { sign } of bodies) {
      expect(written).toContain(`${zh(sign)}\u662f${westernElementName(sign.element, L)}\u3001${westernModeName(sign.mode, L)}`);
    }
    expect(new Set(bodies.map(({ sign }) => sign.element)).size).toBe(3);
    expect(new Set(bodies.map(({ sign }) => sign.mode)).size).toBe(3);
    const { verdicts } = crossRead(computeAll(birthIn(L), new Date("2026-12-28T00:00:00Z")));
    const score = (axis: string) => verdicts.find((one) => one.axis.id === axis)!.scores.find((one) => one.system === "western")!.score;
    expect(Math.abs(score("A1"))).toBe(0);
    // 마지막 물음은 거리 항목이 달만 보고 붙어 있는 쪽으로 조금 기운다고 적는다.
    expect(score("C4")).toBe(-1);
    expect(numbersOf(written)).toEqual([]);
    expect(paragraphs).toHaveLength(4);
  });
});

describe("zh-hant western 의 물음", () => {
  it("별자리가 시작하는 날이 타이베이와 뉴욕에서 엔진과 같다", () => {
    expect(numbersOf(answers[0]!)).toEqual([1995, ...firstDay(1995, 3, ARIES), 1996, ...firstDay(1996, 3, ARIES), 1995, ...firstDay(1995, 3, ARIES, "en"), 0, 30]);
    for (const [sign, inMonth] of [[ARIES, 3], [TAURUS, 4]] as const) {
      expect(answers[0]).toContain(signName(sign, L));
      const [, date] = firstDay(1995, inMonth, sign);
      const start = sky(`1995-${pad(inMonth)}-${pad(date!)}`, "23:59").sun.longitude;
      expect(Math.floor(start)).toBe(sign * 30);
    }
  });

  it("해가 뱀주인자리를 지나는 때에도 사수자리다", () => {
    expect(numbersOf(answers[1]!)).toEqual([11, 12]);
    expect(SIGNS).toHaveLength(12);
    for (const date of ["1995-11-30", "1995-12-05", "1995-12-10", "1995-12-17"]) expect(sky(date, "12:00").sun.sign.index).toBe(SAGITTARIUS);
    expect(answers[1]).toContain(signName(SAGITTARIUS, L));
  });

  it("세 별자리를 부른 이름이 보기와 같다", () => {
    for (const { sign } of bodies) expect(answers[2]).toContain(zh(sign));
    expect(answers[2]).toContain(westernElementName(mine.moon.sign.element, L));
    expect(numbersOf(answers[2]!)).toEqual([]);
  });
});
