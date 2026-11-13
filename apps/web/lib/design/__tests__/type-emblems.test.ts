import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";

import { PASTEL_TOKENS, cssThemeTokens, pastelTokenValues } from "../pastel-tokens";
import { emblemPathForArt, svgPaintColors, typeEmblemPath } from "../type-emblems";

const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

describe("파스텔 토큰", () => {
  it("토큰 값을 소문자 hex 열 개로 낸다", () => {
    expect(pastelTokenValues()).toEqual(Object.values(PASTEL_TOKENS).map((v) => v.toLowerCase()));
    expect(pastelTokenValues()).toHaveLength(10);
  });

  it("전역 CSS 의 --color-* 변수를 읽고 var() 참조나 다른 속성은 읽지 않는다", () => {
    const css = "@theme {\n  --color-ink: #FBF7F2;\n  --color-ink-soft: #f5eee8;\n}\n.a { outline: 2px solid var(--color-gold); color: red; }";
    expect(cssThemeTokens(css)).toEqual({ "--color-ink": "#FBF7F2", "--color-ink-soft": "#f5eee8" });
  });

  it("지금 전역 CSS 의 같은 이름 변수가 토큰과 같다", () => {
    const theme = cssThemeTokens(readFileSync(path.join(WEB_DIR, "app", "globals.css"), "utf8"));
    const kebab = (name: string) => `--color-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    for (const [name, value] of Object.entries(PASTEL_TOKENS)) {
      expect(theme[kebab(name)]?.toLowerCase(), name).toBe(value);
    }
  });
});

describe("유형 그림 경로와 칠 색", () => {
  it("유형 키 32개가 서로 다른 SVG 경로로 가고 유형 이름 대응의 그림 이름을 따른다", () => {
    const paths = TYPE_KEYS.map((key) => typeEmblemPath(key));
    expect(new Set(paths).size).toBe(32);
    for (const key of TYPE_KEYS) {
      const art = typeNames("ko")[key]!.art;
      expect(typeEmblemPath(key)).toBe(`/types/${art.replace(/\.webp$/, "")}.svg`);
    }
  });

  it("그림 이름의 확장자를 svg 로 바꾼다", () => {
    expect(emblemPathForArt("bright-falcon.webp")).toBe("/types/bright-falcon.svg");
    expect(emblemPathForArt("bright-falcon")).toBe("/types/bright-falcon.svg");
  });

  it("칠 색을 소문자로 모으고 none·currentColor·그라데이션 참조는 뺀다", () => {
    const svg =
      '<svg><rect fill="url(#bg)"/><circle fill="#FFFFFF" stroke=\'#ECE2DA\'/><path style="fill: #B4475F; stroke:none"/><stop stop-color="#fce6dc"/><g fill="currentColor"/><rect fill="#ffffff"/></svg>';
    expect([...svgPaintColors(svg)].sort()).toEqual(["#b4475f", "#ece2da", "#fce6dc", "#ffffff"]);
  });

  it("stop-color 안의 color 를 따로 세지 않고 data-fill 같은 다른 속성도 세지 않는다", () => {
    expect(svgPaintColors('<svg><stop stop-color="#ebe4f7"/><g data-fill="#000000"/></svg>')).toEqual(["#ebe4f7"]);
  });
});
