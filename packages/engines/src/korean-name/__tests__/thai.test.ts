// 한글 이름을 태국 글자로 적는 셈을 태국 매체가 쓰는 꼴과 견준다.
import { describe, expect, it } from "vitest";

import { KOREAN_NAMES } from "../names";
import { thaiName } from "../thai";

describe("태국 글자 이름", () => {
  it.each([
    ["지민", "จีมิน"],
    ["지호", "จีโฮ"],
    ["하린", "ฮาริน"],
    ["서아", "ซออา"],
    ["도윤", "โดยุน"],
    ["서현", "ซอฮยอน"],
    ["정원", "จองวอน"],
    ["민규", "มินกยู"],
    ["지환", "จีฮวัน"],
    ["혜진", "ฮเยจิน"],
    ["시우", "ชีอู"],
    ["은우", "อึนอู"],
    ["소희", "โซฮี"],
    ["채원", "แชวอน"],
    ["지온", "จีอน"],
    ["유찬", "ยูชัน"],
  ])("%s 는 %s 다", (hangul, thai) => {
    expect(thaiName(hangul)).toBe(thai);
  });

  it("이름 143개를 모두 적고 소리가 다른 이름은 글자도 다르다", () => {
    const hangul = [...new Set(KOREAN_NAMES.map((name) => name.hangul))];
    for (const one of hangul) expect(thaiName(one), one).toMatch(/^[\u0e01-\u0e4e]+$/);
    expect(new Set(hangul.map(thaiName)).size).toBe(hangul.length);
  });

  it("이름에 없는 소리는 틀리게 적지 않고 멈춘다", () => {
    for (const hangul of ["까", "값", "a"]) expect(() => thaiName(hangul), hangul).toThrow();
  });
});
