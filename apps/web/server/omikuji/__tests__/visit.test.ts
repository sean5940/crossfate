// @vitest-environment node
import { describe, expect, it } from "vitest";

import { drawVisit, kstDayDiff, type DrawKey } from "../visit";

/** 2026-12-01 에서 k 일 뒤의 날짜 키다. 12월 안에서만 쓴다. */
const key = (k: number, drawIndex: 1 | 2 | 3): DrawKey => ({
  kstDay: `2026-12-${String(1 + k).padStart(2, "0")}`,
  drawIndex,
});

describe("drawVisit", () => {
  it("앞선 행이 없으면 first 이고 같은 날 둘째 회차는 repeat 이다", () => {
    expect([drawVisit([], key(0, 1)), drawVisit([key(0, 1)], key(0, 2))]).toEqual(["first", "repeat"]);
  });

  it("첫 뽑기 날 다음 날부터 7일째까지의 첫 회차는 return 이고 8일째는 repeat 이다", () => {
    const first = [key(0, 1)];

    expect([drawVisit(first, key(1, 1)), drawVisit(first, key(7, 1)), drawVisit(first, key(8, 1))]).toEqual([
      "return",
      "return",
      "repeat",
    ]);
  });

  it("첫 뽑기 날과 이번 날 사이에 다른 날의 행이 있으면 repeat 이고 첫 날 행이 여럿이어도 return 이다", () => {
    expect([
      drawVisit([key(0, 1), key(2, 1)], key(5, 1)),
      drawVisit([key(0, 1), key(0, 2)], key(3, 1)),
    ]).toEqual(["repeat", "return"]);
  });

  it("다시 온 날의 둘째 회차는 return 이 아니라 repeat 이다", () => {
    expect(drawVisit([key(0, 1), key(3, 1)], key(3, 2))).toBe("repeat");
  });

  it("이번 행보다 뒤의 행은 판정에 쓰지 않고 이번 행이 history 에 들어 있어도 같은 값이다", () => {
    const history = [key(0, 1), key(3, 1), key(4, 1)];

    expect(drawVisit(history, key(3, 1))).toBe("return");
    expect(drawVisit([key(2, 1), key(0, 1)], key(0, 1))).toBe("first");
  });
});

describe("kstDayDiff", () => {
  it("해를 넘기고 윤년의 2월 29일을 지나도 날짜 수를 정확히 센다", () => {
    expect([
      kstDayDiff("2026-12-01", "2026-12-08"),
      kstDayDiff("2026-12-31", "2027-01-01"),
      kstDayDiff("2028-02-28", "2028-03-01"),
      kstDayDiff("2027-02-28", "2027-03-01"),
    ]).toEqual([7, 1, 2, 1]);
  });
});
