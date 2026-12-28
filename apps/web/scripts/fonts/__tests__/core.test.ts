// @vitest-environment node
/** 핵심 벌과 나머지 벌이 원본의 글자를 빠짐없이 겹치지 않게 나눠 갖고 크기 한도를 지키는지 본다. */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { CORE_DIR, FONT_DIR, HB_SUBSET_VERSION, REST_FONTS_FILE, buildFace, readList, restFontsFor, sourceCodePoints } from "../core.mts";
import { COMMON_FACES, COMMON_TOTAL_MAX, CORE_TOTAL_MAX, FACES } from "../faces.mts";
import type { Face } from "../faces.mts";
import { unicodeRange } from "../rest-fonts.mts";
import { codePointsOf, toTtf, toWoff2, woff2Table } from "../woff2.mts";

vi.setConfig({ testTimeout: 60_000 });

const fileOf = (name: Face["name"], part: "core" | "rest") => path.join(CORE_DIR, `${name}-${part}.woff2`);
const codesOf = (name: Face["name"], part: "core" | "rest") => codePointsOf(woff2Table(readFileSync(fileOf(name, part)), "cmap"));
const sizeOf = (names: readonly Face["name"][]) => names.reduce((sum, name) => sum + statSync(fileOf(name, "core")).size, 0);

/**
 * 조각을 모아 그리는 글자 가운데 빈 조각을 부르는 글리프의 번호다. 받침이 빈 조각이면 「랗」 이 「라」 처럼 보인다.
 * woff2 의 glyf 에는 글리프마다의 윤곽 수가 맨 앞에 있고 조각 목록은 다섯째 줄기에 있다(규격 5.1).
 */
function glyphsWithEmptyPart(woff2: Buffer): number[] {
  const glyf = woff2Table(woff2, "glyf");
  const count = glyf.readUInt16BE(4);
  const sizes = Array.from({ length: 4 }, (_, i) => glyf.readUInt32BE(8 + i * 4));
  const contoursOf = (glyph: number) => glyf.readInt16BE(36 + glyph * 2);
  let at = 36 + sizes.reduce((sum, size) => sum + size, 0);
  const broken: number[] = [];
  for (let glyph = 0; glyph < count; glyph += 1) {
    if (contoursOf(glyph) >= 0) continue;
    for (let more = true; more; ) {
      const flag = glyf.readUInt16BE(at);
      if (contoursOf(glyf.readUInt16BE(at + 2)) === 0) broken.push(glyph);
      more = (flag & 0x20) !== 0;
      at += 4 + (flag & 1 ? 4 : 2) + (flag & 8 ? 2 : flag & 0x40 ? 4 : flag & 0x80 ? 8 : 0);
    }
  }
  return broken;
}

/** 저장소의 글꼴을 만든 판이 이 기기에 있는지 본다. CI 에는 없다. */
function hasSameTool(): boolean {
  try {
    return execFileSync("hb-subset", ["--version"], { encoding: "utf8" }).includes(HB_SUBSET_VERSION);
  } catch {
    return false;
  }
}

describe("핵심 벌과 나머지 벌", () => {
  it.each(FACES)("$name 의 두 벌을 합치면 원본의 글자와 같고 겹치지 않는다", (face) => {
    const core = codesOf(face.name, "core");
    const rest = codesOf(face.name, "rest");
    expect(sourceCodePoints(face).length).toBeGreaterThan(2_700);
    expect([...core, ...rest].sort((a, b) => a - b)).toEqual(sourceCodePoints(face));
  });

  it.each(FACES)("$name 의 핵심 벌에는 글자 목록에 적힌 글자만 있다", (face) => {
    expect(codesOf(face.name, "core")).toEqual(readList(face).map((char) => char.codePointAt(0)));
  });

  it.each(FACES)("$name 의 조각을 모아 그리는 글자에 빈 조각이 없다", ({ name }) => {
    expect(glyphsWithEmptyPart(readFileSync(fileOf(name, "core")))).toEqual([]);
    expect(glyphsWithEmptyPart(readFileSync(fileOf(name, "rest")))).toEqual([]);
  });

  it("공유 그림의 본문 글꼴에도 빈 조각이 없다", () => {
    const ttf = readFileSync(path.join(FONT_DIR, "../../public/og-fonts/gothic-a1-700.ttf"));
    expect(glyphsWithEmptyPart(toWoff2(ttf))).toEqual([]);
  });

  it("핵심 벌이 크기 한도 안이다", () => {
    expect(sizeOf(FACES.map(({ name }) => name))).toBeLessThan(CORE_TOTAL_MAX);
    expect(sizeOf(COMMON_FACES)).toBeLessThan(COMMON_TOTAL_MAX);
  });

  it("나머지 벌의 선언이 글자 목록과 맞는다", () => {
    expect(readFileSync(REST_FONTS_FILE, "utf8")).toBe(restFontsFor(readList));
  });

  it.skipIf(!hasSameTool())("글자 목록만으로 다시 만들면 같은 바이트가 나온다", () => {
    for (const face of FACES) {
      const { core, rest } = buildFace(face, readList(face));
      expect(core.equals(readFileSync(fileOf(face.name, "core"))), `${face.name} 핵심`).toBe(true);
      expect(rest.equals(readFileSync(fileOf(face.name, "rest"))), `${face.name} 나머지`).toBe(true);
    }
  });
});

describe("원본을 푸는 길", () => {
  it.each([...new Set(FACES.map(({ source }) => source))])("%s 를 풀었다가 다시 묶으면 윤곽이 원본과 바이트까지 같다", (source) => {
    const woff2 = readFileSync(path.join(FONT_DIR, source));
    expect(woff2Table(toWoff2(toTtf(woff2)), "glyf").equals(woff2Table(woff2, "glyf"))).toBe(true);
  });
});

describe("나머지 벌의 범위", () => {
  const codes = (text: string) => [...text].map((char) => char.codePointAt(0)!);

  it("핵심 벌의 글자에서 끊고 글꼴에 없는 한글은 건너뛰어 잇는다", () => {
    // 글꼴에는 「가 각 간 감」 만 있고 그 가운데 「간」 이 핵심 벌에 든다.
    expect(unicodeRange(codes("가각간감"), new Set(codes("간")))).toBe("U+AC00-AC01,U+AC10");
    expect(unicodeRange(codes("가감"), new Set())).toBe("U+AC00-AC10");
  });

  it("한글이 아닌 글자는 글꼴에 있는 것만 적는다", () => {
    expect(unicodeRange(codes("ACé"), new Set())).toBe("U+41,U+43,U+E9");
  });
});
