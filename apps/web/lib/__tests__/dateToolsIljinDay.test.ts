// @vitest-environment node
import { describe, expect, it } from "vitest";

import { ILJIN_DAY_RANGE, isPickableDay, shiftDay } from "../date-tools/iljin-day";

describe("일진에서 고를 수 있는 날", () => {
  it("범위의 양 끝은 고를 수 있고 하루 밖은 고를 수 없다", () => {
    const { min, max } = ILJIN_DAY_RANGE;
    expect([min, max].map(isPickableDay)).toEqual([true, true]);
    expect([shiftDay(min, -1), shiftDay(max, 1)].map(isPickableDay)).toEqual([false, false]);
  });

  it.each(["", "2027-02-30", "0002-01-01", "2027-1-1", "2027-13-01"])("없는 날이거나 치는 도중의 값 %j 는 고를 수 없다", (value) => {
    expect(isPickableDay(value)).toBe(false);
  });

  it.each([
    ["2026-12-31", 1, "2027-01-01"],
    ["2027-03-01", -1, "2027-02-28"],
    ["2024-02-28", 1, "2024-02-29"],
  ] as const)("%s 에서 %i 걸음은 %s 이다", (from, step, to) => {
    expect(shiftDay(from, step)).toBe(to);
  });
});
