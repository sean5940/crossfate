import { describe, expect, it } from "vitest";

import { lunarToSolar } from "@crossfate/engines";
import * as engine from "@crossfate/engines/date-tools";

import { lunarToSolarDate } from "@/lib/date-tools/lunar-date";

import { asksPlace, bornDefault } from "../born";
import { checkPairBirth, emptyPairBirth, isCompleteBirthDate, type PairBirthDraft } from "../input";

const RULES = { today: "2026-12-25", now: new Date("2026-12-25T03:00:00Z") } as const;
const check = (part: Partial<PairBirthDraft>, minAge: number | null = 14) => checkPairBirth({ ...emptyPairBirth(bornDefault("ko", "US")), ...part }, { ...RULES, minAge }, engine);

describe("두 사람 칸의 검사", () => {
  it.each<[string, Partial<PairBirthDraft>, object]>([
    ["빈 칸", { date: "  " }, { date: "empty" }],
    ["여섯 자리", { date: "900207" }, { date: "shape" }],
    ["숫자가 아닌 글", { date: "생일" }, { date: "shape" }],
    ["없는 날", { date: "20010229" }, { date: "noDay" }],
    ["없는 달", { date: "19901301" }, { date: "noDay" }],
    ["앞으로 올 날", { date: "20270101" }, { date: "future" }],
    ["1900년 앞", { date: "18991231" }, { date: "tooEarly" }],
    ["그해에 없는 윤달", { date: "19900201", calendar: "leap" }, { date: "noLeap" }],
    ["없는 음력 달", { date: "19901301", calendar: "lunar" }, { date: "noDay" }],
    ["기준 나이 아래", { date: "20150101" }, { date: "underAge" }],
    ["틀린 시각", { date: "19900207", time: "2570" }, { time: true }],
    ["날짜도 시각도 틀림", { date: "", time: "2570" }, { date: "empty", time: true }],
  ])("%s", (_, part, errors) => {
    expect(check(part)).toEqual({ ok: false, errors });
  });

  it("나이를 보지 않는 언어는 어린 생일도 받는다", () => {
    expect(check({ date: "20150101" }, null).ok).toBe(true);
  });

  it.each(["19900207", "1990.02.07", "1990-02-07"])("%s 를 같은 날로 읽는다", (date) => {
    expect(check({ date })).toMatchObject({ ok: true, input: { date: "1990-02-07" } });
  });

  it("음력에 서른 날이 없는 달의 30일은 받지 않는다", () => {
    const days = Array.from({ length: 12 }, (_, index) => check({ date: `1990${String(index + 1).padStart(2, "0")}30`, calendar: "lunar" }));
    const answers = days.map((day) => (day.ok ? "받음" : day.errors.date));
    expect(new Set(answers)).toEqual(new Set(["받음", "noLunar"]));
  });
});

describe("음력을 바꾸는 셈", () => {
  const solarOf = (year: number, month: number, day: number, leap: boolean) => {
    const solar = lunarToSolar({ year, month, day, leap });
    return `${solar.year}-${String(solar.month).padStart(2, "0")}-${String(solar.day).padStart(2, "0")}`;
  };

  it("평달은 `/birth` 가 쓰는 셈과 같다", () => {
    for (let year = 1901; year <= 2026; year += 5) {
      for (let month = 1; month <= 12; month += 1) {
        expect(lunarToSolarDate(engine, year, month, 15, false), `${year}.${month}`).toBe(solarOf(year, month, 15, false));
      }
    }
  });

  it.each([
    [1987, 6],
    [1990, 5],
    [1995, 8],
    [2020, 4],
  ])("%i년 윤 %i월도 같다", (year, month) => {
    expect(lunarToSolarDate(engine, year, month, 10, true)).toBe(solarOf(year, month, 10, true));
  });
});

describe("태어난 곳을 묻는 때", () => {
  it("한국어는 서울, 일본어는 도쿄, 영어는 접속한 나라에서 시작한다", () => {
    const [ko, en, ja] = [bornDefault("ko", "US"), bornDefault("en", "GB"), bornDefault("ja", "US")];
    expect([ko.country, ko.place.split("|")[5]]).toEqual(["KR", "Asia/Seoul"]);
    expect([en.country, en.place]).toEqual(["GB", ""]);
    expect([ja.country, ja.place.split("|")[5]]).toEqual(["JP", "Asia/Tokyo"]);
  });

  it("한국어는 묻지 않고 영어는 펼친 뒤에, 일본어는 시각을 넣은 사람에게만 묻는다", () => {
    const cases = [
      [false, ""],
      [true, ""],
      [false, "0930"],
    ] as const;
    const asked = (locale: "ko" | "en" | "ja") => cases.map(([opened, time]) => asksPlace(bornDefault(locale, "US").ask, opened, { time }));
    expect(asked("ko")).toEqual([false, false, false]);
    expect(asked("en")).toEqual([false, true, false]);
    expect(asked("ja")).toEqual([false, false, true]);
  });
});

it("다 찬 날짜만 다음 칸으로 넘긴다", () => {
  expect(["19900207", "1990.02.07"].map(isCompleteBirthDate)).toEqual([true, true]);
  expect(["1990020", "19901301", "19900232", "18000101", ""].map(isCompleteBirthDate)).toEqual([false, false, false, false, false]);
});
