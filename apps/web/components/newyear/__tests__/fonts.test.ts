import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { KR_SEAL_GLYPHS, KR_SEAL_TTF_PATH, krSans, krSeal, krSerif } from "../fonts";

interface FontOptions {
  src: string | { path: string; weight?: string }[];
  weight?: string;
  display?: string;
  variable?: string;
  preload?: boolean;
  fallback?: string[];
  declarations?: { prop: string; value: string }[];
}

// Next 변환이 없는 vitest 에서는 글꼴 함수가 던진다. 받은 옵션을 모아 두고 변수 이름만 돌려준다.
const calls = vi.hoisted(() => [] as unknown[]);
vi.mock("next/font/local", () => ({
  default: (options: { variable: string }) => {
    calls.push(options);
    return { className: "", variable: `font${options.variable}`, style: { fontFamily: "" } };
  },
}));

const FONTS_FILE = fileURLToPath(new URL("../fonts.ts", import.meta.url));
const REPO_ROOT = fileURLToPath(new URL("../../../../..", import.meta.url));
const optionsOf = (variable: string) => (calls as FontOptions[]).find((options) => options.variable === variable)!;
const pathsOf = ({ src }: FontOptions) => (typeof src === "string" ? [src] : src.map(({ path }) => path));

/** ttf 의 문자표(cmap)에서 글자의 그림 번호를 찾는다. 없는 글자는 0 이다. 형식 4 와 12 만 읽는다. */
function glyphLookup(font: Buffer): (codePoint: number) => number {
  const tableCount = font.readUInt16BE(4);
  let cmap = -1;
  for (let i = 0; i < tableCount; i++) {
    const record = 12 + i * 16;
    if (font.toString("latin1", record, record + 4) === "cmap") cmap = font.readUInt32BE(record + 8);
  }
  if (cmap < 0) throw new Error("cmap 표가 없다");

  const subtables = Array.from(
    { length: font.readUInt16BE(cmap + 2) },
    (_, i) => cmap + font.readUInt32BE(cmap + 4 + i * 8 + 4),
  );

  const lookup = (at: number, code: number): number => {
    const format = font.readUInt16BE(at);
    if (format === 12) {
      const groups = font.readUInt32BE(at + 12);
      for (let i = 0; i < groups; i++) {
        const group = at + 16 + i * 12;
        const start = font.readUInt32BE(group);
        if (code >= start && code <= font.readUInt32BE(group + 4)) return font.readUInt32BE(group + 8) + code - start;
      }
    }
    if (format === 4 && code <= 0xffff) {
      const doubled = font.readUInt16BE(at + 6);
      for (let i = 0; i < doubled; i += 2) {
        if (code > font.readUInt16BE(at + 14 + i)) continue;
        const start = font.readUInt16BE(at + 16 + doubled + i);
        if (code < start) return 0;
        const delta = font.readUInt16BE(at + 16 + doubled * 2 + i);
        const rangeAt = at + 16 + doubled * 3 + i;
        const range = font.readUInt16BE(rangeAt);
        if (range === 0) return (code + delta) & 0xffff;
        const glyph = font.readUInt16BE(rangeAt + range + (code - start) * 2);
        return glyph === 0 ? 0 : (glyph + delta) & 0xffff;
      }
    }
    return 0;
  };
  return (code) => subtables.map((at) => lookup(at, code)).find((glyph) => glyph !== 0) ?? 0;
}

describe("신년 글꼴", () => {
  it("세 글꼴이 정한 변수 이름으로 나온다", () => {
    expect(krSerif.variable).toBe("font--kr-font-serif");
    expect(krSans.variable).toBe("font--kr-font-sans");
    expect(krSeal.variable).toBe("font--kr-font-seal");
    // 나머지 벌 여섯이 더 있다.
    expect(calls).toHaveLength(9);
  });

  it("모두 swap 으로 두고 큰 파일을 미리 불러오지 않는다", () => {
    for (const options of calls as FontOptions[]) {
      expect(options.display, options.variable).toBe("swap");
      expect(options.preload, options.variable).toBe(false);
    }
  });

  it("가리키는 글꼴 파일이 있고 굵기가 서체 표와 같다", () => {
    for (const options of calls as FontOptions[]) {
      for (const path of pathsOf(options)) expect(existsSync(resolve(dirname(FONTS_FILE), path)), path).toBe(true);
    }
    expect(optionsOf("--kr-font-seal").weight).toBe("700");
    for (const family of ["serif", "sans"]) {
      const core = optionsOf(`--kr-font-${family}`).src as { path: string; weight: string }[];
      expect(core.map(({ weight }) => weight)).toEqual(["400", "500", "700"]);
      for (const { path, weight } of core) expect(path).toContain(`/${family}-${weight}-core.`);
    }
  });

  it("핵심 벌 다음에 같은 서체의 나머지 벌이 오고 나머지 벌은 굵기마다 자기 범위를 단다", () => {
    const declared = ({ declarations }: FontOptions, prop: string) => declarations?.find((one) => one.prop === prop)?.value;
    for (const family of ["serif", "sans"]) {
      const restName = optionsOf(`--kr-font-${family}`).fallback?.[0];
      const rest = (calls as FontOptions[]).filter((options) => declared(options, "font-family") === restName);
      expect(rest.map(({ weight }) => weight)).toEqual(["400", "500", "700"]);
      for (const options of rest) {
        expect(pathsOf(options)[0]).toContain(`/${family}-${options.weight}-rest.`);
        expect(declared(options, "unicode-range")).toMatch(/^U\+/);
      }
    }
  });

  it("화면과 공유 이미지가 같은 낙관 글꼴 파일을 쓴다", () => {
    const [seal] = pathsOf(optionsOf("--kr-font-seal"));
    expect(resolve(dirname(FONTS_FILE), seal!)).toBe(resolve(REPO_ROOT, KR_SEAL_TTF_PATH));
  });

  it("낙관 글꼴에 지지 열두 글자가 모두 있다", () => {
    const glyphOf = glyphLookup(readFileSync(resolve(REPO_ROOT, KR_SEAL_TTF_PATH)));
    const glyphs = [...KR_SEAL_GLYPHS].map((char) => glyphOf(char.codePointAt(0)!));
    expect(glyphs).toHaveLength(12);
    expect(glyphs).not.toContain(0);
    expect(new Set(glyphs).size).toBe(12);
    // 부분집합에 없는 한글은 0 이어야 찾기가 제대로 도는 것이다.
    expect(glyphOf("가".codePointAt(0)!)).toBe(0);
  });
});
