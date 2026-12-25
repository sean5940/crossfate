import { readFile } from "node:fs/promises";

import { ImageResponse } from "next/og";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { newyearOgElement } from "@/components/newyear/newyear-og";
import { KR_COLORS } from "@/lib/newyear/kr-tokens";

import { newyearOgFonts, OG_BODY_LANG, OG_SEAL_FONT, OG_TITLE_FONT, OG_TITLE_LANG } from "../og-fonts";
import { buildSharedNewyearView } from "../view";

vi.setConfig({ testTimeout: 60_000 });

vi.mock("next/headers", () => ({
  headers: async () => {
    throw new Error("요청 문맥이 없다");
  },
}));

const view = (locale: "ko" | "en") => buildSharedNewyearView(locale, "811-goat")!;
const element = (locale: "ko" | "en") =>
  newyearOgElement({ locale, ddi: view(locale).ddi.ipchun, summary: view(locale).summary });
const textOf = (html: string) => html.replace(/<[^>]+>/g, "\n").split("\n").filter((line) => line !== "");

describe("신년 공유 이미지", () => {
  it("띠와 제목과 한 줄 총평과 이름만 싣는다", async () => {
    expect(textOf(renderToStaticMarkup(await element("ko")))).toEqual([
      "\u672a",
      "양띠",
      "2027 신년 운세",
      view("ko").summary,
      "교차운세",
    ]);
    expect(textOf(renderToStaticMarkup(await element("en")))).toEqual([
      "\u672a",
      "Goat (Yang)",
      "2027 New Year Fortune",
      view("en").summary,
      "Crossfate",
    ]);
  });

  it("한국어 판은 제목만 제목 글꼴의 언어 표식을 단다", async () => {
    // 제목 글꼴에 한글이 넉 자뿐이라 다른 글에 닿으면 「교차운세」 가 두 글꼴로 섞인다.
    const marks = async (locale: "ko" | "en") =>
      [...renderToStaticMarkup(await element(locale)).matchAll(/ lang="([^"]+)"/g)].map((match) => match[1]);
    expect(await marks("ko")).toEqual(["ko-KR", OG_TITLE_LANG]);
    expect(await marks("en")).toEqual([OG_TITLE_LANG]);
    expect((await newyearOgFonts("ko"))?.map((font) => font.lang)).toEqual([OG_TITLE_LANG, undefined, OG_BODY_LANG]);
  });

  it("한국 판 색만 쓴다", async () => {
    const html = renderToStaticMarkup(await element("ko")).replace(/src="data:[^"]+"/g, "");
    const allowed = new Set<string>(Object.values(KR_COLORS));
    const colors = html.match(/#[0-9a-f]{3,8}\b/gi) ?? [];
    expect(colors.length).toBeGreaterThan(5);
    expect(colors.filter((color) => !allowed.has(color.toLowerCase()))).toEqual([]);
  });

  it("제목·낙관·본문 글꼴을 저장소 파일에서 읽는다", async () => {
    const fonts = await newyearOgFonts("ko");
    expect(fonts?.map((font) => font.name)).toEqual([OG_TITLE_FONT, OG_SEAL_FONT, "Gothic A1"]);
    for (const font of fonts ?? []) expect(new DataView(font.data).getUint32(0)).toBe(0x00010000);
  });

  it("번들러가 바이트를 주면 파일을 읽지 않고 그 바이트를 쓴다", async () => {
    // 두 자리에 모두 낙관 글꼴을 준다. 끝의 세 바이트로 저장소 파일과 구별한다. 앞에 두 바이트를 더해 큰 버퍼의 일부로 만든다.
    const real = await readFile("apps/web/assets/fonts/noto-serif-kr-700-branches.ttf");
    const bundled = new Uint8Array([9, 9, ...real, 0, 0, 0]).subarray(2);
    vi.resetModules();
    vi.doMock("../../../assets/fonts/hahmlet-700-og-title.ttf", () => ({ default: bundled }));
    vi.doMock("../../../assets/fonts/noto-serif-kr-700-branches.ttf", () => ({ default: bundled }));
    const { newyearOgFonts: fromBundle } = await import("../og-fonts");
    expect((await fromBundle("ko"))?.slice(0, 2).map((font) => font.data.byteLength)).toEqual([real.length + 3, real.length + 3]);
  });

  it("그 글꼴로 PNG 를 그린다", async () => {
    const response = new ImageResponse(await element("ko"), { width: 1200, height: 630, fonts: (await newyearOgFonts("ko")) ?? undefined });
    const bytes = new Uint8Array(await response.arrayBuffer());
    expect([...bytes.slice(1, 4)]).toEqual([0x50, 0x4e, 0x47]);
  });
});
