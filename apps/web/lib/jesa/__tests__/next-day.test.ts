import { describe, expect, it } from "vitest";

import { nextFeast } from "../next-day";

describe("다음 설날과 추석", () => {
  it.each([
    ["seol", "2026-12-25", "2027-02-07"],
    ["seol", "2027-02-07", "2027-02-07"],
    ["seol", "2027-02-08", "2028-01-27"],
    ["chuseok", "2026-12-25", "2027-09-15"],
    ["chuseok", "2027-09-16", "2028-10-03"],
  ] as const)("%s 를 %s 에 보면 %s 이다", (feast, today, expected) => {
    expect(nextFeast(feast, today)).toBe(expected);
  });
});
