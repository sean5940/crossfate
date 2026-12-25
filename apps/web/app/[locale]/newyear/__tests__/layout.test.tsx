import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { krCssVariables, krThemeCss } from "@/lib/newyear/kr-tokens";

import NewyearLayout from "../layout";

// Next 변환이 없는 vitest 에서는 글꼴 함수가 던진다.
vi.mock("next/font/local", () => ({
  default: ({ variable }: { variable: string }) => ({
    className: "",
    variable: `font${variable}`,
    style: { fontFamily: "" },
  }),
}));

const html = renderToStaticMarkup(
  <NewyearLayout>
    <main>본문</main>
  </NewyearLayout>,
);
const root = html.match(/^<div[^>]*>/)![0];
const css = html.match(/<style>([\s\S]*?)<\/style>/)![1]!;

/** 맨 바깥 규칙을 머리와 몸으로 나눈다. */
function topLevelRules(source: string) {
  const rules: { head: string; body: string }[] = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  [...source].forEach((char, i) => {
    if (char === "{" && depth++ === 0) open = i;
    if (char === "}" && --depth === 0) {
      rules.push({ head: source.slice(start, open).trim(), body: source.slice(open + 1, i) });
      start = i + 1;
    }
  });
  expect(depth).toBe(0);
  return rules;
}

const rulesWith = (needle: string) => topLevelRules(css).filter(({ body }) => body.includes(needle));

describe("신년 레이아웃", () => {
  it("바깥 칸에 낙관 글꼴과 색 변수가 있고 본문을 감싼다", () => {
    // 제목·본문 글꼴은 루트 레이아웃이 언어에 맞춰 단다. 여기서 다시 달면 일본어 글꼴 설정을 덮는다.
    expect(root).toContain(`class="font--kr-font-seal"`);
    for (const [name, value] of Object.entries(krCssVariables())) expect(root).toContain(`${name}:${value}`);
    expect(root).toContain('data-kr-theme=""');
    expect(html).toMatch(/<main>본문<\/main><\/div>$/);
  });

  it("스타일 한 덩이에 두 판의 역할 색이 들어간다", () => {
    expect(html.match(/<style/g)).toHaveLength(1);
    expect(css).toContain(krThemeCss("[data-kr-theme]"));
  });

  it("판에 맞지 않는 부품을 인라인 display 보다 세게 숨긴다", () => {
    expect(rulesWith("data-kr-night-only")).toEqual([
      {
        head: "@media not all and (prefers-color-scheme: dark)",
        body: "[data-kr-night-only]{display:none!important}",
      },
    ]);
    expect(rulesWith("data-kr-day-only")).toEqual([
      { head: "@media (prefers-color-scheme: dark)", body: "[data-kr-day-only]{display:none!important}" },
    ]);
  });

  it("낙관 움직임은 동작 줄이기를 켜지 않은 기기에서만 한 번 돈다", () => {
    expect(rulesWith("animation")).toEqual([
      {
        head: "@media (prefers-reduced-motion: no-preference)",
        body: "[data-seal-stamp]{animation:kr-seal-stamp 400ms 1 both}",
      },
    ]);
    const frames = topLevelRules(css).filter(({ head }) => head === "@keyframes kr-seal-stamp");
    expect(frames.map(({ body }) => body)).toEqual([
      "from{transform:scale(1.15);opacity:0}to{transform:scale(1);opacity:1}",
    ]);
  });

  it("스크립트로 판을 고르지 않는다", () => {
    expect(html).not.toContain("<script");
  });
});
