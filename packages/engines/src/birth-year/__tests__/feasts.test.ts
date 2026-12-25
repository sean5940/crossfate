import { describe, expect, it } from "vitest";

import { lunarOf } from "../../anniversary";
import { feastDay, holidayOn, lunarBirths, saturdaysAround, type FeastBirth } from "../feasts";
import { feastBirthYear, FEAST_IDS, feastYear, koreanFeasts, type FeastId, type FeastRule } from "../korean-life";

const lunar = (year: number, month: number, day: number): FeastBirth => ({ calendar: "lunar", year, month, day });
const solar = (year: number, month: number, day: number): FeastBirth => ({ calendar: "solar", year, month, day });
const weekday = (date: string) => "일월화수목금토"[new Date(`${date}T00:00:00Z`).getUTCDay()];

describe("이름마다 세는 해", () => {
  it.each<[FeastId, number[], number[] | null]>([
    ["yuksun", [1967, 1968, 1969], null],
    ["hwangap", [1966, 1967, 1968], [1966, 1967, 1968]],
    ["jingap", [1965, 1966, 1967], [1965, 1966, 1967]],
    ["chilsun", [1957, 1958, 1959], [1956, 1957, 1958]],
    ["huisu", [1950, 1951, 1952], null],
    ["palsun", [1947, 1948, 1949], [1946, 1947, 1948]],
    ["misu", [1939, 1940, 1941], null],
    ["gusun", [1937, 1938, 1939], [1936, 1937, 1938]],
    ["baeksu", [1928, 1929, 1930], null],
  ])("%s 을 2026·2027·2028년에 맞는 태어난 해", (id, custom, full) => {
    const years = [2026, 2027, 2028];
    expect(years.map((year) => feastBirthYear(year, id, "custom"))).toEqual(custom);
    expect(years.map((year) => feastBirthYear(year, id, "full"))).toEqual(full ?? [null, null, null]);
  });

  it("1967년생이 지나는 해", () => {
    const years = (["yuksun", "hwangap", "jingap", "chilsun", "palsun"] as const).map((id) => feastYear(1967, id, "custom"));
    expect(years).toEqual([2026, 2027, 2028, 2036, 2046]);
  });

  it("해별 나이 쪽이 쓰는 koreanFeasts 와 같은 해다", () => {
    for (let year = 1930; year <= 2020; year += 1) {
      const { hwangap, chilsun, palsun, misu } = koreanFeasts(year);
      expect([hwangap, chilsun, palsun, misu]).toEqual((["hwangap", "chilsun", "palsun", "misu"] as const).map((id) => feastYear(year, id, "custom")));
    }
  });

  it("해가 오르는 차례로 적혀 있다", () => {
    const years = FEAST_IDS.map((id) => feastYear(1967, id, "custom") ?? 0);
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });
});

describe("음력 생일의 잔칫날", () => {
  // 달의 첫날은 한국천문연구원 표로, 초하루 시각은 천문 식으로 따로 셈해 견준 값이다.
  it.each<[FeastBirth, string, FeastId, FeastRule, string, string, readonly [string, string] | null]>([
    [lunar(1958, 3, 10), "1958-04-28", "chilsun", "custom", "2027-04-16", "금", ["2027-04-10", "2027-04-17"]],
    [lunar(1958, 3, 10), "1958-04-28", "chilsun", "full", "2028-04-04", "화", ["2028-04-01", "2028-04-08"]],
    [lunar(1957, 12, 15), "1958-02-03", "chilsun", "custom", "2027-01-22", "금", ["2027-01-16", "2027-01-23"]],
    [lunar(1966, 12, 15), "1967-01-25", "hwangap", "custom", "2027-01-22", "금", ["2027-01-16", "2027-01-23"]],
    [lunar(1967, 12, 2), "1968-01-01", "hwangap", "custom", "2027-12-29", "수", ["2027-12-25", "2028-01-01"]],
    [lunar(1958, 12, 20), "1959-01-28", "chilsun", "custom", "2028-01-16", "일", null],
    [lunar(1959, 12, 20), "1960-01-18", "chilsun", "custom", "2029-02-03", "토", null],
    [lunar(1967, 5, 5), "1967-06-12", "hwangap", "custom", "2027-06-09", "수", ["2027-06-05", "2027-06-12"]],
    [lunar(1948, 8, 15), "1948-09-17", "palsun", "custom", "2027-09-15", "수", ["2027-09-11", "2027-09-18"]],
    [lunar(1948, 11, 28), "1948-12-28", "palsun", "custom", "2027-12-25", "토", null],
    [lunar(1948, 11, 28), "1948-12-28", "palsun", "full", "2029-01-12", "금", ["2029-01-06", "2029-01-13"]],
    [lunar(1967, 1, 30), "1967-03-10", "hwangap", "custom", "2027-03-07", "일", null],
  ])("%o (양력 %s) 의 %s %s 는 %s %s요일이다", (birth, born, id, rule, date, day, saturdays) => {
    const found = lunarBirths(birth.year, birth.month, birth.day).find(({ lunarYear }) => lunarYear === birth.year);
    expect(found?.solar).toBe(born);
    const feast = feastDay(birth, id, rule);
    expect(feast?.date).toBe(date);
    expect(feast?.clamped).toBe(birth.day === 30);
    expect(weekday(date)).toBe(day);
    const around = saturdaysAround(date);
    expect(around === null ? null : [around.before, around.after]).toEqual(saturdays);
  });

  it("음력 해가 양력 해와 달라도 태어난 음력 해에서 센다", () => {
    // 섣달생은 누구나 잔칫날에도 음력 12월이고 음력 해가 정한 만큼만 지난다.
    for (let year = 1930; year <= 1970; year += 1) {
      const day = feastDay(lunar(year, 12, 20), "chilsun", "custom");
      expect(day === null ? null : lunarOf(day.date)).toEqual({ year: year + 69, month: 12, day: 20, leap: false });
    }
  });

  it("2050년을 넘는 음력 날은 양력으로 옮기지 않는다", () => {
    expect(feastDay(lunar(1990, 3, 10), "hwangap", "custom")?.date).toBe("2050-04-01");
    expect(feastDay(lunar(1991, 3, 10), "hwangap", "custom")).toBeNull();
    expect(feastDay(lunar(1990, 12, 20), "hwangap", "custom")).toBeNull();
  });
});

