import { describe, expect, it } from "vitest";

import { birthDateExample, formatBirthDate, formatBirthTime, toWesternBirthDate, westernYear } from "../inputFormat";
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
  const shown = (raw: string, locale = "ko") => formatBirthDate(toWesternBirthDate(raw, locale, NOW));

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
      expect(toWesternBirthDate(raw, "ko", NOW), raw).toBe(raw);
    }
  });

  it("연호와 민국 해를 쓰는 언어에서는 바꾸지 않는다", () => {
    for (const locale of ["en", "ja", "zh-hant", "th", "vi"]) expect(shown("940315", locale), locale).toBe("940315");
  });

  it("해가 바뀌면 풀 수 있는 해도 하나 늘어난다", () => {
    const next = new Date("2027-01-01T12:00:00+09:00");
    expect(toWesternBirthDate("130101", "ko", next)).toBe("2013.01.01");
    expect(toWesternBirthDate("270101", "ko", next)).toBe("270101");
  });
});

/** 1900~2100년의 모든 날이다. */
const EVERY_DAY = Array.from({ length: (Date.UTC(2101, 0, 1) - Date.UTC(1900, 0, 1)) / 86_400_000 }, (_, i) => {
  const at = new Date(Date.UTC(1900, 0, 1 + i));
  return { y: at.getUTCFullYear(), m: at.getUTCMonth() + 1, d: at.getUTCDate() };
});
const two = (n: number) => String(n).padStart(2, "0");

/** 서기로 적는 꼴이다. 두 언어가 함께 받는다. */
const WESTERN_FORMS = [
  (y: number, m: number, d: number) => `${y}${two(m)}${two(d)}`,
  (y: number, m: number, d: number) => `${y}.${m}.${d}`,
  (y: number, m: number, d: number) => `${two(d)}${two(m)}${y}`,
  (y: number, m: number, d: number) => `${d}/${m}/${y}`,
];
const roc = (y: number) => String(y - 1911).padStart(3, "0");

describe("불기와 민국 해로 적은 생년월일", () => {
  const NOW = new Date("2026-12-26T12:00:00+09:00");
  const read = (raw: string, locale: string) => toWesternBirthDate(raw, locale, NOW);

  it("넣은 글마다 정한 대로 바꾸거나 그대로 둔다", () => {
    const born = "1994.03.15";
    const table: readonly [string, string | null, string | null][] = [
      ["25370315", born, null],
      ["2537.3.15", born, null],
      ["0830315", null, born],
      ["083/3/15", null, born],
      ["15032537", born, null],
      ["15/3/2537", born, null],
      ["15031994", born, born],
      ["15/3/1994", born, born],
      ["19940315", born, born],
      ["830315", null, null],
      ["83/3/15", null, null],
    ];
    for (const [raw, th, zh] of table) {
      expect(read(raw, "th"), `th ${raw}`).toBe(th ?? raw);
      expect(read(raw, "zh-hant"), `zh-hant ${raw}`).toBe(zh ?? raw);
    }
  });

  it("1900~2100년의 모든 날을 어느 꼴로 넣어도 그날로 돌아온다", () => {
    const wrong: string[] = [];
    for (const { y, m, d } of EVERY_DAY) {
      const day = `${y}.${two(m)}.${two(d)}`;
      const check = (locale: string, raw: string) => {
        if (read(raw, locale) !== day) wrong.push(`${locale} ${raw}`);
      };
      for (const form of WESTERN_FORMS) {
        check("th", form(y, m, d));
        check("zh-hant", form(y, m, d));
        check("th", form(y + 543, m, d));
      }
      if (y < 1912 || y > 2099) continue;
      check("zh-hant", `${roc(y)}${two(m)}${two(d)}`);
      check("zh-hant", `${roc(y)}/${m}/${d}`);
    }
    expect(wrong).toEqual([]);
  });

  it("날이 앞에 오는 여덟 자리는 해가 앞에 오는 꼴로 읽히지 않는다", () => {
    const readsYearFirst = (text: string, min: number, max: number) => {
      const [y, m, d] = [Number(text.slice(0, 4)), Number(text.slice(4, 6)), Number(text.slice(6))];
      return y >= min && y <= max && m >= 1 && m <= 12 && d >= 1 && d <= 31;
    };
    for (const { y, m, d } of EVERY_DAY) {
      for (const year of [y, y + 543]) {
        const text = `${two(d)}${two(m)}${year}`;
        if (readsYearFirst(text, 1900, 2100) || readsYearFirst(text, 2443, 2643)) expect.fail(text);
      }
    }
  });

  it("한국어·영어·일본어에서는 불기도 민국 해도 바꾸지 않는다", () => {
    for (const locale of ["ko", "en", "ja"]) {
      for (const raw of ["25370315", "2537.3.15", "0830315", "083/3/15", "15032537", "15/3/2537", "15031994", "15/3/1994", "19940315"]) {
        expect(read(raw, locale), `${locale} ${raw}`).toBe(raw);
      }
      for (let year = 0; year <= 2700; year += 1) expect(westernYear(String(year), locale)).toBe(String(year));
    }
  });

  it("범위 밖의 해와 없는 달과 날은 그대로 둔다", () => {
    for (const raw of ["24420315", "26440315", "25371301", "25370332", "2537031", "2537", "", "abc", "15/3/37"]) expect(read(raw, "th"), raw).toBe(raw);
    for (const raw of ["0000315", "1890315", "0831301", "1994031", "2003121", "083", ""]) expect(read(raw, "zh-hant"), raw).toBe(raw);
  });

  it("칸의 보기 글자를 그대로 넣어도 읽힌다", () => {
    for (const locale of ["ko", "en", "ja", "zh-hant", "th"]) {
      expect(parseDate(read(birthDateExample(locale), locale)), locale).toBe("1994-03-15");
    }
    expect(birthDateExample("th")).toBe("25370315");
  });
});

