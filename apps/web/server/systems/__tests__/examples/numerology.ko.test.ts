// @vitest-environment node
/** 한국어 수비학 해설의 보기와 물음에 적은 셈을 엔진에서 다시 얻어 견준다. */
import { crossRead } from "@crossfate/axes";
import { computeBirthReadings, computeNumerology, computeNumerologyBirth } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { personalYearNumber } from "@/server/fortune-calendar/calendar-math";

import { birthIn, PERSON, writtenIn } from "./person";

const { tables, text, answers } = writtenIn("ko", "numerology");
const [, newYear, , elsewhere] = answers;

const person = birthIn("ko");
const [year, month, day] = PERSON.date.split("-").map(Number) as [number, number, number];
const { lifePath, birthday } = computeNumerologyBirth(person).raw;
/** 한국 시각의 그 순간에 엔진이 내는 올해의 수다. */
const yearNumber = (seoulTime: string) => computeNumerology(person, new Date(`${seoulTime}+09:00`)).raw.personalYear;

const digits = (n: number) => [...`${n}`].map(Number);
const sum = (parts: readonly number[]) => parts.reduce((a, b) => a + b, 0);
/** 11, 22, 33 에서 멈추는 줄임이다. 아래에서 엔진의 답과 견준다. */
const reduce = (n: number): number => (n <= 9 || [11, 22, 33].includes(n) ? n : reduce(sum(digits(n))));

/** 표의 「더하기」 칸을 스스로 셈한다. 첫 답이 한 자리면 거기서 끝난다. */
const adding = (parts: readonly number[]) => {
  const total = sum(parts);
  return total <= 9 ? parts.join("+") : `${parts.join("+")}=${total}, ${digits(total).join("+")}`;
};

describe("한국어 수비학 해설의 보기", () => {
  it("표의 셈과 답이 엔진과 같다", () => {
    const yearRow = (y: number) => {
      const parts = [reduce(month), reduce(day), reduce(y)];
      const { year: engineYear, number } = yearNumber(`${y}-06-01T12:00:00`);
      expect(engineYear).toBe(y);
      expect(reduce(sum(digits(sum(parts))))).toBe(number.n);
      return [`${y}년의 수`, adding(parts), `${number.n}`];
    };
    const lifeParts = [year, month, day].flatMap(digits);
    expect([reduce(sum(lifeParts)), reduce(sum(digits(day)))]).toEqual([lifePath.n, birthday.n]);
    expect(tables[0]?.rows).toEqual([
      ["생명수", adding(lifeParts), `${lifePath.n}`],
      ["재능수", adding(digits(day)), `${birthday.n}`],
      yearRow(2026),
      yearRow(2027),
    ]);
    expect(tables[0]?.caption).toContain(`${year}년 ${month}월 ${day}일`);
    expect(text).toContain(`지어낸 생일 ${year}년 ${month}월 ${day}일`);
    expect([PERSON.time, text.includes("서울의 저녁 7시 20분")]).toEqual(["19:20", true]);
  });

  it("태어난 곳과 시각은 답을 바꾸지 않는다", () => {
    expect(computeNumerologyBirth(birthIn("ko", { time: null })).raw).toEqual(computeNumerologyBirth(person).raw);
    expect(computeNumerologyBirth(birthIn("en")).raw).toEqual(computeNumerologyBirth(person).raw);
  });

  it("연도를 줄이는 셈과 아홉 해 주기가 엔진과 같다", () => {
    expect(text).toContain(`2026은 ${digits(2026).join("+")}이 ${sum(digits(2026))}이라 ${reduce(2026)}까지 줄고 2027은 ${reduce(2027)}이라 더하는 도중에는 그대로 둬요.`);
    // 올해 운세 문장을 고르는 수다. 마지막 답이 11이어도 한 자리까지 줄여 1부터 9까지만 돈다.
    const run = Array.from({ length: 10 }, (_, i) => personalYearNumber({ year, month, day }, 2019 + i));
    expect(run).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 1]);
    expect([2026, 2027].map((y) => yearNumber(`${y}-06-01T12:00:00`).number.n)).toEqual(run.slice(7, 9));
    expect(text).toContain(`2027년에 ${run[8]}가 되고 2028년에는 다시 ${run[9]}이 돼요.`);
  });

  it("한 줄 풀이와 두 배 무게가 엔진과 같다", () => {
    const [y2026, y2027] = [yearNumber("2026-06-01T12:00:00").number, yearNumber("2027-06-01T12:00:00").number];
    expect(text).toContain(`${lifePath.n}를 ‘${lifePath.keyword}’, ${birthday.n}을 ‘${birthday.keyword}’으로 풀어요.`);
    expect(text).toContain(`${y2026.n}은 ‘${y2026.keyword}’, ${y2027.n}는 ‘${y2027.keyword}’이에요.`);
    // 생명수와 재능수를 섞지 않는 항목은 재물 시기(B4)와 인생 곡선(E1) 둘뿐이다.
    const verdicts = crossRead(computeBirthReadings(person)).verdicts;
    const bases = verdicts.flatMap(({ axis, scores }) => scores.filter(({ system }) => system === "numerology").map(({ basis }) => [axis.id, basis.key] as const));
    expect(bases.filter(([, key]) => key !== "numerology.blend").map(([id]) => id)).toEqual(["B4", "E1"]);
    expect(text).toContain("거의 모든 항목에서 생명수에 재능수의 두 배 무게를 둬요.");
    // A1 성격과 D1 일의 점수가 생명수 둘, 재능수 하나의 평균이다.
    for (const [axis, trait] of [["A1", "outward"], ["D1", "independence"]] as const) {
      const score = verdicts.find((v) => v.axis.id === axis)?.scores.find((s) => s.system === "numerology")?.score;
      expect(score).toBeCloseTo(Math.round((lifePath.traits[trait] * 2 + birthday.traits[trait]) / 3));
    }
  });
});

describe("한국어 수비학 해설의 물음", () => {
  it("올해의 수는 한국 시각 1월 1일 0시에 바뀐다", () => {
    const [before, after] = [yearNumber("2026-12-31T23:59:59"), yearNumber("2027-01-01T00:00:00")];
    expect([before.year, after.year, before.number.n === after.number.n]).toEqual([2026, 2027, false]);
    expect(newYear).toContain(`2027년 1월 1일에 ${after.number.n}가 되지만 생일로 세면 ${month}월 ${day}일에야 ${after.number.n}가 돼요.`);
    const months = (Date.UTC(2027, month - 1, day) - Date.UTC(2027, 0, 1)) / 86_400_000 / 30.4;
    expect(Math.floor(months)).toBe(3);
    expect(newYear).toContain("그 석 달 남짓은");
  });

  it("따로 줄여 더해도 이 생일의 답은 같다", () => {
    const separately = reduce(reduce(year) + reduce(month) + reduce(day));
    expect(separately).toBe(lifePath.n);
    expect(elsewhere).toContain(`그렇게 더해도 ${separately}지만`);
    // 4와 22로 나뉘는 생일이 실제로 있다. 생명수 글의 보기와 같은 생일이다.
    const split = computeNumerologyBirth(birthIn("ko", { date: "1996-04-29" })).raw.lifePath.n;
    expect([split, reduce(reduce(1996) + reduce(4) + reduce(29))].toSorted((a, b) => a - b)).toEqual([4, 22]);
  });
});
