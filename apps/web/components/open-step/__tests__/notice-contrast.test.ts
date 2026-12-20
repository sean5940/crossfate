import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { CheckoutOpenStepBlock } from "../CheckoutOpenStepBlock";
import { getOpenStepCheckoutMessages } from "../checkout-messages";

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

const BLOCK_MARKUP = renderToStaticMarkup(
  createElement(CheckoutOpenStepBlock, { messages: getOpenStepCheckoutMessages("ko") }),
);

/** 렌더한 결제 블록에서 `data-ux-key` 가 `key` 로 끝나는 요소의 class 속성 값을 읽는다. */
function renderedClass(key: string): string {
  const found = new RegExp(`<[a-z0-9]+ data-ux-key="[^"]*\\.${key}" class="([^"]*)"`).exec(BLOCK_MARKUP);
  if (!found || found[1] === undefined) {
    throw new Error(`렌더한 결제 블록에서 ${key} 요소의 class 를 찾지 못했다`);
  }
  return found[1];
}

function noticeColors(className: string): { text: Rgb; background: Rgb } {
  const background = /bg-\[color-mix\(in_srgb,var\(--color-([a-z-]+)\)_(\d+)%,var\(--color-([a-z-]+)\)\)\]/.exec(
    className,
  );
  const text = /text-\[var\(--color-([a-z-]+)\)\]/.exec(className);
  if (!background || !text) {
    throw new Error("제한 사실 문장 class 에서 배경 혼합색이나 글자색 토큰을 찾지 못했다");
  }
  const [, first, percent, second] = background;
  if (first === undefined || percent === undefined || second === undefined || text[1] === undefined) {
    throw new Error("제한 사실 문장 class 의 색 토큰 이름을 읽지 못했다");
  }
  return {
    text: tokenColor(text[1]),
    background: mixSrgb(tokenColor(first), Number(percent), tokenColor(second)),
  };
}

describe("결제 화면 제한 사실 띠의 색 대비", () => {
  // 계산식이 틀리면 아래 대비 검사가 거짓으로 통과하므로 값이 정해진 쌍으로 먼저 확인한다.
  it("검정 글자와 흰 배경의 대비를 21로 계산한다", () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
  });

  // 팔레트 토큰이나 띠 클래스가 바뀌어도 글자가 읽히지 않게 되는 일을 조용히 두지 않으려는 검사다.
  it("화면에 그린 제한 사실 문장의 글자와 배경 대비는 4.5:1 이상이다", () => {
    const { text, background } = noticeColors(renderedClass("restriction_sentence"));

    expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  // 결제 화면은 상자 안에 상자를 두지 않는다. 띠 면은 제한 사실 문장 하나에만 둔다.
  it("결제 전 안내 접힘 안 세 문단은 배경색 클래스 없이 그려진다", () => {
    for (const key of ["delivery_method", "withdrawal_notice", "anyone_opens_notice"]) {
      const classes = renderedClass(key).split(/\s+/);
      expect(classes.filter((token) => token.startsWith("bg-")), `${key} 의 배경색 클래스`).toEqual([]);
    }
  });
});
