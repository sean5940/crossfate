// @vitest-environment node
import { describe, expect, it } from "vitest";

import { lunarMonthLength, lunarOf, nextLeapYear, occurrences, readBothWays, type LeapRule, type LunarDay } from "../index";

const day = (month: number, date: number, leap = false): LunarDay => ({ month, day: date, leap });

/** 해마다 드는 날을 `해: 날짜 …` 로 낸다. 29일로 당긴 날에는 `*`, 윤달로 센 날에는 `윤` 을 붙인다. */
function byYear(target: LunarDay, leapRule: LeapRule = "plain", eve = false, from = 2027, to = 2036): Record<number, string> {
  const found = occurrences(target, { from, to, leapRule, eve });
  return Object.fromEntries(
    Array.from({ length: to - from + 1 }, (_, i) => [
      from + i,
      found
        .filter(({ date }) => date.startsWith(String(from + i)))
        .map(({ date, clamped, leap }) => `${Number(date.slice(5, 7))}.${Number(date.slice(8))}${clamped ? "*" : ""}${leap ? "윤" : ""}`)
        .join(" "),
    ]),
  );
}

describe("해마다 돌아오는 음력 날짜", () => {
  it("음력 8월 15일의 열 해", () => {
    expect(byYear(day(8, 15))).toEqual({
      2027: "9.15", 2028: "10.3", 2029: "9.22", 2030: "9.12", 2031: "10.1",
      2032: "9.19", 2033: "9.8", 2034: "9.27", 2035: "9.16", 2036: "10.4",
    });
  });

  it("음력 12월 3일은 두 번 드는 해와 없는 해가 있다", () => {
    expect(byYear(day(12, 3))).toEqual({
      2027: "1.10 12.30", 2028: "", 2029: "1.17", 2030: "1.6 12.27", 2031: "",
      2032: "1.15", 2033: "1.3", 2034: "1.22", 2035: "1.12 12.31", 2036: "",
    });
  });

  it("음력 8월 30일은 2029년만 그대로이고 나머지는 29일로 당긴다", () => {
    expect(byYear(day(8, 30))).toEqual({
      2027: "9.29*", 2028: "10.17*", 2029: "10.7", 2030: "9.26*", 2031: "10.15*",
      2032: "10.3*", 2033: "9.22*", 2034: "10.11*", 2035: "9.30*", 2036: "10.18*",
    });
  });

  it("윤달 날짜는 고른 대로 평달·윤달·둘 다로 센다", () => {
    const both = byYear(day(6, 10, true), "both");
    expect(both[2036]).toBe("7.3 8.1윤");
    expect(Object.entries(both).filter(([year]) => year !== "2036").every(([, dates]) => /^\S+$/.test(dates))).toBe(true);
    expect(byYear(day(6, 10, true), "plain")[2036]).toBe("7.3");
    expect(byYear(day(6, 10, true), "leap")[2036]).toBe("8.1윤");

    const leap = byYear(day(5, 10, true), "leap");
    expect([leap[2028], leap[2029]]).toEqual(["7.2윤", "6.21"]);
  });

  it("해를 넘는 윤11월은 양력 해로 가른다", () => {
    expect(byYear(day(11, 20, true), "both")[2034]).toBe("1.10윤 12.30");
  });

  it("평달 날짜는 윤달 고르기에 흔들리지 않는다", () => {
    expect(byYear(day(6, 10), "both")).toEqual(byYear(day(6, 10), "plain"));
  });

  it("전날 밤을 고르면 하루 앞으로 옮긴 뒤의 해에 선다", () => {
    const eve = byYear(day(11, 17), "plain", true);
    expect([eve[2028], eve[2029]]).toEqual(["12.31", "12.20"]);
    const same = byYear(day(11, 17));
    expect([same[2028], same[2029]]).toEqual(["", "1.1 12.21"]);
    expect(occurrences(day(11, 17), { from: 2028, to: 2028, leapRule: "plain", eve: true })[0]?.baseDate).toBe("2029-01-01");
  });

  it("29일로 당긴 뒤에 전날로 옮긴다", () => {
    expect(byYear(day(8, 30), "plain", true)[2027]).toBe("9.28*");
  });

  it("중국 음력으로 다른 날이면 그 날짜를 준다", () => {
    const found = occurrences(day(9, 7), { from: 2026, to: 2027, leapRule: "plain", eve: false });
    expect(found.map(({ date, chineseDate }) => [date, chineseDate])).toEqual([
      ["2026-10-17", "2026-10-16"],
      ["2027-10-06", null],
    ]);
    const jesa = occurrences(day(12, 3), { from: 2027, to: 2036, leapRule: "plain", eve: false });
    expect(jesa.filter(({ chineseDate }) => chineseDate !== null).map(({ date, chineseDate }) => [date, chineseDate])).toEqual([
      ["2035-01-12", "2035-01-11"],
    ]);
  });

  // 중국 쪽은 홍콩천문대 표의 달 첫날이다(https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2027e.txt 와 해만 바꾼 주소).
  it.each([
    [2027, 1, "2027-02-07", "2027-02-06"],
    [2028, 1, "2028-01-27", "2028-01-26"],
    [2029, 6, "2029-07-12", "2029-07-11"],
    [2031, 2, "2031-02-22", "2031-02-21"],
    [2034, 12, "2035-01-10", "2035-01-09"],
    [2036, 11, "2036-12-18", "2036-12-17"],
  ])("음력 %s년 %s월 초하루는 중국이 하루 이르다", (lunarYear, month, korean, chinese) => {
    const found = occurrences(day(month, 1), { from: lunarYear, to: lunarYear + 1, leapRule: "plain", eve: false });
    const first = found.find((each) => each.lunarYear === lunarYear);
    expect([first?.date, first?.chineseDate]).toEqual([korean, chinese]);
  });

  it("중국 그달에 30일이 없으면 견줄 날이 없다", () => {
    const [found] = occurrences(day(1, 30), { from: 2031, to: 2031, leapRule: "plain", eve: false });
    expect(found).toMatchObject({ date: "2031-02-21", clamped: false, chineseDate: null });
  });
});

