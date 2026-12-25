import { describe, expect, it } from "vitest";

import { contrastRatio } from "@/lib/design/kr-tokens";

import { KR_COLORS, KR_THEMES, krCssVariables, krThemeCss } from "../kr-tokens";

/** DESIGN.md 「한국 판 색 역할」 표에서 옮긴 값이다. 구현과 따로 적어 옮겨 적다 틀린 값을 잡는다. */
const DESIGN_TABLE = `
kr-ottchil #1c1714
kr-ottchil-raised #2a221d
kr-mosi #efe6d8
kr-ink-muted #4f4640
kr-mosi-muted #c9bdab
kr-hongwha #b8546a
kr-jjok #34506f
kr-chija #d8b25a
kr-ssuk #55633a
kr-somok #9b2f3f
kr-jagae #cfe0dc
kr-jagae-deep #9fc4c0
kr-seam #cdbfa9
kr-skeleton #e2d7c5
kr-changho #e7e2d3
kr-saemosi #fcfbf6
kr-seam-day #9c8f78
kr-yeonjjok #c9d6e0
kr-yeonchija #f0dfae
kr-yeonssuk #d3dbbf
kr-jjok-night #26303d
kr-ssuk-night #2e3424
kr-seam-night #120e0c
kr-jagae-teal #a8dcd3
kr-jagae-pink #ecc6d3
kr-jagae-violet #c9c2ea
kr-chija-mid #e5c77e
`;

const DESIGN_COLORS = Object.fromEntries(
  DESIGN_TABLE.trim()
    .split("\n")
    .map((line) => line.split(" ") as [string, string]),
);

describe("한국 판 색 토큰", () => {
  it("색 스물일곱이 DESIGN.md 값과 같다", () => {
    expect(Object.keys(KR_COLORS)).toHaveLength(27);
    expect(KR_COLORS).toEqual(DESIGN_COLORS);
  });

  it("CSS 변수 이름이 토큰 이름에 줄표 둘을 붙인 것이다", () => {
    const variables = krCssVariables();
    expect(Object.keys(variables)).toEqual(Object.keys(KR_COLORS).map((token) => `--${token}`));
    expect(variables["--kr-chija"]).toBe(KR_COLORS["kr-chija"]);
  });
});

describe("밝은 판과 어두운 판", () => {
  it("두 판의 역할이 같고 값은 토큰 이름이나 transparent 다", () => {
    expect(Object.keys(KR_THEMES.night).sort()).toEqual(Object.keys(KR_THEMES.day).sort());
    const allowed = new Set<string>([...Object.keys(KR_COLORS), "transparent"]);
    for (const roles of Object.values(KR_THEMES)) {
      expect(Object.values(roles).filter((value) => !allowed.has(value))).toEqual([]);
    }
  });

  it("채운 단추를 올리는 두 조각은 어느 판에서도 단추와의 대비가 3 을 넘는다", () => {
    for (const roles of Object.values(KR_THEMES)) {
      for (const piece of ["--kr-piece-1", "--kr-piece-4"] as const) {
        const sheet = roles[piece];
        if (sheet === "transparent") throw new Error(`${piece} 에 색이 없다`);
        expect(contrastRatio(KR_COLORS["kr-hongwha"], KR_COLORS[sheet]), `${piece} ${sheet}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("밝은 판이 기본이고 어두운 판은 어두운 설정 질의 안에만 있다", () => {
    const css = krThemeCss("[data-x]");
    const parts = css.split("@media (prefers-color-scheme: dark)");
    expect(parts).toHaveLength(2);
    const [day, night] = parts as [string, string];

    expect(day).toMatch(/^\[data-x\]\{[^{}]+\}$/);
    expect(day).toContain("--kr-bg:var(--kr-changho)");
    expect(day).not.toContain("--kr-bg:var(--kr-ottchil)");
    expect(night).toMatch(/^\{\[data-x\]\{[^{}]+\}\}$/);
    expect(night).toContain("--kr-bg:var(--kr-ottchil)");
    expect(night).toContain("--kr-surface-head:transparent");
    expect(css).not.toMatch(/#[0-9a-f]{3,8}/i);
  });
});
