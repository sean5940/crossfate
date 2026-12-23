// @vitest-environment jsdom

/**
 * 화면의 시조는 명조로 쓰고 저장·공유 이미지의 시조는 붓글씨로 그리는지 본다.
 * 글꼴 파일은 받지 않는다. 클래스마다 다른 글꼴 이름을 걸어 어느 요소의 글꼴을 읽었는지로 가른다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { OmikujiResultView, OmikujiSlipResultView } from "@/server/omikuji/result-view";

import { OmikujiResult } from "../OmikujiResult";
import { OmikujiSlipResult } from "../OmikujiSlipResult";
import { renderShareImage, type ShareImageSpec } from "../share-image";

vi.mock("next/font/local", () => ({ default: () => ({ className: "brush", variable: "", style: {} }) }));

const SPEC: ShareImageSpec = {
  gradeName: "대길",
  sijo: ["첫째 줄", "둘째 줄", "셋째 줄"],
  readingSummary: "소원: 이루어져요",
  todoLine: "",
  artSrc: "",
  footer: "교차운세 crossfate.app",
};

const slipView = {
  grade: "daikichi",
  stickNo: 17,
  stickLine: "산가지 17번",
  gradeName: "대길",
  gradeHanja: "\u5927\u5409",
  art: { src: "/omikuji/art/daikichi-1.svg", alt: "옛 그림" },
  poem: SPEC.sijo,
  items: [{ item: "wish", label: "소원", line: "이루어져요", uxKey: "ux.epic_20261220.02.item_wish" }],
  kstDay: "2026-12-19",
  drawIndex: 1,
  remainingToday: 2,
  shareId: "abc",
  isPast: false,
} as unknown as OmikujiSlipResultView;

const oldView = {
  kstDay: "2026-12-01",
  drawIndex: 1,
  grade: "daeun",
  gradeName: "대운",
  verse: { chojang: SPEC.sijo[0], jungjang: SPEC.sijo[1], jongjang: SPEC.sijo[2], reading: "풀이예요.", todo: "물 한 잔 마시기" },
  inkSrc: "/omikuji/ink/daeun.webp",
  inkAlt: "그림",
  remainingToday: 2,
  shareId: "abc",
  isPast: false,
} as unknown as OmikujiResultView;

const links = { shareUrl: "https://crossfate.example/omikuji/s/abc", sajuHref: "/birth", redrawHref: "/omikuji" };

/** 캔버스와 글꼴 대역이다. 글꼴 받기가 끝난 때와 시조 줄을 찍은 글꼴을 차례로 적는다. */
function stubCanvas(): string[] {
  const log: string[] = [];
  let font = "";
  const context = new Proxy({} as Record<string, unknown>, {
    get: (_, key) => {
      if (key === "measureText") return () => ({ width: 10 });
      if (key === "fillText") return (text: string) => SPEC.sijo.includes(text) && log.push(`draw ${font}`);
      return () => undefined;
    },
    set: (_, key, value) => {
      if (key === "font") font = String(value);
      return true;
    },
  });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => callback(new Blob(["x"], { type: "image/png" })));
  const load = async (request: string) => {
    await Promise.resolve();
    log.push(`load ${request}`);
    return [];
  };
  Object.defineProperty(document, "fonts", { configurable: true, value: { load } });
  return log;
}

beforeEach(() => {
  const style = document.createElement("style");
  style.textContent = '[data-ux-key$="sijo_chojang"] { font-family: ScreenSerif; } .brush { font-family: BrushFace; }';
  document.head.appendChild(style);
});

afterEach(() => {
  cleanup();
  document.head.replaceChildren();
  vi.restoreAllMocks();
});

describe("저장·공유 이미지의 시조 글꼴", () => {
  it.each([
    ["열 등급 결과", () => <OmikujiSlipResult view={slipView} {...links} />],
    ["옛 결과", () => <OmikujiResult view={oldView} {...links} />],
  ])("%s 화면의 시조는 명조여도 이미지에는 붓글씨를 받은 뒤 그 글꼴로 찍는다", async (_, screen) => {
    const { container } = render(screen());
    const line = container.querySelector('[data-ux-key$="sijo_chojang"]');
    expect(line?.closest(".brush")).toBeNull();

    const log = stubCanvas();
    await renderShareImage(SPEC, document);

    expect(log).toHaveLength(4);
    expect(log[0]).toBe("load 64px BrushFace");
    for (const drawn of log.slice(1)) expect(drawn).toMatch(/^draw 64px BrushFace,/);
  });
});
