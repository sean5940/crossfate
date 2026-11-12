import { describe, expect, it } from "vitest";

import {
  computeAll,
  computeBirthReadings,
  computeNumerology,
  computeNumerologyBirth,
  computeSaju,
  computeSajuBirth,
  type BirthInput,
} from "../index";

const NOW = new Date("2026-09-06T00:00:00+09:00");

/** 성별(남·여·없음) × 출생 시각(있음·없음) 여섯 입력. */
const INPUTS: Array<[string, BirthInput]> = [
  ["남자·시각 있음", { date: "1990-05-17", time: "09:30", gender: "male" }],
  ["여자·시각 있음", { date: "1990-05-17", time: "09:30", gender: "female" }],
  ["성별 없음·시각 있음", { date: "1990-05-17", time: "09:30" }],
  ["남자·시각 없음", { date: "1984-12-31", gender: "male" }],
  ["여자·시각 없음", { date: "1984-12-31", gender: "female" }],
  ["성별 없음·시각 없음", { date: "1984-12-31" }],
];

describe("출생 읽기와 시간 층", () => {
  it.each(INPUTS)(
    "%s 입력의 사주는 출생 읽기에 세운과 지금 대운만 더한 값과 같다",
    (_label, input) => {
      const birth = computeSajuBirth(input);
      const full = computeSaju(input, NOW);

      expect(full.raw).toEqual({
        ...birth.raw,
        currentYear: full.raw.currentYear,
        currentLuck: full.raw.currentLuck,
      });
      expect(full.summary).toBe(birth.summary);
    },
  );

  it.each(INPUTS)(
    "%s 입력의 수비학은 출생 읽기에 개인년만 더한 값과 같다",
    (_label, input) => {
      const birth = computeNumerologyBirth(input);
      const full = computeNumerology(input, NOW);

      expect(full.raw).toEqual({ ...birth.raw, personalYear: full.raw.personalYear });
      expect(full.summary).toBe(birth.summary);
    },
  );

  it("출생 읽기에는 세운·지금 대운·개인년이 들어 있지 않다", () => {
    for (const [, input] of INPUTS) {
      const birth = computeBirthReadings(input);

      expect(birth.saju.raw).not.toHaveProperty("currentYear");
      expect(birth.saju.raw).not.toHaveProperty("currentLuck");
      expect(birth.numerology.raw).not.toHaveProperty("personalYear");
    }
  });

  it("성별이 없으면 대운과 지금 대운이 비어 있다", () => {
    const noGender = computeSaju({ date: "1990-05-17", time: "09:30" }, NOW).raw;

    expect(noGender.luck).toBeNull();
    expect(noGender.currentLuck).toBeNull();
  });

  it("성별이 있으면 지금 대운의 나이를 기준 연도에서 한국 나이로 셈한다", () => {
    const male = computeSaju({ date: "1990-05-17", time: "09:30", gender: "male" }, NOW).raw;
    expect(male.currentLuck?.age).toBe(2026 - 1990 + 1);
  });

  it("출생 읽기를 합친 값이 computeAll 의 사주·태국·서양·수비학 가운데 시기 필드를 뺀 값과 같다", () => {
    const input = INPUTS[1]![1];
    const birth = computeBirthReadings(input);
    const all = computeAll(input, NOW);

    expect(birth.thai).toEqual(all.thai);
    expect(birth.western).toEqual(all.western);
    expect(birth.saju).toEqual(computeSajuBirth(input));
    expect(birth.numerology).toEqual(computeNumerologyBirth(input));
  });

  it("computeSaju 의 raw 필드 순서가 출생 읽기를 나누기 전과 같다", () => {
    const keys = Object.keys(computeSaju(INPUTS[0]![1], NOW).raw);

    expect(keys).toEqual([
      "year",
      "month",
      "day",
      "hour",
      "dayStem",
      "dayElement",
      "tenGods",
      "groups",
      "elements",
      "wealthBalance",
      "authorityBalance",
      "outputBalance",
      "stages",
      "currentYear",
      "hasHour",
      "luck",
      "luckDirection",
      "currentLuck",
    ]);
  });
});
