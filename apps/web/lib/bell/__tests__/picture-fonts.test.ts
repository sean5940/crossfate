// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { drawBellPicture } from "@/lib/bell/picture";
import { drawWishPicture } from "@/lib/bell/wish-picture";
import type { WishSheet } from "@/lib/bell/wish-picture";

/** 제목 글꼴은 굵기마다 파일이 달라 그림에 쓰는 굵기를 그리기 전에 모두 받아야 한다. */
function watchFonts(): string[][] {
  const calls: string[][] = [];
  Object.defineProperty(document, "fonts", { configurable: true, value: { load: async (font: string, text: string) => void calls.push([font.split(" ")[0]!, text]) } });
  // jsdom 에는 캔버스가 없다. 여기서 그리기를 멈춘다.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  return calls;
}

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, "fonts");
  Reflect.deleteProperty(HTMLImageElement.prototype, "decode");
});

describe("종 그림의 글꼴", () => {
  it("다 찬 종은 제목의 700 과 주소의 500 을 받는다", async () => {
    const calls = watchFonts();
    Object.defineProperty(HTMLImageElement.prototype, "decode", { configurable: true, value: async () => {} });
    await drawBellPicture({ title: "서른세 번", address: "crossfate.app/bell", fontFamily: "serif" });
    expect(calls).toEqual([["700", "서른세 번"], ["500", "crossfate.app/bell"]]);
  });

  it("소원지는 소원과 자리 이름의 700 과 주소의 500 을 받는다", async () => {
    const calls = watchFonts();
    const sheet = { letter: { text: "푹 자기" } } as WishSheet;
    await drawWishPicture({ sheets: [sheet], place: "첫째 줄", address: "crossfate.app/bell/abc", fontFamily: "serif" });
    expect(calls).toEqual([["700", "푹 자기첫째 줄"], ["500", "crossfate.app/bell"]]);
  });
});
