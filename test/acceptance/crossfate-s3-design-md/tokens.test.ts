// @vitest-environment node
/**
 * 조각보 디자인 토큰 시험이다. 색·대비·반경·글꼴 표를 디자인 문서 값과 견준다.
 *
 * 채운 버튼의 글자색(#ffffff)은 토큰 이름이 없어 구현의 대비 표에 적을 수 없다. 그 쌍은 값으로만 잰다.
 */
import { describe, expect, it } from "vitest";

import { CONTRAST_PAIRS, KR_FONT, KR_RADIUS, KR_TOKENS, contrastRatio, krCssVariables } from "@/lib/design/kr-tokens";
import { KR_COLORS } from "@/lib/newyear/kr-tokens";

import { expectedRatio } from "./support/color";
import { EXPECTED_COLORS, FONTS, ON_PRIMARY, PAIRS_A, PAIRS_B, PRIMARY_COLOR, RADIUS, THEMES } from "./support/expected";

const lower = (colors: Readonly<Record<string, string>>) =>
  Object.fromEntries(Object.entries(colors).map(([name, value]) => [name, value.toLowerCase()]));

/** 매번 같은 색 쌍이 나오게 씨앗을 고정한 난수다. */
function seededHex(seed: number): () => string {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return `#${(state >>> 8).toString(16).padStart(6, "0")}`;
  };
}

describe("조각보 토큰", () => {
  it("TC-crossfate-s3-design-md-002 색 토큰이 문서 값과 같고 모든 글자·경계 쌍이 대비 하한을 넘는다", () => {
    // 시험 쪽 계산과 기대표가 맞는지 먼저 본다. 기대표의 쌍은 문서 색으로 하한을 넘어야 한다.
    expect(expectedRatio("#000000", "#ffffff")).toBeCloseTo(21, 2);
    for (const theme of THEMES) {
      for (const pair of [...PAIRS_A[theme], ...PAIRS_B[theme]]) {
        const ratio = expectedRatio(EXPECTED_COLORS[theme][pair.fg] ?? "", EXPECTED_COLORS[theme][pair.bg] ?? "");
        expect(ratio, `기대표 ${theme} ${pair.role} ${pair.fg} × ${pair.bg}`).toBeGreaterThanOrEqual(pair.min);
      }
    }

    expect(contrastRatio("#000000", "#ffffff"), "검정과 흰색의 대비").toBeCloseTo(21, 2);
    expect(contrastRatio("#b8546a", "#b8546a"), "같은 색의 대비").toBeCloseTo(1, 2);
    const next = seededHex(20261222);
    for (let i = 0; i < 100; i += 1) {
      const [a, b] = [next(), next()];
      expect(Math.abs(contrastRatio(a, b) - expectedRatio(a, b)), `${a} 와 ${b} 의 대비`).toBeLessThanOrEqual(0.01);
      expect(contrastRatio(b, a), `${a} 와 ${b} 의 순서를 바꾼 대비`).toBeCloseTo(contrastRatio(a, b), 6);
    }

    for (const theme of THEMES) {
      const colors: Readonly<Record<string, string>> = KR_TOKENS[theme];
      expect(lower(colors), `${theme} 판 색 표`).toEqual(EXPECTED_COLORS[theme]);
      expect(colors["kr-hongwha"]?.toLowerCase(), `${theme} 판 주색`).toBe(PRIMARY_COLOR);

      const listed = CONTRAST_PAIRS[theme].map((pair) => ({ ...pair, fg: String(pair.fg), bg: String(pair.bg) }));
      for (const pair of PAIRS_A[theme]) {
        expect(listed, `${theme} 판 대비 표에 있어야 할 쌍`).toContainEqual(pair);
      }
      for (const pair of [...listed, ...PAIRS_B[theme]]) {
        const ratio = expectedRatio(colors[pair.fg] ?? "", colors[pair.bg] ?? "");
        const where = `${theme} ${pair.role} ${pair.fg} × ${pair.bg}`;
        expect(ratio, where).toBeGreaterThanOrEqual(pair.min);
        expect(pair.min, `${where} 의 하한`).toBeGreaterThanOrEqual(pair.role === "text" ? 4.5 : 3);
      }
      expect(expectedRatio(ON_PRIMARY, colors["kr-hongwha"] ?? ""), `${theme} 채운 버튼 글자`).toBeGreaterThanOrEqual(4.5);

      const css = krCssVariables(theme).toLowerCase();
      for (const [name, value] of Object.entries(EXPECTED_COLORS[theme])) {
        expect(css, `${theme} 판 CSS 변수 --${name}`).toMatch(new RegExp(`--${name}\\s*:\\s*${value}\\s*(?:;|\\}|$)`));
      }
    }

    expect(KR_RADIUS).toEqual(RADIUS);
    const fonts = JSON.stringify(KR_FONT);
    expect(fonts).toContain(FONTS.display);
    expect(fonts).toContain(FONTS.body);
    expect(lower(KR_COLORS), "신년 화면이 쓰는 색 표").toEqual(lower(KR_TOKENS.light));
  });
});
