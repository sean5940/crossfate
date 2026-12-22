/** 루트 레이아웃이 한 번만 내는 두 판의 색 변수 CSS 를 본다(ADR-0078 2.2). */
import { describe, expect, it } from "vitest";

import { krCssVariables } from "@/lib/design/kr-tokens";
import { ROOT_THEME_CSS, THEME_ONLY_CSS } from "@/lib/design/theme-css";

const DARK = "@media (prefers-color-scheme: dark)";

describe("두 판의 색 변수 CSS", () => {
  it("밝은 판은 :root 에, 어두운 판은 기기 설정 질의 안의 :root 에 둔다", () => {
    expect(ROOT_THEME_CSS).toContain(`:root{${krCssVariables("light")}}`);
    expect(ROOT_THEME_CSS).toContain(`${DARK}{:root{${krCssVariables("dark")}}}`);
    expect(ROOT_THEME_CSS.indexOf(":root{")).toBeLessThan(ROOT_THEME_CSS.indexOf(DARK));
  });

  it("바탕과 글자 역할이 판마다 갈린다", () => {
    const [day = "", night = ""] = [...ROOT_THEME_CSS.matchAll(/--kr-bg:([^;}]+)/g)].map((hit) => hit[1]);
    expect([day, night]).toEqual(["var(--kr-changho)", "var(--kr-ottchil)"]);
    const texts = [...ROOT_THEME_CSS.matchAll(/--kr-text:([^;}]+)/g)].map((hit) => hit[1]);
    expect(texts).toEqual(["var(--kr-ottchil)", "var(--kr-mosi)"]);
  });

  it("판에 맞지 않는 장식을 숨기는 규칙을 함께 낸다", () => {
    expect(ROOT_THEME_CSS).toContain(THEME_ONLY_CSS);
    expect(THEME_ONLY_CSS).toContain("[data-kr-night-only]{display:none!important}");
    expect(THEME_ONLY_CSS).toContain("[data-kr-day-only]{display:none!important}");
  });

  it("style 요소를 닫거나 React 가 바꿔 적는 글자를 담지 않는다", () => {
    expect(ROOT_THEME_CSS).not.toMatch(/[<>&"']/);
  });
});
