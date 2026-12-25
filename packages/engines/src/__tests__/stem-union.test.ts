import { describe, expect, it } from "vitest";

import { isStemUnion, STEMS } from "..";

describe("위 글자의 합", () => {
  it("『삼명통회』 가 합이라고 적은 다섯 짝만 참이다", () => {
    const pairs = STEMS.flatMap((a, index) => STEMS.slice(index).filter((b) => isStemUnion(a, b)).map((b) => `${a}${b}`));
    expect(pairs).toEqual(["갑기", "을경", "병신", "정임", "무계"]);
  });

  it("두 글자의 차례를 바꿔도 같다", () => {
    for (const a of STEMS) for (const b of STEMS) expect(isStemUnion(a, b)).toBe(isStemUnion(b, a));
  });
});
