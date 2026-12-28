import { describe, expect, it } from "vitest";

import { formatBirthDate, formatBirthTime, toWesternBirthDate } from "../inputFormat";
import { parseDate, parseTime } from "../parse";
import { plainDigits } from "../plain-digits";

const wide = (text: string) => text.replace(/[-./0-9:]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0xfee0));
const thai = (text: string) => text.replace(/\d/g, (digit) => String.fromCharCode(0x0e50 + Number(digit)));

describe("보통 숫자로 바꾸기", () => {
  it("전각 숫자와 구분자, 태국 숫자를 바꾼다", () => {
    expect(plainDigits(wide("0123456789-./:"))).toBe("0123456789-./:");
    expect(plainDigits(thai("0123456789"))).toBe("0123456789");
  });

  it("다른 글자는 그대로 둔다", () => {
    for (const text of ["19940315", "오후 9:30", "1994\u5e743\u670815\u65e5", "\uff21\uff01\uff1b\u0e1a\u0e4f\u0e5a", ""]) expect(plainDigits(text)).toBe(text);
  });
});

describe("전각 숫자와 태국 숫자로 적은 생년월일과 시각", () => {
  it("서버가 보통 숫자로 적은 값과 똑같이 읽는다", () => {
    for (const text of ["19940315", "1994/3/15", "1994.03.15", "1994-3-15"]) {
      expect(parseDate(wide(text)), text).toBe("1994-03-15");
      expect(parseDate(thai(text)), text).toBe("1994-03-15");
    }
    expect(parseDate(wide("19940230"))).toBeNull();
    for (const text of ["0930", "09:30"]) expect([parseTime(wide(text)), parseTime(thai(text))], text).toEqual(["09:30", "09:30"]);
    expect(parseTime(`\u5348\u5f8c${wide("9:30")}`)).toBe("21:30");
    expect(parseTime(wide("2561"))).toBeNull();
  });

  it("칸을 벗어나면 보통 숫자로 보인다", () => {
    expect(formatBirthDate(wide("19940315"))).toBe("1994.03.15");
    expect(formatBirthTime(wide("0930"))).toBe("09:30");
    expect(formatBirthTime(wide("9:30"))).toBe(wide("9:30"));
  });

  it("태국 숫자로 적은 불기와 전각으로 적은 민국 해도 서기로 바꾼다", () => {
    const now = new Date("2026-12-28T00:00:00.000Z");
    expect(toWesternBirthDate(thai("15/3/2537"), "th", now)).toBe("1994.03.15");
    expect(toWesternBirthDate(wide("0830315"), "zh-hant", now)).toBe("1994.03.15");
    expect(toWesternBirthDate(wide("15/3/1994"), "ja", now)).toBe(wide("15/3/1994"));
  });
});
