import { describe, expect, it } from "vitest";

import {
  defaultPayerName,
  isCheckoutEmail,
  isCheckoutName,
  formatCheckoutPhone,
  isCheckoutPhone,
  isInternationalPhone,
  normalizeCheckoutPhone,
  normalizeInternationalPhone,
} from "../checkoutCustomer";

describe("해외 판매 휴대폰 번호", () => {
  it.each(["+1 415 555 0123", "+1 (415) 555-0123", "+44 7700 900123", "+81 90-1234-5678", "010-1234-5678", "+82 10 1234 5678", "14155550123"])(
    "%s 는 국가 번호를 붙인 번호로 받는다",
    (value) => {
      expect(isInternationalPhone(value)).toBe(true);
    },
  );

  it.each(["", "   ", "1234567", "+1 415 abc 0123", "++14155550123", "1".repeat(16), "+1-415-555-0123 ext 9"])(
    "%j 는 받지 않는다",
    (value) => {
      expect(isInternationalPhone(value)).toBe(false);
    },
  );

  it("결제창에는 숫자만 넘기고 국내 휴대폰 번호는 국내 칸과 같은 값으로 넘긴다", () => {
    expect(normalizeInternationalPhone("+1 (415) 555-0123")).toBe("14155550123");
    expect(normalizeInternationalPhone(" +44 7700 900123 ")).toBe("447700900123");
    expect(normalizeInternationalPhone("010-1234-5678")).toBe("01012345678");
    expect(normalizeInternationalPhone("+82 10-1234-5678")).toBe("01012345678");
  });
});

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

describe("결제자 이름 칸의 처음 값", () => {
  it("결과를 만든 브라우저에서는 닉네임을 앞뒤 공백 없이 채운다", () => {
    expect(defaultPayerName(" 지민 ", true)).toBe("지민");
  });

  it("링크를 받은 사람에게는 닉네임이 있어도 빈 칸이다", () => {
    expect(defaultPayerName("지민", false)).toBe("");
  });

  it("닉네임이 없거나 공백뿐이거나 31자면 빈 칸이다", () => {
    expect(defaultPayerName(null, true)).toBe("");
    expect(defaultPayerName(undefined, true)).toBe("");
    expect(defaultPayerName("  ", true)).toBe("");
    expect(defaultPayerName("가".repeat(31), true)).toBe("");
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

describe("휴대폰 번호 칸을 벗어날 때 보여 주는 모양", () => {
  it("11자리는 3-4-4로, 10자리는 3-3-4로 하이픈을 넣는다", () => {
    expect(formatCheckoutPhone("01027795940")).toBe("010-2779-5940");
    expect(formatCheckoutPhone("0112345678")).toBe("011-234-5678");
  });

  it("공백이나 하이픈을 섞어 적은 값도 같은 모양으로 바꾼다", () => {
    expect(formatCheckoutPhone(" 010 2779 5940 ")).toBe("010-2779-5940");
    expect(formatCheckoutPhone("010-27795940")).toBe("010-2779-5940");
  });

  it("+82 로 채워진 값은 앞자리 0 으로 되돌려 바꾼다", () => {
    expect(formatCheckoutPhone("+82 10-2779-5940")).toBe("010-2779-5940");
    expect(formatCheckoutPhone("+820112345678")).toBe("011-234-5678");
  });

  it("자릿수가 맞지 않거나 휴대폰 번호가 아니면 바꾸지 않는다", () => {
    expect(formatCheckoutPhone("010277959")).toBe("010277959");
    expect(formatCheckoutPhone("010277959401")).toBe("010277959401");
    expect(formatCheckoutPhone("02-1234-5678")).toBe("02-1234-5678");
    expect(formatCheckoutPhone("010-abcd-5678")).toBe("010-abcd-5678");
    expect(formatCheckoutPhone("")).toBe("");
  });

  it("바꾼 값에서 숫자만 남기면 결제창에 넘기던 값과 같다", () => {
    for (const input of ["01027795940", "0112345678", "+82 10-2779-5940", " 010 2779 5940 "]) {
      expect(normalizeCheckoutPhone(formatCheckoutPhone(input))).toBe(normalizeCheckoutPhone(input));
      expect(isCheckoutPhone(formatCheckoutPhone(input))).toBe(true);
    }
  });
});