describe("해만 넣는 칸", () => {
  it("태국어는 네 자리 불기만 바꾼다", () => {
    for (let year = 0; year <= 9999; year += 1) {
      const be = year >= 2443 && year <= 2643;
      expect(westernYear(String(year), "th")).toBe(String(be ? year - 543 : year));
    }
    expect(westernYear(" 2537 ", "th")).toBe("1994");
  });

  it("번체는 세 자리 민국 해만 바꾼다", () => {
    for (let year = 0; year <= 999; year += 1) {
      const text = String(year).padStart(3, "0");
      expect(westernYear(text, "zh-hant")).toBe(year >= 1 && year <= 188 ? String(year + 1911) : text);
    }
    for (const raw of ["83", "8", "", "1994", "2537"]) expect(westernYear(raw, "zh-hant")).toBe(raw);
  });

  it("서기 해를 한 자씩 쳐도 도중에 바뀌지 않는다", () => {
    for (let year = 1900; year <= 2100; year += 1) {
      for (const locale of ["th", "zh-hant"]) {
        let shown = "";
        for (const char of String(year)) shown = westernYear(shown + char, locale);
        expect(shown).toBe(String(year));
      }
    }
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

  it("오전이나 오후를 적은 값은 서버가 읽을 시각을 24시간제로 보여 준다", () => {
    expect(formatBirthTime("11:59 PM")).toBe("23:59");
    expect(formatBirthTime("오후 9:30")).toBe("21:30");
    expect(formatBirthTime("12:30 am")).toBe("00:30");
    expect(formatBirthTime("9:75 PM")).toBe("9:75 PM");
  });

  it("범위를 벗어난 시각도 모양만 맞으면 바꾸고 판정은 제출 때 서버가 한다", () => {
    expect(formatBirthTime("2561")).toBe("25:61");
    expect(parseTime(formatBirthTime("2561"))).toBeNull();
  });

  it("바꾼 값을 서버가 읽은 결과가 바꾸기 전과 같다", () => {
    for (const input of ["0720", "07:20", "07 20", "2400", "1260", "720", "07300", "11:59 PM", "12:30 AM", "13:30 AM", "밤 11:30"]) {
      expect(parseTime(formatBirthTime(input))).toBe(parseTime(input));
    }
  });
});
