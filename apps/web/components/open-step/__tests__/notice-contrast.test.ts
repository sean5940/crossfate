import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import { patchClass } from "@/components/ui/Patch";
import type { KrTheme } from "@/lib/design/kr-tokens";
import { resolveColor } from "@/test-support/legacy-colors";

import { CheckoutOpenStepBlock } from "../CheckoutOpenStepBlock";
import { getOpenStepCheckoutMessages } from "../checkout-messages";

type Rgb = readonly [number, number, number];

/** 색 변수가 그 판에서 실제로 되는 색이다. */
function tokenColor(name: string, theme: KrTheme): Rgb {
  const hex = resolveColor(name, theme);
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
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

/** 제한 사실 문장은 자기 바탕 없이 읽는 글 조각(`kr-saemosi`) 위에 놓인다. 바탕은 그 조각의 클래스에서 읽는다. */
function noticeColors(className: string, theme: KrTheme): { text: Rgb; background: Rgb } {
  const text = /(?:^|\s)text-\((--kr-[a-z-]+)\)/.exec(className)?.[1];
  const patch = patchClass("kr-saemosi");
  const background = (theme === "dark" ? /(?:^|\s)dark:bg-\((--kr-[a-z-]+)\)/ : /(?:^|\s)bg-\((--kr-[a-z-]+)\)/).exec(patch)?.[1];
  if (text === undefined || background === undefined) {
    throw new Error("제한 사실 문장의 글자색이나 조각의 바탕색 토큰을 찾지 못했다");
  }
  return { text: tokenColor(text, theme), background: tokenColor(background, theme) };
}

describe("결제 화면 제한 사실 줄의 색 대비", () => {
  // 계산식이 틀리면 아래 대비 검사가 거짓으로 통과하므로 값이 정해진 쌍으로 먼저 확인한다.
  it("검정 글자와 흰 배경의 대비를 21로 계산한다", () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
  });

  // 팔레트 토큰이나 안내 줄 클래스가 바뀌어도 글자가 읽히지 않게 되는 일을 조용히 두지 않으려는 검사다.
  it.each(["light", "dark"] as const)("화면에 그린 제한 사실 문장의 글자와 배경 대비는 %s 판에서 4.5:1 이상이다", (theme) => {
    const { text, background } = noticeColors(renderedClass("restriction_sentence"), theme);

    expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  // 결제 화면은 조각 안에 상자를 두지 않는다. 위 대비 검사도 문장이 조각 바탕 위에 바로 놓인다고 보고 잰다.
  it("제한 사실 문장과 결제 전 안내 접힘 안 세 문단은 배경색 클래스 없이 그려진다", () => {
    for (const key of ["restriction_sentence", "delivery_method", "withdrawal_notice", "anyone_opens_notice"]) {
      const classes = renderedClass(key).split(/\s+/);
      expect(classes.filter((token) => token.startsWith("bg-")), `${key} 의 배경색 클래스`).toEqual([]);
    }
  });
});
