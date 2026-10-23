import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { NOTICE_BOX_CLASS } from "../notice-style";

type Rgb = readonly [number, number, number];

const GLOBALS_CSS = readFileSync(
  fileURLToPath(new URL("../../../app/globals.css", import.meta.url)),
  "utf8",
);

function tokenColor(name: string): Rgb {
  const found = new RegExp(`--color-${name}:\\s*#([0-9a-fA-F]{6})\\b`).exec(GLOBALS_CSS);
  if (!found || found[1] === undefined) {
    throw new Error(`globals.css 에서 --color-${name} 색을 찾지 못했다`);
  }
  const hex = found[1];
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

// CSS color-mix(in srgb) 는 두 색의 채널값을 비율대로 선형 보간한다.
function mixSrgb(first: Rgb, firstPercent: number, second: Rgb): Rgb {
  const ratio = firstPercent / 100;
  return [
    first[0] * ratio + second[0] * (1 - ratio),
    first[1] * ratio + second[1] * (1 - ratio),
    first[2] * ratio + second[2] * (1 - ratio),
  ];
}

function luminance([red, green, blue]: Rgb): number {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

function contrastRatio(first: Rgb, second: Rgb): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

function noticeColors(): { text: Rgb; background: Rgb } {
  const background = /bg-\[color-mix\(in_srgb,var\(--color-([a-z-]+)\)_(\d+)%,var\(--color-([a-z-]+)\)\)\]/.exec(
    NOTICE_BOX_CLASS,
  );
  const text = /text-\[var\(--color-([a-z-]+)\)\]/.exec(NOTICE_BOX_CLASS);
  if (!background || !text) {
    throw new Error("NOTICE_BOX_CLASS 에서 배경 혼합색이나 글자색 토큰을 찾지 못했다");
  }
  const [, first, percent, second] = background;
  if (first === undefined || percent === undefined || second === undefined || text[1] === undefined) {
    throw new Error("NOTICE_BOX_CLASS 의 색 토큰 이름을 읽지 못했다");
  }
  return {
    text: tokenColor(text[1]),
    background: mixSrgb(tokenColor(first), Number(percent), tokenColor(second)),
  };
}

describe("안내 문구와 누구나 열기 고지 칸의 색 대비", () => {
  // 계산식이 틀리면 아래 대비 검사가 거짓으로 통과하므로 값이 정해진 쌍으로 먼저 확인한다.
  it("검정 글자와 흰 배경의 대비를 21로 계산한다", () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
  });

  // 팔레트 토큰이나 칸 클래스가 바뀌어도 글자가 읽히지 않게 되는 일을 조용히 두지 않으려는 검사다.
  it("안내 문구 칸의 글자와 배경 대비는 4.5:1 이상이다", () => {
    const { text, background } = noticeColors();

    expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(4.5);
  });
});
