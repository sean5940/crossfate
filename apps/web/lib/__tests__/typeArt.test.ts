import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { TYPE_NAMES } from "@crossfate/narrate";

/**
 * 유형 그림은 화면용 웹피와 공유 이미지용 jpeg 가 짝으로 있어야 한다.
 *
 * 공유 이미지를 그리는 Satori 가 웹피를 읽지 못해서 둘로 나눴다. 웹피만
 * 넣고 jpeg 를 빠뜨리면 화면에는 그림이 나오는데 공유 이미지만 문양으로
 * 물러서서 알아채기 어렵다. 둘 다 scripts/import-type-art.mjs 가 만든다.
 *
 * 그림이 아예 없는 유형은 문양으로 물러서도록 되어 있으므로 여기서 막지
 * 않는다. 한쪽만 있는 경우만 잡는다.
 */
const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

describe("유형 그림 파일", () => {
  it("화면용 웹피와 공유 이미지용 jpeg 가 짝을 이룬다", () => {
    const unpaired = Object.values(TYPE_NAMES)
      .map((t) => t.art)
      .filter((art) => {
        const screen = existsSync(path.join(WEB_DIR, "public", "types", art));
        const share = existsSync(
          path.join(WEB_DIR, "assets", "type-art", art.replace(/\.webp$/, ".jpg")),
        );
        return screen !== share;
      });

    expect(unpaired).toEqual([]);
  });
});
