import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * 탭 아이콘과 홈 화면 아이콘.
 *
 * 세 파일 모두 scripts/make-icons.mjs 가 만든다. create-next-app 이 깔아 둔
 * 기본 favicon.ico 가 한동안 운영에 그대로 나가 탭에 Vercel 로고가 떴다.
 * 그 파일로 되돌아가거나 손으로 조립하는 ICO 가 깨지면 여기서 잡는다.
 */
const APP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../app");

const PNG_SIGNATURE = "89504e470d0a1a0a";

describe("앱 아이콘 파일", () => {
  it("favicon.ico 에 16·32·48 크기 PNG 가 들어 있다", () => {
    const ico = readFileSync(path.join(APP_DIR, "favicon.ico"));
    // 머리 6바이트: 예약(0), 종류(1 = 아이콘), 장 수
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    const count = ico.readUInt16LE(4);

    const sizes: number[] = [];
    for (let i = 0; i < count; i += 1) {
      const entry = 6 + i * 16;
      const width = ico.readUInt8(entry);
      const length = ico.readUInt32LE(entry + 8);
      const offset = ico.readUInt32LE(entry + 12);
      expect(ico.subarray(offset, offset + 8).toString("hex")).toBe(PNG_SIGNATURE);
      expect(offset + length).toBeLessThanOrEqual(ico.length);
      sizes.push(width);
    }
    expect(sizes).toEqual([16, 32, 48]);
  });

  // iOS 는 투명한 곳을 검게 칠하고 모서리를 알아서 깎는다. 꽉 찬 사각형이어야 한다.
  it("apple-icon.png 는 투명한 곳 없는 180 픽셀 사각형이다", () => {
    const png = readFileSync(path.join(APP_DIR, "apple-icon.png"));
    expect(png.subarray(0, 8).toString("hex")).toBe(PNG_SIGNATURE);
    // IHDR: 너비(16), 높이(20), 비트 깊이(24), 색 형식(25). 색 형식 2 는 알파 없는 RGB.
    expect(png.readUInt32BE(16)).toBe(180);
    expect(png.readUInt32BE(20)).toBe(180);
    expect(png.readUInt8(25)).toBe(2);
  });

  it("icon.svg 가 정사각형 viewBox 를 가진다", () => {
    const svg = readFileSync(path.join(APP_DIR, "icon.svg"), "utf8");
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 512 512"/);
  });
});
