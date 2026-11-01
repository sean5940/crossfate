import { describe, expect, it } from "vitest";

import { fromPortOneAmount, toPortOneAmount } from "@/server/payment/channel";

describe("포트원 금액 단위", () => {
  it("USD 199 센트를 보내면 포트원 금액은 199 다", () => {
    expect(toPortOneAmount("USD", 199)).toBe(199);
  });

  it("KRW 1000 원을 보내면 포트원 금액은 1000 이다", () => {
    expect(toPortOneAmount("KRW", 1000)).toBe(1000);
  });

  it("포트원 금액을 받아 최소 단위로 되돌리면 보낸 금액과 같다", () => {
    expect(fromPortOneAmount("USD", toPortOneAmount("USD", 199))).toBe(199);
    expect(fromPortOneAmount("KRW", toPortOneAmount("KRW", 1000))).toBe(1000);
  });

  it.each([-1, 1.5, Number.NaN])("보내는 금액이 %s 이면 RangeError 를 던진다", (minor) => {
    expect(() => toPortOneAmount("USD", minor)).toThrow(RangeError);
  });

  it.each([-1, 1.99, Number.NaN])("받은 금액이 %s 이면 RangeError 를 던진다", (total) => {
    expect(() => fromPortOneAmount("USD", total)).toThrow(RangeError);
  });
});
