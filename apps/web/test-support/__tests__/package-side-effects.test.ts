import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * 네 패키지는 불러오기만 해서는 아무 일도 하지 않는다. 이 표시가 있어야 번들러가 쓰지 않는 부분을 뺀다.
 * 표시가 없던 때는 상수 하나를 가져온 화면마다 아홉 언어의 풀이 글(압축 325KB)이 브라우저로 내려갔다.
 */
describe("패키지의 부수 효과 없음 표시", () => {
  it.each(["engines", "axes", "match", "narrate"])("@crossfate/%s 는 sideEffects 가 false 다", (name) => {
    const path = fileURLToPath(new URL(`../../../../packages/${name}/package.json`, import.meta.url));
    expect((JSON.parse(readFileSync(path, "utf8")) as { sideEffects?: unknown }).sideEffects).toBe(false);
  });
});
