import { describe, expect, it } from "vitest";

import { KR_COLORS } from "@/lib/newyear/kr-tokens";

import { CONTRAST_PAIRS, KR_TOKENS, contrastRatio, krCssVariables, type KrTheme } from "../kr-tokens";

const THEMES: readonly KrTheme[] = ["light", "dark"];

describe("한국 판 색 정본", () => {
  it("두 판의 색 이름이 같고 값은 모두 여섯 자리 hex 다", () => {
    expect(Object.keys(KR_TOKENS.dark)).toEqual(Object.keys(KR_TOKENS.light));
    expect(Object.keys(KR_TOKENS.light)).toHaveLength(27);
    for (const theme of THEMES) {
      expect(Object.values(KR_TOKENS[theme]).filter((hex) => !/^#[0-9a-f]{6}$/.test(hex))).toEqual([]);
    }
  });

  it("신년 화면의 색은 밝은 판의 색과 같은 객체다", () => {
    expect(KR_COLORS).toBe(KR_TOKENS.light);
  });
});

describe("contrastRatio", () => {
  it("검정과 흰색은 21, 같은 색은 1 이다", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#b8546a", "#b8546a")).toBe(1);
  });

  it("두 색의 차례를 바꿔도 값이 같다", () => {
    expect(contrastRatio("#1c1714", "#e7e2d3")).toBe(contrastRatio("#e7e2d3", "#1c1714"));
  });
});

describe("CONTRAST_PAIRS", () => {
  it.each(THEMES)("%s 판의 모든 쌍이 자기 하한을 넘는다", (theme) => {
    const tokens = KR_TOKENS[theme];
    expect(CONTRAST_PAIRS[theme].length).toBeGreaterThan(0);
    const low = CONTRAST_PAIRS[theme].filter(({ fg, bg, min }) => contrastRatio(tokens[fg], tokens[bg]) < min);
    expect(low).toEqual([]);
  });

  it.each(THEMES)("%s 판에 글자·테두리·포커스·오류 쌍이 다 있고 글자만 4.5 를 요구한다", (theme) => {
    const pairs = CONTRAST_PAIRS[theme];
    expect(new Set(pairs.map(({ role }) => role))).toEqual(new Set(["text", "border", "focus", "error"]));
    expect(pairs.filter(({ role, min }) => min !== (role === "text" ? 4.5 : 3))).toEqual([]);
  });
});

describe("krCssVariables", () => {
  it.each(THEMES)("%s 판의 색을 모두 한 줄로 낸다", (theme) => {
    const css = krCssVariables(theme);
    expect(css).not.toContain("\n");
    const declared = css
      .split(";")
      .filter(Boolean)
      .map((line) => line.split(":"));
    expect(Object.fromEntries(declared)).toEqual(
      Object.fromEntries(Object.entries(KR_TOKENS[theme]).map(([token, hex]) => [`--${token}`, hex])),
    );
  });
});
