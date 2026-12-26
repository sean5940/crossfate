import { describe, expect, it } from "vitest";

import { formatBirthDate, formatBirthTime, withFullYear } from "../inputFormat";
import { parseDate, parseTime } from "../parse";

describe("생년월일 칸을 벗어날 때 보여 주는 모양", () => {
  it("숫자 여덟 자리를 점으로 나눠 연월일 모양으로 바꾼다", () => {
    expect(formatBirthDate("19940315")).toBe("1994.03.15");
    expect(formatBirthDate("  20001231 ")).toBe("2000.12.31");
  });

  it("하이픈·슬래시·점·공백·한글 단위로 나눈 값도 같은 모양으로 바꾼다", () => {
    expect(formatBirthDate("1994-03-15")).toBe("1994.03.15");
    expect(formatBirthDate("1994/3/15")).toBe("1994.03.15");
    expect(formatBirthDate("1994. 03. 15.")).toBe("1994.03.15");
    expect(formatBirthDate("1994 3 5")).toBe("1994.03.05");
    expect(formatBirthDate("1994년 3월 15일")).toBe("1994.03.15");
  });

  it("이미 연월일 모양이면 그대로 둔다", () => {
    expect(formatBirthDate("1994.03.15")).toBe("1994.03.15");
  });

  it("자릿수가 모자라거나 넘치면 바꾸지 않는다", () => {
    expect(formatBirthDate("1994031")).toBe("1994031");
    expect(formatBirthDate("199403155")).toBe("199403155");
    expect(formatBirthDate("1994.3")).toBe("1994.3");
    expect(formatBirthDate("94.3.15")).toBe("94.3.15");
    expect(formatBirthDate("1994.3.1555")).toBe("1994.3.1555");
  });

  it("비었거나 숫자·구분자 말고 다른 글자가 섞였으면 바꾸지 않는다", () => {
    expect(formatBirthDate("")).toBe("");
    expect(formatBirthDate("   ")).toBe("   ");
    expect(formatBirthDate("1994a0315")).toBe("1994a0315");
  });

  it("없는 날짜여도 모양만 맞으면 바꾸고 판정은 제출 때 서버가 한다", () => {
    expect(formatBirthDate("19940230")).toBe("1994.02.30");
    expect(parseDate(formatBirthDate("19940230"))).toBeNull();
  });

  // 서버가 표시용 모양을 숫자로 적은 값과 똑같이 읽어야 한다. 받는 값도 거절하는 값도 같아야 한다.
  it("바꾼 값을 서버가 읽은 결과가 바꾸기 전과 같다", () => {
    const inputs = [
      "19940315",
      "1994-03-15",
      "1994/3/15",
      "1994. 3. 15.",
      "1994년 3월 15일",
      "20200229",
      "20230229",
      "19941301",
      "18991231",
      "19940100",
      "1994.3.155",
      "199403155",
      "94.3.15",
    ];
    for (const input of inputs) {
      expect(parseDate(formatBirthDate(input))).toBe(parseDate(input));
    }
  });
});

describe("해를 두 자리로 적은 생년월일", () => {
  const NOW = new Date("2026-12-26T12:00:00+09:00");
  const shown = (raw: string, locale = "ko") => formatBirthDate(withFullYear(raw, locale, NOW));

  it("여섯 자리와 구분자를 넣은 두 자리 해를 네 자리 해로 바꾼다", () => {
    expect(shown("940315")).toBe("1994.03.15");
    expect(shown(" 94. 3. 15. ")).toBe("1994.03.15");
    expect(shown("94년 3월 15일")).toBe("1994.03.15");
    expect(shown("001231")).toBe("2000.12.31");
    expect(shown("120105")).toBe("2012.01.05");
    expect(shown("270101")).toBe("1927.01.01");
  });

  it("여덟 자리를 치다 만 값과 없는 달과 날은 그대로 둔다", () => {
    for (const raw of ["200312", "199403", "130101", "260101", "941315", "940332", "94031", "", "19940315"]) {
      expect(withFullYear(raw, "ko", NOW), raw).toBe(raw);
    }
  });

  it("연호와 민국 해를 쓰는 언어에서는 바꾸지 않는다", () => {
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"]) expect(shown("940315", locale), locale).toBe("940315");
  });

  it("해가 바뀌면 풀 수 있는 해도 하나 늘어난다", () => {
    const next = new Date("2027-01-01T12:00:00+09:00");
    expect(withFullYear("130101", "ko", next)).toBe("2013.01.01");
    expect(withFullYear("270101", "ko", next)).toBe("270101");
  });
});

describe("출생 시각 칸을 벗어날 때 보여 주는 모양", () => {
  it("숫자 네 자리를 시와 분으로 나눠 콜론 모양으로 바꾼다", () => {
    expect(formatBirthTime("0720")).toBe("07:20");
    expect(formatBirthTime(" 2359 ")).toBe("23:59");
  });

  it("콜론·점·공백으로 나눈 값도 같은 모양으로 바꾼다", () => {
    expect(formatBirthTime("07:20")).toBe("07:20");
    expect(formatBirthTime("07.20")).toBe("07:20");
    expect(formatBirthTime("07 20")).toBe("07:20");
  });

  it("세 자리나 다섯 자리는 서버가 받지 않으므로 바꾸지 않는다", () => {
    expect(formatBirthTime("720")).toBe("720");
    expect(formatBirthTime("7:20")).toBe("7:20");
    expect(formatBirthTime("07300")).toBe("07300");
  });

  it("비었거나 숫자·구분자 말고 다른 글자가 섞였으면 바꾸지 않는다", () => {
    expect(formatBirthTime("")).toBe("");
    expect(formatBirthTime("07시20분")).toBe("07시20분");
  });

  it("범위를 벗어난 시각도 모양만 맞으면 바꾸고 판정은 제출 때 서버가 한다", () => {
    expect(formatBirthTime("2561")).toBe("25:61");
    expect(parseTime(formatBirthTime("2561"))).toBeNull();
  });

  it("바꾼 값을 서버가 읽은 결과가 바꾸기 전과 같다", () => {
    for (const input of ["0720", "07:20", "07 20", "2400", "1260", "720", "07300"]) {
      expect(parseTime(formatBirthTime(input))).toBe(parseTime(input));
    }
  });
});
