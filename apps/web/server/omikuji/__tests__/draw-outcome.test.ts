// @vitest-environment node
import { describe, expect, it } from "vitest";

import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";

import type { OmikujiGrade } from "../grades";
import { drawOutcome, type RandomSource } from "../random";

/** 준 값을 차례로 내는 난수다. 값이 모자라면 던진다. */
function scripted(values: readonly number[]): { random: RandomSource; calls: () => number } {
  let used = 0;
  return {
    random: () => {
      const value = values[used];
      if (value === undefined) throw new Error(`난수를 ${used + 1}번째로 불렀지만 준비한 값은 ${values.length}개다`);
      used += 1;
      return value;
    },
    calls: () => used,
  };
}

const verse = (no: number, retired?: true): OmikujiVerse => ({
  no,
  chojang: "초장",
  jungjang: "중장",
  jongjang: "종장",
  reading: "풀이",
  todo: "할 일",
  ...(retired === true ? { retired } : {}),
});

describe("drawOutcome", () => {
  it("단계 난수가 누적 확률의 경계에 닿으면 경계 값부터 다음 단계가 된다", () => {
    const cases: ReadonlyArray<[number, OmikujiGrade]> = [
      [0, "daeun"],
      [3749, "daeun"],
      [3750, "jungun"],
      [9374, "jungun"],
      [9375, "soun"],
      [18749, "soun"],
      [18750, "botong"],
      [29999, "botong"],
      [30000, "sohyung"],
      [71999, "sohyung"],
      [72000, "junghyung"],
      [92999, "junghyung"],
      [93000, "daehyung"],
      [99999, "daehyung"],
    ];

    const grades = cases.map(([roll]) => drawOutcome(scripted([roll, 0]).random).grade);

    expect(grades).toEqual(cases.map(([, grade]) => grade));
  });

  it("단계를 먼저 고르고 그 단계의 글을 다음에 골라 난수를 두 번 쓴다", () => {
    const { random, calls } = scripted([24000, 1]);

    const outcome = drawOutcome(random, {
      ...OMIKUJI_VERSES_KO,
      botong: [verse(11), verse(12), verse(13)],
    });

    expect(calls()).toBe(2);
    expect(outcome).toEqual({ grade: "botong", verseNo: 12 });
  });

  it("retired 글은 뽑지 않고 글 번호는 배열 순서가 아니라 글의 no 로 낸다", () => {
    const pool = { ...OMIKUJI_VERSES_KO, botong: [verse(10, true), verse(20), verse(30), verse(40)] };

    const picked = [0, 1, 2].map((index) => drawOutcome(scripted([24000, index]).random, pool).verseNo);

    expect(picked).toEqual([20, 30, 40]);
  });
});
