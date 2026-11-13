import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { TYPE_ART_FILES } from "@crossfate/narrate";

import { ART_VERSION } from "../artVersion";
import { emblemPathForArt } from "../design/type-emblems";

/**
 * 유형 그림은 32 유형마다 SVG 한 장이다(ADR-0029 2.10).
 *
 * 화면과 공유 이미지가 같은 SVG 를 쓰므로 한 장이라도 빠지면 그 유형만 문양으로
 * 물러서서 알아채기 어렵다. 그림은 scripts/import-type-art.mjs 로만 넣는다.
 */
const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TYPES_DIR = path.join(WEB_DIR, "public", "types");

describe("유형 그림 파일", () => {
  it("32 유형의 SVG 가 모두 있다", () => {
    const missing = TYPE_ART_FILES.filter(
      (art) => !existsSync(path.join(WEB_DIR, "public", emblemPathForArt(art))),
    );

    expect(TYPE_ART_FILES).toHaveLength(32);
    expect(missing).toEqual([]);
  });

  it("옛 웹피·jpeg 그림이 남지 않는다", () => {
    expect(readdirSync(TYPES_DIR).filter((f) => /\.(webp|jpg|png)$/.test(f))).toEqual([]);
  });

  // 그림은 1년 동안 캐시된다(public/_headers). 그림을 바꾸고 해시를 그대로
  // 두면 이미 들어온 사람은 옛 그림을 계속 본다. 계산 방식은
  // scripts/import-type-art.mjs 와 같아야 한다.
  it("그림 해시가 지금 파일과 맞는다", () => {
    const hash = createHash("sha256");
    for (const f of readdirSync(TYPES_DIR).filter((f) => /\.svg$/.test(f)).sort()) {
      hash.update(f);
      hash.update(readFileSync(path.join(TYPES_DIR, f)));
    }
    expect(ART_VERSION).toBe(hash.digest("hex").slice(0, 10));
  });
});
