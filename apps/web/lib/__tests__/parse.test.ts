import { lunarMonthLength } from "@crossfate/engines/anniversary";
import { describe, expect, it } from "vitest";

import { checkAge, errorFieldOf, parseBirthFields, parseDate, parseTime } from "../parse";

describe("오류가 난 칸", () => {
  it("시간이 틀리면 시간 칸만 고르고 출생지가 틀리면 출생지를 고른다", () => {
    expect(errorFieldOf("badTime")).toBe("time");
    expect(errorFieldOf("badPlace")).toBe("place");
  });

  it("날짜가 틀렸거나 음력이 안 맞거나 만 14세 미만이면 날짜 칸을 고른다", () => {
    expect(errorFieldOf("badDate")).toBe("date");
    expect(errorFieldOf("badLunarDate")).toBe("date");
    expect(errorFieldOf("noLeapMonth")).toBe("date");
    expect(errorFieldOf("underAge")).toBe("date");
  });

  it("실제 파싱 결과의 오류에서도 틀린 칸을 찾는다", () => {
    const time = parseBirthFields({ date: "19940315", time: "2561", unknownTime: false });
    expect(!time.ok && errorFieldOf(time.error)).toBe("time");

    const date = parseBirthFields({ date: "19940230", time: "0930", unknownTime: false });
    expect(!date.ok && errorFieldOf(date.error)).toBe("date");
  });
});

describe("만 14세 미만", () => {
  const today = new Date("2026-09-25T00:00:00.000Z");

  it("생일이 지나 만 14세가 됐으면 받는다", () => {
    expect(checkAge("2012-09-25", today)).toBeNull();
    expect(checkAge("1994-03-15", today)).toBeNull();
  });

  it("생일이 하루라도 남았으면 만 13세라 받지 않는다", () => {
    expect(checkAge("2012-09-26", today)).toBe("underAge");
    expect(checkAge("2020-01-01", today)).toBe("underAge");
  });
});

describe("생년월일 파싱", () => {
  it("숫자 여덟 자리를 날짜로 바꾼다", () => {
    expect(parseDate("19940315")).toBe("1994-03-15");
    expect(parseDate("20001231")).toBe("2000-12-31");
  });

  it("구분자가 섞여 있어도 숫자만 뽑아 쓴다", () => {
    expect(parseDate("1994-03-15")).toBe("1994-03-15");
    expect(parseDate("1994. 3. 15.")).toBe("1994-03-15");
  });

  it("칸이 보여 주는 점 구분 모양을 숫자로 적은 값과 똑같이 읽는다", () => {
    expect(parseDate("1994.03.15")).toBe(parseDate("19940315"));
    expect(parseDate("2000.02.30")).toBe(parseDate("20000230"));
  });

  it("자릿수가 맞지 않으면 거절한다", () => {
    expect(parseDate("199403")).toBeNull();
    expect(parseDate("199403155")).toBeNull();
    expect(parseDate("")).toBeNull();
  });

  it("달력에 없는 날짜를 거절한다", () => {
    expect(parseDate("19940230")).toBeNull();
    expect(parseDate("19941301")).toBeNull();
    expect(parseDate("19940100")).toBeNull();
    expect(parseDate("20230229")).toBeNull();
  });

  it("윤년의 2월 29일은 받는다", () => {
    expect(parseDate("20200229")).toBe("2020-02-29");
  });

  it("계산 범위를 벗어난 연도를 거절한다", () => {
    expect(parseDate("18991231")).toBeNull();
    expect(parseDate("21010101")).toBeNull();
  });
});

