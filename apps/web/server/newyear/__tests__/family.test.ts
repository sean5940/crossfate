/** 가족 띠·삼재의 입력 규칙과 열두 띠 글을 본다. */
import { describe, expect, it, vi } from "vitest";

import { DDI_SLUGS, targetYearStage } from "@/server/newyear/constants";
import { FAMILY_YEAR_RANGE, familyBranchOf, familyYearError } from "@/server/newyear/family";
import { familySigns } from "@/server/newyear/family-signs";
import { newyearTexts } from "@/server/newyear/texts";

vi.mock("server-only", () => ({}));

describe("태어난 해", () => {
  it.each([
    ["", "empty"],
    ["  ", "empty"],
    ["19x0", "not_a_year"],
    ["-1990", "not_a_year"],
    ["1899", "year_out_of_range"],
    ["58", "year_out_of_range"],
    ["2028", "birth_after_target"],
    ["1900", null],
    ["2027", null],
    [" 1958 ", null],
  ] as const)("%j 는 %s", (raw, error) => {
    expect(familyYearError(raw)).toBe(error);
  });

  it("받는 해마다 띠가 열두 해 주기로 이어진다", () => {
    // 1900년은 쥐띠 해다.
    for (let year = FAMILY_YEAR_RANGE.min; year <= FAMILY_YEAR_RANGE.max; year += 1) {
      expect(familyBranchOf(year), String(year)).toBe((year - 1900) % 12);
    }
  });
});

describe("열두 띠 글", () => {
  it.each(["ko", "en"] as const)("%s 는 띠마다 이름과 단계와 온전한 한 문장이 있다", (locale) => {
    const signs = familySigns(locale);
    expect(signs).toHaveLength(12);
    expect(new Set(signs.map((sign) => sign.name)).size).toBe(12);
    signs.forEach((sign, branch) => {
      expect(sign.stage).toBe(targetYearStage(branch));
      expect(sign.line).toMatch(/[.!?]$/);
      if (locale === "en") expect(sign.line).not.toMatch(/[가-힣]/);
      const reading = newyearTexts(locale).ddiYearReading(branch, 2027, sign.stage, false);
      expect(reading.ok && reading.yearText.startsWith(sign.line)).toBe(true);
    });
  });

  it("2027년 삼재는 토끼·양·돼지띠의 날삼재뿐이다", () => {
    const inSamjae = familySigns("ko").flatMap((sign, branch) => (sign.stage === "none" ? [] : [[DDI_SLUGS[branch], sign.stage]]));
    expect(inSamjae).toEqual([
      ["rabbit", "nal"],
      ["goat", "nal"],
      ["pig", "nal"],
    ]);
  });
});
