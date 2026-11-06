// @vitest-environment node
import { describe, expect, it } from "vitest";

import { splitFortuneSentences } from "../../result-view/fortune-summary";
import { buildReadingBundle } from "../../result-view/result-reading";
import { listYearFortuneTexts } from "../korean-sentences";
import { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME } from "../selection-snapshot";

const LOCALES = ["ko", "en"] as const;

function sentenceCounts(locale: (typeof LOCALES)[number]): Map<string, number> {
  return new Map(
    listYearFortuneTexts(locale).map(({ key, text }) => [key, splitFortuneSentences(text).length]),
  );
}

describe.each(LOCALES)("올해 운세 글 문장 수 (%s)", (locale) => {
  it("값은 십신 열 개와 대체 하나로 열한 개다", () => {
    expect(listYearFortuneTexts(locale)).toHaveLength(11);
  });

  it("모든 값이 문장 하나 이상으로 나뉘고 가장 적은 값도 두 문장이다", () => {
    const counts = [...sentenceCounts(locale).values()];
    expect(counts.filter((n) => n === 0)).toHaveLength(0);
    expect(Math.min(...counts)).toBe(2);
  });

  it("한 문장 값은 없고 두 문장 값은 편재와 대체 둘이며 나머지 아홉은 세 문장이다", () => {
    const counts = sentenceCounts(locale);
    expect(counts.get("fortune.stages.편재")).toBe(2);
    expect(counts.get("fortune.plain")).toBe(2);
    const others = [...counts.entries()].filter(
      ([key]) => key !== "fortune.stages.편재" && key !== "fortune.plain",
    );
    expect(others).toHaveLength(9);
    expect(others.every(([, n]) => n === 3)).toBe(true);
  });

  it("줄임표로 맺은 값이 없다", () => {
    const ellipsis = listYearFortuneTexts(locale).filter(({ text }) => text.trimEnd().endsWith("…"));
    expect(ellipsis).toEqual([]);
  });

  it("선택 픽스처에서 실제로 고른 올해 글이 모두 이 목록 안에 있다", () => {
    const listed = new Set(listYearFortuneTexts(locale).map(({ text }) => text));
    const picked = SELECTION_FIXTURE_INPUTS.map(({ input }) => {
      const { reading } = buildReadingBundle(input, locale, SELECTION_REFERENCE_TIME);
      return reading.yearFortune[0]?.text ?? "";
    });
    expect(picked).toHaveLength(SELECTION_FIXTURE_INPUTS.length);
    expect(picked.filter((text) => !listed.has(text))).toEqual([]);
  });
});