describe("시간 파싱", () => {
  it("네 자리를 시각으로 바꾼다", () => {
    expect(parseTime("0930")).toBe("09:30");
    expect(parseTime("2359")).toBe("23:59");
    expect(parseTime("0000")).toBe("00:00");
  });

  it("칸이 보여 주는 콜론 모양을 숫자로 적은 값과 똑같이 읽는다", () => {
    expect(parseTime("07:20")).toBe(parseTime("0720"));
    expect(parseTime("25:61")).toBe(parseTime("2561"));
  });

  it("범위를 벗어난 값을 거절한다", () => {
    expect(parseTime("2400")).toBeNull();
    expect(parseTime("1260")).toBeNull();
  });

  it("자릿수가 맞지 않으면 거절한다", () => {
    expect(parseTime("930")).toBeNull();
    expect(parseTime("09300")).toBeNull();
  });

  it("오전과 오후를 함께 적은 시각을 24시간제로 읽는다", () => {
    const read = (inputs: string[]) => inputs.map((input) => parseTime(input));
    expect(read(["11:59 PM", "11:59pm", "11:59 p.m.", "1159P", "오후 11:59", "오후 11시 59분"])).toEqual(Array(6).fill("23:59"));
    expect(read(["12:30 AM", "12:30 a.m.", "오전 12:30", "\u4e0a\u534812:30"])).toEqual(Array(4).fill("00:30"));
    expect(read(["12:30 PM", "오후 12:30", "\u4e0b\u534812\u9ede30\u5206", "\u5348\u5f8c0\u664230\u5206"])).toEqual(Array(4).fill("12:30"));
    expect(read(["9:30 PM", "09:30 PM", "21:30 PM", "\u5348\u5f8c9:30", "\u4e0b\u53489:30"])).toEqual(Array(5).fill("21:30"));
    expect(read(["9:30 AM", "0930 am", "오전 9시 30분", "\u5348\u524d9:30"])).toEqual(Array(4).fill("09:30"));
    expect(read(["9 PM", "오후 9시"])).toEqual(["21:00", "21:00"]);
  });

  it("오전·오후와 맞지 않는 시각과 낮과 밤이 갈리는 일본어의 12시는 받지 않는다", () => {
    for (const input of ["13:30 AM", "24:00 PM", "9:75 PM", "PM", "\u5348\u5f8c12:30", "\u5348\u524d12:30"]) {
      expect(parseTime(input), input).toBeNull();
    }
  });

  it("뜻을 모르는 말이 섞이면 숫자만 골라 읽지 않는다", () => {
    for (const input of ["밤 11:30", "저녁 0730", "오후 9시 반", "0730 evening", "1130x", "constructor 0930"]) {
      expect(parseTime(input), input).toBeNull();
    }
  });

  it("단위를 적은 네 자리는 전처럼 읽는다", () => {
    for (const input of ["09시30분", "09h30", "09\u664230\u5206", "09.30 \u0e19.", "09-30"]) {
      expect(parseTime(input), input).toBe("09:30");
    }
  });
});

