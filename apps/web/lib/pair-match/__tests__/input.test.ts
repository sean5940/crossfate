import { describe, expect, it } from "vitest";

import { lunarToSolar } from "@crossfate/engines";
import * as dateTools from "@crossfate/engines/date-tools";

import { lunarToSolarDate } from "@/lib/date-tools/lunar-date";
import { toSolarDate } from "@/lib/lunar-birth";
import { parseBirthFields } from "@/lib/parse";

import { asksPlace, bornDefault } from "../born";
import { checkPairBirth, emptyPairBirth, isCompleteBirthDate, type PairBirthDraft } from "../input";

const engine = { toSolarDate };
const RULES = { locale: "ko", today: "2026-12-25", now: new Date("2026-12-25T03:00:00Z") } as const;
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

  it("한국 음력은 신살 찾기가 쓰는 셈과 서른 날이 없는 달까지 같다", () => {
    for (let year = 1903; year <= 2026; year += 7) {
      for (let month = 1; month <= 12; month += 1) {
        for (const day of [1, 29, 30]) {
          const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const here = toSolarDate(date, false, "korean");
          expect(here.ok ? here.date : null, date).toBe(lunarToSolarDate(dateTools, year, month, day, false));
        }
      }
    }
  });

  it("평달은 `/birth` 가 쓰는 셈과 같다", () => {
    for (let year = 1901; year <= 2026; year += 5) {
      for (let month = 1; month <= 12; month += 1) {
        expect(lunarToSolarDate(dateTools, year, month, 15, false), `${year}.${month}`).toBe(solarOf(year, month, 15, false));
      }
    }
  });

  it.each([
    [1987, 6],
    [1990, 5],
    [1995, 8],
    [2020, 4],
  ])("%i년 윤 %i월도 같다", (year, month) => {
    expect(lunarToSolarDate(dateTools, year, month, 10, true)).toBe(solarOf(year, month, 10, true));
  });
});

/** 나라마다 가장 큰 도시다. `/birth` 가 도시를 고르지 않은 사람에게 골라 두는 값과 같다. */
const PLACES = {
  TW: { country: "TW", city: "1668341", name: "Taipei", lat: "25.053", lon: "121.526", tz: "Asia/Taipei" },
  KR: { country: "KR", city: "1835848", name: "Seoul", lat: "37.5665", lon: "126.978", tz: "Asia/Seoul" },
  US: { country: "US", city: "5128581", name: "New York City", lat: "40.714", lon: "-74.006", tz: "America/New_York" },
} as const;

describe("번체 화면의 농력", () => {
  const here = (country: keyof typeof PLACES, date: string, calendar: "lunar" | "leap" = "lunar") => {
    const place = Object.values(PLACES[country]).join("|");
    const checked = checkPairBirth({ date, calendar, time: "", country, place }, { ...RULES, locale: "zh-hant", minAge: null }, engine);
    return checked.ok ? checked.input : checked.errors.date;
  };
  const birth = (country: keyof typeof PLACES, date: string, leapMonth = false) => {
    const parsed = parseBirthFields({ date, time: "", unknownTime: true, calendar: "lunar", leapMonth, place: PLACES[country], locale: "zh-hant" });
    return parsed.ok ? parsed.input : null;
  };

  // 삭이 대만 시각으로 자정 앞이고 한국 시각으로 자정 뒤인 달이다.
  it.each([
    ["1997.01.01", "1997-02-07", "1997-02-08"],
    ["1988.01.01", "1988-02-17", "1988-02-18"],
    ["1966.01.01", "1966-01-21", "1966-01-22"],
  ])("%s 은 대만에서 태어났으면 %s, 한국에서 태어났으면 %s 다", (date, taiwan, korea) => {
    expect(here("TW", date)).toMatchObject({ date: taiwan });
    expect(here("KR", date)).toMatchObject({ date: korea });
    // 음력을 쓰지 않는 나라에서 태어났으면 화면 언어의 달력이다.
    expect(here("US", date)).toMatchObject({ date: taiwan });
  });

  it("두 달력이 갈리는 달을 다 넣어도 `/birth` 와 같은 날과 같은 자리를 낸다", () => {
    let apart = 0;
    for (let year = 1930; year <= 2025; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        const first = `${year}${String(month).padStart(2, "0")}01`;
        const [taiwan, korea] = [birth("TW", first), birth("KR", first)];
        if (taiwan?.date === korea?.date) continue;
        apart += 1;
        for (const day of ["01", "15", "29", "30"]) {
          const date = first.slice(0, 6) + day;
          for (const country of ["TW", "KR", "US"] as const) expect(here(country, date), `${country} ${date}`).toEqual(birth(country, date) ?? "noLunar");
        }
      }
    }
    expect(apart).toBeGreaterThan(20);
  });

  it("윤달도 `/birth` 와 같고 없는 윤달은 알린다", () => {
    for (const date of ["19870615", "19900515", "19950815", "20040210", "20200410"]) expect(here("TW", date, "leap"), date).toEqual(birth("TW", date, true));
    expect(here("TW", "19900201", "leap")).toBe("noLeap");
  });
});

describe("태어난 곳을 묻는 때", () => {
  it("한국어는 서울, 일본어는 도쿄, 나머지는 접속한 나라에서 시작한다", () => {
    expect([bornDefault("zh-hant", "TW"), bornDefault("th", "TH")]).toEqual([
      { ask: "line", country: "TW", place: "" },
      { ask: "line", country: "TH", place: "" },
    ]);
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
