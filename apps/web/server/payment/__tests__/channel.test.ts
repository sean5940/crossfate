import { describe, expect, it } from "vitest";

import { formatMajorAmount } from "@/server/payment/channel";

describe("formatMajorAmount", () => {
  it.each([
    { minor: 199, expected: "1.99" },
    { minor: 5, expected: "0.05" },
    { minor: 0, expected: "0.00" },
    { minor: 100, expected: "1.00" },
  ])("USD $minor 센트는 $expected 로 표시한다", ({ minor, expected }) => {
    expect(formatMajorAmount("USD", minor)).toBe(expected);
  });

  it("KRW 1000 은 소수점 없이 1000 으로 표시한다", () => {
    expect(formatMajorAmount("KRW", 1000)).toBe("1000");
  });

  it.each([-1, 1.5, Number.NaN])("최소 단위 금액이 %s 이면 RangeError 를 던진다", (minor) => {
    expect(() => formatMajorAmount("USD", minor)).toThrow(RangeError);
  });
});
