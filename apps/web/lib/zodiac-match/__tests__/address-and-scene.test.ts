import { describe, expect, it } from "vitest";

import { ZODIAC_PAIRS } from "@crossfate/engines/zodiac-match";

import { contrastRatio, KR_TOKENS } from "@/lib/design/kr-tokens";

import { pairQuery, readPair } from "../address";
import { threadPaths } from "../scene";

describe("짝 주소", () => {
  it("번호 둘이 모두 1부터 12까지일 때만 짝으로 읽는다", () => {
    expect(readPair({ a: "6", b: "9" })).toEqual({ a: 5, b: 8 });
    expect(readPair({ a: "1", b: "12" })).toEqual({ a: 0, b: 11 });
    for (const a of ["0", "13", "06", "6.0", "-1", " 6", "rat", "", undefined, ["6", "9"]]) expect(readPair({ a, b: "9" }), String(a)).toBeNull();
    expect(readPair({ a: "6" })).toBeNull();
    expect(readPair({})).toBeNull();
  });

  it("보낸 주소를 다시 읽으면 같은 짝이다", () => {
    for (const [a, b] of ZODIAC_PAIRS) expect(readPair(Object.fromEntries(new URLSearchParams(pairQuery({ a, b }))))).toEqual({ a, b });
  });
});

describe("실 그림", () => {
  it("실마다 바탕과 3:1 이상 벌어지는 옻칠 선이 밑에 깔린다", () => {
    const { light } = KR_TOKENS;
    // 밝은 판의 벽과 바닥, 어두운 판의 벽과 바닥이다.
    for (const ground of ["kr-yeonchija", "kr-chija", "kr-mosi-muted", "kr-chija-mid"] as const) {
      expect(contrastRatio(light["kr-ottchil"], light[ground]), ground).toBeGreaterThanOrEqual(3);
    }
    for (const [a, b] of ZODIAC_PAIRS) {
      const paths = threadPaths(a, b);
      paths.forEach(({ d, stroke, width = 0 }, index) => {
        if (stroke === undefined || stroke === "kr-ottchil" || stroke === "kr-ink-muted") return;
        const under = paths[index - 1];
        expect([under?.d, under?.stroke], `${a}-${b} ${stroke}`).toEqual([d, "kr-ottchil"]);
        expect(under?.width ?? 0).toBeGreaterThanOrEqual(width + 2);
      });
    }
  });
});
