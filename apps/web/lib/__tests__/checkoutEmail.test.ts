import { describe, expect, it } from "vitest";

import { isCheckoutEmail } from "../checkoutEmail";

describe("결제창에 넘길 이메일", () => {
  it("앞뒤 공백이 있어도 주소 모양이면 받는다", () => {
    expect(isCheckoutEmail("test@example.com")).toBe(true);
    expect(isCheckoutEmail("  test@example.com ")).toBe(true);
  });

  it("비었거나 골뱅이나 점이 빠졌으면 받지 않는다", () => {
    expect(isCheckoutEmail("")).toBe(false);
    expect(isCheckoutEmail("   ")).toBe(false);
    expect(isCheckoutEmail("test.example.com")).toBe(false);
    expect(isCheckoutEmail("test@example")).toBe(false);
  });
});
