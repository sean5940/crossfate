/** 옛 `--color-*` 이름을 쓰는 화면도 두 판에서 읽히는지 전역 CSS 로 본다(ADR-0078 2.2). */
import { describe, expect, it } from "vitest";

import { contrastRatio, KR_TOKENS, type KrTheme } from "@/lib/design/kr-tokens";
import { GLOBALS_CSS, mixHex, resolveColor } from "@/test-support/legacy-colors";

const THEMES: readonly KrTheme[] = ["light", "dark"];
const NAMES = ["ink", "ink-soft", "card", "line", "gold", "gold-soft", "text", "muted", "lilac", "split", "consensus", "majority"];
/** 옛 화면의 글이 놓이는 바탕이다: 쪽 바탕, 옅은 면, 카드. */
const SURFACES = ["ink", "ink-soft", "card"];

/** 주석을 걷은 CSS 다. 주석 속 낱말이 규칙으로 읽히지 않게 한다. */
const RULES = GLOBALS_CSS.replace(/\/\*[\s\S]*?\*\//g, "");

function color(name: string, theme: KrTheme): string {
  return resolveColor(`--color-${name}`, theme);
}

describe.each(THEMES)("옛 색 이름의 %s 판 값", (theme) => {
  it("모두 그 판의 물감 색이다", () => {
    const paints = Object.values(KR_TOKENS[theme]);
    for (const name of NAMES) expect(paints, name).toContain(color(name, theme));
  });

  it.each(["text", "muted", "gold", "gold-soft", "split", "consensus", "majority"])("%s 글자는 어느 바탕에서나 4.5:1 이상이다", (name) => {
    for (const surface of [...SURFACES.map((each) => `--color-${each}`), "--kr-piece-3"]) {
      expect(contrastRatio(color(name, theme), resolveColor(surface, theme)), surface).toBeGreaterThanOrEqual(4.5);
    }
  });

  // 배지와 오류 칸은 글자와 같은 색을 10~15% 섞은 바탕을 쓴다.
  it.each(["split", "consensus", "majority", "gold"])("%s 글자는 같은 색을 섞은 바탕에서도 4.5:1 이상이다", (name) => {
    for (const surface of SURFACES) {
      for (const percent of [8, 10, 12, 15]) {
        const background = mixHex(color(name, theme), percent, color(surface, theme));
        expect(contrastRatio(color(name, theme), background), `${surface} ${percent}%`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("채운 버튼의 글자는 4.5:1 이상이다", () => {
    expect(contrastRatio(color("ink", theme), color("gold", theme))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color("card", theme), color("gold-soft", theme))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["line"])("%s 경계는 어느 바탕에서나 3:1 이상이다", (name) => {
    for (const surface of SURFACES) {
      expect(contrastRatio(color(name, theme), color(surface, theme)), surface).toBeGreaterThanOrEqual(3);
    }
  });

  it("lilac 은 유형 그림의 바탕과 고리에 까는 면 색이다", () => {
    expect(color("lilac", theme)).toBe(resolveColor("--kr-piece-2", theme));
  });

  // 선 색을 그대로 면에 깔면 진행 막대의 채움과 바탕이 붙어 보인다. 면으로 쓸 때만 옅게 섞는다.
  it("진행 막대의 채움은 막대 바탕과 3:1 이상 벌어진다", () => {
    const rule = /\.axis-bar\s*\{\s*--color-line:\s*color-mix\(in srgb, var\((--kr-[a-z0-9-]+)\) (\d+)%, var\((--kr-[a-z0-9-]+)\)\);/.exec(RULES);
    expect(rule).not.toBeNull();
    const track = mixHex(resolveColor(rule![1]!, theme), Number(rule![2]), resolveColor(rule![3]!, theme));
    for (const fill of ["gold", "text", "split", "consensus", "majority"]) {
      expect(contrastRatio(color(fill, theme), track), fill).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("전역 CSS 의 바탕 규칙", () => {
  it("공통 틀이 있는지 보지 않고 모든 화면에 두 판을 적용한다", () => {
    expect(RULES).not.toMatch(/data-screen-frame|data-calm/);
    expect(RULES).toMatch(/\nhtml \{\s*color-scheme: light dark;/);
    const body = /\nbody \{([^}]*)\}/.exec(RULES)?.[1] ?? "";
    expect(body).toMatch(/background: var\(--kr-bg\);/);
    expect(body).toMatch(/[^-]color: var\(--kr-text\);/);
    expect(body).not.toContain("gradient");
  });

  it("인쇄는 어두운 판에서도 흰 바탕에 검은 글자다", () => {
    const print = RULES.slice(RULES.indexOf("@media print"));
    expect(print).toMatch(/html \{\s*color-scheme: light;/);
    const area = /\[data-print-area\] \{([^}]*)\}/.exec(print)?.[1] ?? "";
    for (const name of ["text", "gold", "gold-soft"]) expect(area).toContain(`--color-${name}: #000;`);
    for (const name of ["ink", "ink-soft", "card"]) expect(area).toContain(`--color-${name}: #fff;`);
    expect(area).toContain("--color-muted: var(--kr-text-muted);");
    expect(area).toMatch(/background: #fff;\s*color: #000;/);
    // 구획을 감싼 조각도 종이 색이어야 흰 종이에 어두운 상자가 찍히지 않는다.
    const paper = /\n {2}body \{([^}]*--kr-[^}]*)\}/.exec(print)?.[1] ?? "";
    for (const name of ["bg", "piece-1", "piece-2", "piece-3", "piece-4", "piece-hero"]) expect(paper).toContain(`--kr-${name}: #fff;`);
    expect(paper).toContain("--kr-text: #000;");
    // 판이 바뀌어도 값이 같은 물감 이름이라 어두운 판에서 뽑아도 흐린 글자가 짙게 남는다.
    expect(paper).toContain("--kr-text-muted: var(--kr-ink-muted);");
    for (const theme of THEMES) expect(contrastRatio(KR_TOKENS[theme]["kr-ink-muted"], "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });
});