describe("음력 달", () => {
  it("달 길이와 없는 달", () => {
    expect([lunarMonthLength(2029, 8, false), lunarMonthLength(2027, 8, false)]).toEqual([30, 29]);
    expect(lunarMonthLength(2027, 6, true)).toBeNull();
    expect(lunarMonthLength(2033, 11, true)).toBe(29);
  });

  it("다음 윤달의 해", () => {
    expect([nextLeapYear(6, 2025), nextLeapYear(6, 2026), nextLeapYear(5, 2026), nextLeapYear(11, 2026)]).toEqual([2025, 2036, 2028, 2033]);
    expect([1, 9, 10, 12].map((month) => nextLeapYear(month, 2026))).toEqual([null, null, null, null]);
  });

  it("자정에 가까운 초하루", () => {
    const first = (year: number, month: number) => readBothWays({ year, month, day: 1 }).fromLunar;
    expect([first(2029, 11), first(2034, 12)]).toEqual(["2029-12-05", "2035-01-10"]);
  });
});

describe("음력으로도 양력으로도 읽기", () => {
  it("1965년 8월 15일", () => {
    expect(readBothWays({ year: 1965, month: 8, day: 15 })).toEqual({
      fromLunar: "1965-09-10",
      fromLeap: null,
      fromSolar: { year: 1965, month: 7, day: 19, leap: false },
      lunarLength: 29,
      chinese: { fromLunar: null, fromLeap: null, fromSolar: null },
    });
  });

  it("그달에 윤달이 있으면 윤달 답도 준다", () => {
    expect(readBothWays({ year: 1957, month: 8, day: 15 })).toMatchObject({ fromLunar: "1957-09-08", fromLeap: "1957-10-08" });
  });

  it("한쪽에만 있는 날짜는 있는 쪽만 답한다", () => {
    expect(readBothWays({ year: 1965, month: 8, day: 30 })).toMatchObject({ fromLunar: null, lunarLength: 29, fromSolar: { month: 8, day: 4 } });
    expect(readBothWays({ year: 2027, month: 2, day: 30 }).fromSolar).toBeNull();
    expect(readBothWays({ year: 2027, month: 8, day: 31 })).toMatchObject({ fromLunar: null, fromSolar: { month: 7, day: 30 } });
  });

  it("중국식 음력의 답은 한국과 다를 때만 준다", () => {
    // 2026년 음력 9월은 한국이 하루 늦게 시작한다.
    expect(readBothWays({ year: 2026, month: 9, day: 7 })).toMatchObject({ fromLunar: "2026-10-17", chinese: { fromLunar: "2026-10-16", fromSolar: null } });
    expect(readBothWays({ year: 2026, month: 10, day: 17 })).toMatchObject({
      fromSolar: { year: 2026, month: 9, day: 7, leap: false },
      chinese: { fromLunar: null, fromSolar: { year: 2026, month: 9, day: 8, leap: false } },
    });
    // 설날이 갈린 해에는 음력 해까지 다르다.
    expect(readBothWays({ year: 2027, month: 2, day: 6 })).toMatchObject({ fromSolar: { year: 2026, month: 12, day: 30 }, chinese: { fromSolar: { year: 2027, month: 1, day: 1 } } });
    // 2012년 윤달은 한국이 3월, 중국이 4월이다.
    expect(readBothWays({ year: 2012, month: 3, day: 5 })).toMatchObject({ fromLeap: "2012-04-25", chinese: { fromLeap: null } });
    expect(readBothWays({ year: 2012, month: 5, day: 21 })).toMatchObject({ fromSolar: { month: 4, day: 1, leap: false }, chinese: { fromSolar: { month: 4, day: 1, leap: true } } });
  });

  it("중국 그달에 30일이 없으면 중국 답을 비운다", () => {
    const clamped: string[] = [];
    for (let year = 1912; year <= 2050; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        const { fromLunar, chinese } = readBothWays({ year, month, day: 30 });
        const first = readBothWays({ year, month, day: 1 });
        // 첫날이 갈리는데 30일의 답이 비면 중국 그달은 스물아홉 날이다.
        if (fromLunar !== null && first.chinese.fromLunar !== null && chinese.fromLunar === null) clamped.push(`${year}-${month}`);
      }
    }
    expect(clamped.length).toBeGreaterThan(0);
    for (const at of clamped) {
      const [year, month] = at.split("-").map(Number) as [number, number];
      expect(readBothWays({ year, month, day: 29 }).chinese.fromLunar, at).not.toBeNull();
    }
  });

  it("받는 범위의 양 끝", () => {
    expect(readBothWays({ year: 1912, month: 1, day: 1 })).toMatchObject({ fromLunar: "1912-02-18", fromSolar: null });
    expect(readBothWays({ year: 1912, month: 2, day: 18 }).fromSolar).toEqual({ year: 1912, month: 1, day: 1, leap: false });
    expect(readBothWays({ year: 2050, month: 12, day: 31 }).fromSolar).toMatchObject({ year: 2050, month: 11, day: 18 });
    expect(readBothWays({ year: 2050, month: 12, day: 1 }).fromLunar).toBeNull();
  });

  it("고친 2033년 열흘도 같은 답을 준다", () => {
    expect(lunarOf("2033-12-22")).toEqual({ year: 2033, month: 11, day: 1, leap: true });
    expect(lunarOf("2026-12-25")).toEqual({ year: 2026, month: 11, day: 17, leap: false });
  });
});
