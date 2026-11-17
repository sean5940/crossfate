// @vitest-environment jsdom
/**
 * 결과 본문이 남은 뽑기 횟수를 보고 다시 뽑기 링크를 그릴지 정하는지 본다.
 * 서버에서 그리는 화면이라 효과를 돌리지 않는 정적 렌더로 HTML 을 만들어 본다.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import type { OmikujiResultView } from "@/server/omikuji/result-view";

import { OmikujiResult } from "../OmikujiResult";

vi.mock("next/font/google", () => ({
  Nanum_Brush_Script: () => ({ className: "brush", style: { fontFamily: "Brush" } }),
}));

const REDRAW = '[data-ux-key="ux.omikuji_draw.02.redraw"]';

function renderWithRemaining(remainingToday: number): HTMLElement {
  const verse = OMIKUJI_VERSES_KO.botong[0]!;
  const view: OmikujiResultView = {
    kstDay: "2026-12-01",
    drawIndex: 1,
    grade: "botong",
    gradeName: "보통",
    verse,
    inkSrc: "/omikuji/ink/botong.webp",
    inkAlt: "보통 수묵화",
    remainingToday,
  };
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(createElement(OmikujiResult, { view, shareUrl: "https://crossfate.example/omikuji", sajuHref: "/birth" }));
  return host;
}

describe("다시 뽑기 링크", () => {
  it("오늘 남은 뽑기가 0번이면 다시 뽑기 링크가 없다", () => {
    expect(renderWithRemaining(0).querySelector(REDRAW)).toBeNull();
  });

  it("오늘 남은 뽑기가 1번이면 1번 남았다는 글의 링크가 뽑기 화면으로 간다", () => {
    const link = renderWithRemaining(1).querySelector(REDRAW);

    expect(link?.textContent).toBe("다시 뽑기(오늘 1번 남음)");
    expect(link?.getAttribute("href")).toBe("/omikuji");
  });

  it("어제 결과를 오늘 열어 남은 뽑기가 3번이면 3번 남았다는 글의 링크가 보인다", () => {
    const link = renderWithRemaining(3).querySelector(REDRAW);

    expect(link?.textContent).toBe("다시 뽑기(오늘 3번 남음)");
    expect(link?.getAttribute("href")).toBe("/omikuji");
  });
});
