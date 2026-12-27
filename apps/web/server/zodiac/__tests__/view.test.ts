/** 띠 순서 쪽이 번체와 태국어로 적는 간지·시각·날짜다. 두 언어의 글은 아직 없어 글을 읽지 않는 함수만 본다. */
import { describe, expect, it, vi } from "vitest";

import { yearGanji } from "@crossfate/engines/birth-year";

import { clockText, dateText } from "@/lib/birth-year/text";

import { answerName, hoursShort, hoursText, RANGE_MARK, turnOf, writeGanji } from "../view";

vi.mock("server-only", () => ({}));

describe("띠가 바뀌는 날", () => {
  it("번체는 대만의 날짜이고 태국어는 한국의 날짜다", () => {
    // 2027년 새해 첫날은 대만 2월 6일, 한국 2월 7일이다.
    expect(turnOf("zh-hant", 2027).newYear).toMatchObject({ month: 2, day: 6 });
    for (const locale of ["ko", "en", "ja", "th"] as const) expect(turnOf(locale, 2027).newYear, locale).toMatchObject({ month: 2, day: 7 });
  });

  it("번체의 입춘은 한국보다 한 시간 이르다", () => {
    const minutes = (locale: "ko" | "zh-hant") => {
      const { date, hour, minute } = turnOf(locale, 1994).ipchun;
      return date.day * 1440 + hour * 60 + minute;
    };
    expect(minutes("ko") - minutes("zh-hant")).toBe(60);
  });
});

describe("두 언어의 글자", () => {
  const ganji = yearGanji(1994);

  it("간지는 번체가 한자만, 태국어가 만세력과 같은 소리를 붙인다", () => {
    expect(writeGanji("zh-hant", ganji, "")).toBe("\u7532\u620c");
    expect(writeGanji("th", ganji, "")).toBe("\u7532\u620c (กะสุก)");
  });

  it("시각은 24시간이고 줄을 가르는 글자가 한 번만 있다", () => {
    expect([hoursText("zh-hant", 23, 1), hoursText("th", 23, 1)]).toEqual(["23\u9ede\uff5e1\u9ede", "23.00\u201301.00\u00a0น."]);
    for (const locale of ["zh-hant", "th"] as const) {
      expect(hoursText(locale, 5, 7).split(RANGE_MARK[locale]), locale).toHaveLength(2);
      expect(hoursShort(locale, 23, 1), locale).toBe("23\u20131");
    }
  });

  it("날짜와 시각을 그 언어의 차례로 적는다", () => {
    expect([dateText("zh-hant", { month: 2, day: 7 }), clockText("zh-hant", { hour: 9, minute: 5 })]).toEqual(["2\u67087\u65e5", "9:05"]);
    expect([dateText("th", { month: 2, day: 7 }), clockText("th", { hour: 9, minute: 5 })]).toEqual(["7\u00a0กุมภาพันธ์", "09.05\u00a0น."]);
  });

  it("태국어의 답은 동물이 아니라 띠 이름이다", () => {
    const dog = { name: "หมา", sound: "จอ" };
    expect([answerName("th", dog), answerName("en", dog)]).toEqual(["จอ", "หมา"]);
  });
});
