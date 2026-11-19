// @vitest-environment node
/**
 * 수묵화 일곱 장의 파일 규격과 만드는 스크립트의 붓 점이 같은 입력에서 같은 결과를 내는지 본다 (ADR-0044 2.3).
 * 파일 규격은 WebP 머리 바이트를 직접 읽는다. 투명 바탕은 확장 머리(VP8X)의 알파 비트로 판정한다.
 */

import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OMIKUJI_GRADES } from "../grades";
import { speckleLayer, withSpeckles } from "../../../scripts/omikuji-ink/render.mts";

const INK_DIR = fileURLToPath(new URL("../../../public/omikuji/ink/", import.meta.url));
const MAX_BYTES = 200 * 1024;

/** WebP 의 가로·세로·알파 여부다. 지원하는 머리는 VP8X·VP8L·VP8 세 가지다. */
function webpInfo(bytes: Buffer): { width: number; height: number; alpha: boolean } | null {
  if (bytes.length < 30 || bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") return null;
  const kind = bytes.toString("ascii", 12, 16);
  if (kind === "VP8X") {
    return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3), alpha: ((bytes[20] ?? 0) & 0x10) !== 0 };
  }
  if (kind === "VP8L") {
    const bits = bytes.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, alpha: ((bits >> 28) & 1) === 1 };
  }
  if (kind === "VP8 ") return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff, alpha: false };
  return null;
}

describe("omikuji ink assets exist", () => {
  it.each(OMIKUJI_GRADES)("%s 수묵화는 머리가 맞고 가로세로 2:1 이며 가로 1200 이상 200KB 이하 투명 바탕이다", (grade) => {
    const file = `${INK_DIR}${grade}.webp`;
    expect(statSync(file).isFile()).toBe(true);
    const bytes = readFileSync(file);
    const info = webpInfo(bytes);

    expect(info).not.toBeNull();
    expect(info?.width).toBeGreaterThanOrEqual(1200);
    expect(info?.width).toBe((info?.height ?? 0) * 2);
    expect(info?.alpha).toBe(true);
    expect(bytes.length).toBeLessThanOrEqual(MAX_BYTES);
  });
});

describe("수묵화 붓 점", () => {
  it("같은 씨앗이면 같은 점을 찍고 씨앗이 다르면 다른 점을 찍는다", () => {
    expect(speckleLayer(1)).toBe(speckleLayer(1));
    expect(speckleLayer(1)).not.toBe(speckleLayer(2));
  });

  it("원본 svg 의 닫는 태그 앞에 점을 끼운다", () => {
    const out = withSpeckles('<svg xmlns="http://www.w3.org/2000/svg"><g/></svg>\n', 7);

    expect(out.endsWith("</svg>\n")).toBe(true);
    expect(out.indexOf("<circle")).toBeGreaterThan(out.indexOf("<g/>"));
  });

  it("닫는 svg 태그가 없으면 던진다", () => {
    expect(() => withSpeckles("<svg>", 1)).toThrow();
  });
});
