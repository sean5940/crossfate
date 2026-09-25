import { describe, expect, it } from "vitest";

import { emblemFor } from "../emblem";
import { typeNames } from "../typeNames";

// 그림 파일 이름은 언어와 상관없다. 표에는 한국어 이름을 싣는다.
const TYPE_NAMES = typeNames("ko");

/**
 * 그림 제작 안내 문서의 표를 코드에서 뽑는다.
 *
 * 문서에 색을 손으로 적으면 코드와 어긋난다. 이 테스트가 실제 값을 찍어
 * 주므로 문서를 갱신할 때 그대로 옮기면 된다.
 */
describe("그림 제작 표", () => {
  // 만들어 온 그림은 png 지만 넣을 때 웹피로 줄인다. 화면에서 170 픽셀로
  // 쓰는데 원본은 한 변 1024 라 그대로 두면 쓰지도 않을 화소를 내려받는다.
  // 줄이는 일은 scripts/import-type-art.mjs 가 한다.
  it("유형마다 그림 파일 이름이 있다", () => {
    for (const [key, t] of Object.entries(TYPE_NAMES)) {
      expect(t.art, key).toMatch(/^[a-z-]+\.webp$/);
    }
  });

  it("그림 파일 이름이 겹치지 않는다", () => {
    const arts = Object.values(TYPE_NAMES).map((t) => t.art);
    expect(new Set(arts).size).toBe(arts.length);
  });

  it("표를 찍어 둔다", () => {
    const rows = Object.entries(TYPE_NAMES).map(([key, t]) => {
      const { hue } = emblemFor(key);
      return `| \`${t.art}\` | ${t.name} | hsl(${hue} 70% 62%) |`;
    });
    // 문서를 갱신할 때 여기 출력을 옮긴다.
    console.log(rows.join("\n"));
    expect(rows).toHaveLength(32);
  });
});