describe("양력 생일의 잔칫날", () => {
  it("그해의 같은 날이다", () => {
    expect(feastDay(solar(1967, 6, 12), "hwangap", "custom")).toEqual({ date: "2027-06-12", clamped: false });
    expect(feastDay(solar(1958, 1, 1), "chilsun", "full")).toEqual({ date: "2028-01-01", clamped: false });
    expect(feastDay(solar(1958, 1, 1), "huisu", "full")).toBeNull();
  });

  it("2월 29일생은 그날이 없는 해에 28일로 센다", () => {
    expect(feastDay(solar(1968, 2, 29), "hwangap", "custom")).toEqual({ date: "2028-02-29", clamped: false });
    expect(feastDay(solar(1960, 2, 29), "chilsun", "custom")).toEqual({ date: "2029-02-28", clamped: true });
  });
});

describe("음력 날짜로 태어난 날 찾기", () => {
  it("섣달생은 넣은 해를 양력으로도 음력으로도 읽어 두 날을 낸다", () => {
    expect(lunarBirths(1959, 12, 20)).toEqual([
      { lunarYear: 1958, solar: "1959-01-28" },
      { lunarYear: 1959, solar: "1960-01-18" },
    ]);
  });

  it("동짓달생은 앞의 날이 넣은 해에 들 때만 두 날이다", () => {
    // 음력 1958년 11월 28일은 양력 1959년 1월 7일이고 음력 1959년 11월 28일은 1959년 12월 27일이다.
    expect(lunarBirths(1959, 11, 28).map(({ solar: born }) => born)).toEqual(["1959-01-07", "1959-12-27"]);
    // 음력 1958년 11월 10일은 1958년이라 1959 를 넣은 사람의 생일일 수 없다.
    expect(lunarBirths(1959, 11, 10).map(({ solar: born }) => born)).toEqual(["1959-12-09"]);
  });

  it("열 달까지는 하나다", () => {
    for (let year = 1930; year <= 2020; year += 1)
      for (let month = 1; month <= 10; month += 1) {
        const [only, ...rest] = lunarBirths(year, month, 1);
        expect(rest).toEqual([]);
        expect(only?.solar.startsWith(String(year)), `${year}-${month}`).toBe(true);
      }
  });

  it("그달에 없는 30일은 태어난 날이 될 수 없다", () => {
    // 1958년 설날이 한국은 2월 19일, 중국은 2월 18일이다. 정월 30일은 중국 달력에만 있다.
    expect(lunarBirths(1958, 1, 30)).toEqual([]);
    expect(lunarBirths(1967, 1, 30)).toEqual([{ lunarYear: 1967, solar: "1967-03-10" }]);
  });
});

it("설날과 추석을 알아본다", () => {
  expect([holidayOn("2027-02-07"), holidayOn("2027-09-15"), holidayOn("2027-09-14")]).toEqual(["seollal", "chuseok", null]);
});