describe("폼 전체 파싱", () => {
  it("시간까지 넣으면 그대로 담는다", () => {
    const r = parseBirthFields({ date: "19940315", time: "0720", unknownTime: false });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.input.date).toBe("1994-03-15");
      expect(r.input.time).toBe("07:20");
      expect(r.input.tzOffsetMinutes).toBe(540);
    }
  });

  it("시간 모름을 체크하면 시간을 넣지 않는다", () => {
    const r = parseBirthFields({ date: "19940315", time: "0720", unknownTime: true });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.input.time).toBeUndefined();
  });

  it("칸이 보여 주는 모양으로 넘어와도 숫자로 적은 값과 같은 입력이 나온다", () => {
    const digits = parseBirthFields({ date: "19940315", time: "0720", unknownTime: false });
    const shown = parseBirthFields({ date: "1994.03.15", time: "07:20", unknownTime: false });
    expect(shown).toEqual(digits);
    expect(shown.ok && shown.input.date).toBe("1994-03-15");
  });

  it("칸이 보여 주는 모양이 틀려도 숫자로 적은 값과 같은 오류 칸이 나온다", () => {
    const date = parseBirthFields({ date: "1994.02.30", time: "07:20", unknownTime: false });
    expect(!date.ok && errorFieldOf(date.error)).toBe("date");

    const time = parseBirthFields({ date: "1994.03.15", time: "25:61", unknownTime: false });
    expect(!time.ok && errorFieldOf(time.error)).toBe("time");
  });

  it("시간 칸이 비어 있으면 시간 없이 진행한다", () => {
    const r = parseBirthFields({ date: "19940315", time: "", unknownTime: false });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.input.time).toBeUndefined();
  });

  // 성별은 사주의 대운 방향을 정하는 데만 쓴다. 밝히지 않아도 넘어간다.
  it("성별을 고르면 그대로 담는다", () => {
    const m = parseBirthFields({ date: "19940315", time: "", unknownTime: true, gender: "male" });
    expect(m.ok && m.input.gender).toBe("male");

    const f = parseBirthFields({ date: "19940315", time: "", unknownTime: true, gender: "female" });
    expect(f.ok && f.input.gender).toBe("female");
  });

  it("성별을 밝히지 않으면 넣지 않는다", () => {
    const none = parseBirthFields({ date: "19940315", time: "", unknownTime: true, gender: "" });
    expect(none.ok && none.input.gender).toBeUndefined();

    const missing = parseBirthFields({ date: "19940315", time: "", unknownTime: true });
    expect(missing.ok && missing.input.gender).toBeUndefined();
  });

  it("알 수 없는 성별 값은 무시한다", () => {
    const r = parseBirthFields({ date: "19940315", time: "", unknownTime: true, gender: "기타값" });
    expect(r.ok && r.input.gender).toBeUndefined();
  });

  // 음력으로 알고 있는 사람이 적지 않다. 받아서 양력으로 바꿔 넘긴다.
  it("음력을 고르면 양력으로 바꿔 담는다", () => {
    // 음력 2024년 1월 1일은 양력 2024년 2월 10일 설날이다.
    const r = parseBirthFields({
      date: "20240101",
      time: "",
      unknownTime: true,
      calendar: "lunar",
    });
    expect(r.ok && r.input.date).toBe("2024-02-10");
  });

  it("음력 추석도 제대로 바뀐다", () => {
    const r = parseBirthFields({
      date: "20240815",
      time: "",
      unknownTime: true,
      calendar: "lunar",
    });
    expect(r.ok && r.input.date).toBe("2024-09-17");
  });

  it("윤달을 고르면 평달과 다른 날로 간다", () => {
    const plain = parseBirthFields({
      date: "20230201", time: "", unknownTime: true, calendar: "lunar",
    });
    const leap = parseBirthFields({
      date: "20230201", time: "", unknownTime: true, calendar: "lunar", leapMonth: true,
    });
    expect(plain.ok && leap.ok).toBe(true);
    expect(plain.ok && plain.input.date).not.toBe(leap.ok && leap.input.date);
  });

  it("없는 윤달을 고르면 이유를 알려준다", () => {
    // 2024년에는 윤달이 없다.
    const r = parseBirthFields({
      date: "20240301", time: "", unknownTime: true, calendar: "lunar", leapMonth: true,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("noLeapMonth");
  });

  // 양력에는 2월 30일이 없지만 음력에는 있다. 양력 달력으로 거르면 음력 생일 이백 개에 하나가 막힌다.
  it.each([
    ["19940230", "1994-04-10"],
    ["19930229", "1993-03-21"],
  ])("음력 2월의 끝 날 %s 도 받는다", (date, solar) => {
    const r = parseBirthFields({ date, time: "", unknownTime: true, calendar: "lunar" });
    expect(r.ok && r.input.date).toBe(solar);
  });

  it("음력에 없는 날이면 다음 달로 넘기지 않고 없는 날짜라고 알린다", () => {
    const read = (date: string, leapMonth = false) => {
      const r = parseBirthFields({ date, time: "", unknownTime: true, calendar: "lunar", leapMonth });
      return r.ok ? r.input.date : r.error;
    };
    const wrong: string[] = [];
    for (let year = 1930; year <= 2012; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        for (const leap of [false, true]) {
          const length = lunarMonthLength(year, month, leap);
          if (length === null) continue;
          const day = (d: number) => read(`${year}${String(month).padStart(2, "0")}${d}`, leap);
          const thirtieth = day(30);
          if (!/^\d{4}-/.test(day(29))) wrong.push(`${year}-${month} 29일`);
          if (length === 30 ? !/^\d{4}-/.test(thirtieth) : thirtieth !== "badLunarDate") wrong.push(`${year}-${month} 30일`);
          if (day(31) !== "badLunarDate") wrong.push(`${year}-${month} 31일`);
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  it("양력을 고르면 그대로 둔다", () => {
    const r = parseBirthFields({
      date: "20240210", time: "", unknownTime: true, calendar: "solar",
    });
    expect(r.ok && r.input.date).toBe("2024-02-10");
  });

  it("달력을 고르지 않으면 양력으로 본다", () => {
    const r = parseBirthFields({ date: "20240210", time: "", unknownTime: true });
    expect(r.ok && r.input.date).toBe("2024-02-10");
  });

  it("날짜가 틀리면 이유를 알려준다", () => {
    const r = parseBirthFields({ date: "19940230", time: "", unknownTime: false });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("badDate");
  });

  it("시간이 틀리면 이유를 알려준다", () => {
    const r = parseBirthFields({ date: "19940315", time: "2599", unknownTime: false });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("badTime");
  });
});
