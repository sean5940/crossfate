// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ImageResponse } from "next/og";
import { createElement, type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { TYPE_KEYS } from "@crossfate/axes";

import { PASTEL_TOKENS } from "../pastel-tokens";
import { typeEmblemPath } from "../type-emblems";

vi.setConfig({ testTimeout: 60_000 });

const PUBLIC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public");

async function renderPng(child: ReactElement): Promise<Buffer> {
  const tree = createElement(
    "div",
    { style: { display: "flex", width: "100%", height: "100%", background: PASTEL_TOKENS.ink } },
    child,
  );
  return Buffer.from(await new ImageResponse(tree, { width: 240, height: 240 }).arrayBuffer());
}

function dataUri(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/**
 * 공유 이미지(satori)가 유형 SVG 를 data URI `img` 로 받아 실제로 그리는지 본다(ADR-0029 3절 Risks).
 * satori 는 못 읽는 그림을 오류 없이 빼고 그리므로 응답이 오는 것만으로는 모른다.
 * 그림 자리를 비운 판과 PNG 바이트가 달라야 그림이 그려진 것이다.
 */
describe("유형 그림 SVG 를 공유 이미지가 그린다", () => {
  it("그림 자리를 비운 판과 32장 각각의 PNG 가 다르다", async () => {
    const blank = await renderPng(createElement("div", { style: { width: 240, height: 240 } }));
    const notDrawn: string[] = [];
    for (const key of TYPE_KEYS) {
      const svg = readFileSync(path.join(PUBLIC_DIR, typeEmblemPath(key)), "utf8");
      const png = await renderPng(createElement("img", { src: dataUri(svg), width: 240, height: 240 }));
      if (png.equals(blank)) notDrawn.push(key);
    }
    expect(notDrawn).toEqual([]);
  });

  it("아무것도 그리지 않는 SVG 는 빈 판과 같게 나온다(위 비교가 그림 유무를 가른다는 견본)", async () => {
    const blank = await renderPng(createElement("div", { style: { width: 240, height: 240 } }));
    const empty = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><g/></svg>';
    const png = await renderPng(createElement("img", { src: dataUri(empty), width: 240, height: 240 }));
    expect(png.equals(blank)).toBe(true);
  });
});
