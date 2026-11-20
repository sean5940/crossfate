import { describe, expect, it } from "vitest";

import { buildShareImageSpec } from "../share-image";

const VIEW = {
  gradeName: "중운",
  inkSrc: "/omikuji/ink/jungun.webp",
  verse: {
    chojang: "첫째 줄",
    jungjang: "둘째 줄",
    jongjang: "셋째 줄",
    reading: "첫 문장이에요. 둘째 문장이에요.",
    todo: "물 한 잔 마시기",
  },
} as unknown as Parameters<typeof buildShareImageSpec>[0];

describe("buildShareImageSpec", () => {
  it("칸 집합이 정해진 여섯 개뿐이다", () => {
    expect(Object.keys(buildShareImageSpec(VIEW)).sort()).toEqual(["artSrc", "footer", "gradeName", "readingSummary", "sijo", "todoLine"]);
  });

  it("풀이는 첫 문장만 담고 해 볼 일과 표기를 붙인다", () => {
    const spec = buildShareImageSpec(VIEW);
    expect(spec.readingSummary).toBe("첫 문장이에요.");
    expect(spec.todoLine).toBe("오늘 해 볼 일: 물 한 잔 마시기");
    expect(spec.sijo).toEqual(["첫째 줄", "둘째 줄", "셋째 줄"]);
    expect(spec.footer).toBe("교차운세 crossfate.app");
    expect(spec.artSrc).toBe("/omikuji/ink/jungun.webp");
  });
});
