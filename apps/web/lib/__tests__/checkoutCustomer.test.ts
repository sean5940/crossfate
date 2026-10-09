import { describe, expect, it } from "vitest";

import {
  isCheckoutEmail,
  isCheckoutName,
  isCheckoutPhone,
  normalizeCheckoutPhone,
} from "../checkoutCustomer";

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

describe("결제창에 넘길 이름", () => {
  it("앞뒤 공백을 떼고 1자부터 30자까지 받는다", () => {
    expect(isCheckoutName("김")).toBe(true);
    expect(isCheckoutName("  테스트 ")).toBe(true);
    expect(isCheckoutName("가".repeat(30))).toBe(true);
  });

  it("비었거나 공백뿐이거나 31자면 받지 않는다", () => {
    expect(isCheckoutName("")).toBe(false);
    expect(isCheckoutName("   ")).toBe(false);
    expect(isCheckoutName("가".repeat(31))).toBe(false);
  });
});

describe("결제창에 넘길 휴대폰 번호", () => {
  it("하이픈과 공백을 지우고 숫자만 남긴다", () => {
    expect(normalizeCheckoutPhone(" 010-1234 5678 ")).toBe("01012345678");
  });

  it("자동 완성이 붙인 국가 번호 +82 는 앞자리 0 으로 되돌려 받는다", () => {
    expect(normalizeCheckoutPhone("+82 10-1234-5678")).toBe("01012345678");
    expect(isCheckoutPhone("+82 10-1234-5678")).toBe(true);
  });

  it("010 으로 시작하는 11자리와 011 로 시작하는 10자리를 받는다", () => {
    expect(isCheckoutPhone("01012345678")).toBe(true);
    expect(isCheckoutPhone("0111234567")).toBe(true);
  });

  it("하이픈이나 공백이 섞여 있어도 숫자가 맞으면 받는다", () => {
    expect(isCheckoutPhone("010-1234-5678")).toBe(true);
    expect(isCheckoutPhone(" 010 1234 5678 ")).toBe(true);
  });

  it("9자리나 12자리면 받지 않는다", () => {
    expect(isCheckoutPhone("010123456")).toBe(false);
    expect(isCheckoutPhone("010123456789")).toBe(false);
  });

  it("휴대폰 앞자리가 아니거나 숫자가 아닌 글자가 있으면 받지 않는다", () => {
    expect(isCheckoutPhone("0212345678")).toBe(false);
    expect(isCheckoutPhone("01512345678")).toBe(false);
    expect(isCheckoutPhone("010-abcd-5678")).toBe(false);
    expect(isCheckoutPhone("")).toBe(false);
  });
});
