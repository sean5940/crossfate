// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { TYPE_KEYS } from "@crossfate/axes";
import { typeNames } from "@crossfate/narrate";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { TYPE_FACE_DIR, TYPE_FACE_SIZE, typeFaceSrc } from "../type-face";

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));

describe("작은 유형 그림", { timeout: 60_000 }, () => {
  it("유형 서른둘마다 자기 이름의 파일이 하나씩 있고 남는 파일이 없다", () => {
    const names = typeNames("ko");
    const sources = TYPE_KEYS.map((key) => typeFaceSrc(names[key]!.art));
    expect(new Set(sources).size).toBe(32);
    expect(readdirSync(path.join(PUBLIC_DIR, TYPE_FACE_DIR)).map(typeFaceSrc).sort()).toEqual([...sources].sort());
  });

  it("한 장은 20KB, 모두 합쳐 500KB 를 넘지 않는 정사각형 웹피다", async () => {
    const files = readdirSync(path.join(PUBLIC_DIR, TYPE_FACE_DIR)).map((name) => ({ name, bytes: readFileSync(path.join(PUBLIC_DIR, typeFaceSrc(name))) }));
    for (const { name, bytes } of files) {
      const { format, width, height } = await sharp(bytes).metadata();
      expect({ format, width, height }, name).toEqual({ format: "webp", width: TYPE_FACE_SIZE, height: TYPE_FACE_SIZE });
      expect(bytes.length, name).toBeLessThanOrEqual(20 * 1024);
    }
    expect(files.reduce((sum, { bytes }) => sum + bytes.length, 0)).toBeLessThanOrEqual(500 * 1024);
  });

  it("주소의 판 번호가 바뀔 때만 새로 받게 1년 동안 캐시한다", () => {
    const headers = readFileSync(path.join(PUBLIC_DIR, "_headers"), "utf8");
    expect(headers).toMatch(/^\/type-faces\/\*\n {2}Cache-Control: public,max-age=31536000,immutable$/m);
  });
});
