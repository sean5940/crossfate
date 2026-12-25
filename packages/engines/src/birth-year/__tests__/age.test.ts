import { describe, expect, it } from "vitest";

import {
  civilDateAt,
  countingAge,
  dayOfLife,
  fullAge,
  fullAgesIn,
  isCivilDate,
  koreanAdulthood,
  koreanFeasts,
  koreanPensionAge,
  koreanSchoolEntry,
  nextBirthday,
  weekdayOf,
  type CivilDate,
} from "../index";

const d = (text: string): CivilDate => {
  const [year = 0, month = 0, day = 0] = text.split("-").map(Number);
  return { year, month, day };
};

describe("만 나이", () => {
  it.each([
    // 태어난 날, 오늘, 만 나이
    ["1993-06-15", "2026-06-14", 32],
    ["1993-06-15", "2026-06-15", 33],
    ["1993-06-15", "2026-12-25", 33],
    ["1993-01-01", "2026-12-31", 33],
    ["1993-01-01", "2027-01-01", 34],
    ["1993-12-31", "2026-12-30", 32],
    ["1993-12-31", "2026-12-31", 33],
    ["1993-12-31", "2027-01-01", 33],
    ["2000-02-29", "2027-02-28", 26],
    ["2000-02-29", "2027-03-01", 27],
    ["2000-02-29", "2028-02-28", 27],
    ["2000-02-29", "2028-02-29", 28],
    ["2020-05-05", "2020-05-05", 0],
  ])("%s 생은 %s 에 만 %i세다", (birth, on, age) => {
    expect(fullAge(d(birth), d(on))).toBe(age);
  });

  it("태어나기 전 날이면 null 이다", () => {
    expect(fullAge(d("2020-05-05"), d("2020-05-04"))).toBeNull();
    expect(dayOfLife(d("2020-05-05"), d("2020-05-04"))).toBeNull();
  });

  it("해만 알면 생일 앞뒤의 두 나이를 주고 태어난 해에는 생일 앞이 없다", () => {
    expect(fullAgesIn(1993, 2027)).toEqual({ before: 33, after: 34 });
    expect(fullAgesIn(2020, 2020)).toEqual({ before: null, after: 0 });
    expect(countingAge(1993, 2027)).toBe(35);
  });
});

describe("날수와 다음 생일", () => {
  it("태어난 날이 1일째다", () => {
    expect(dayOfLife(d("2026-12-25"), d("2026-12-25"))).toBe(1);
    // 백일잔치는 태어난 날을 하루로 세어 100일째에 한다.
    expect(dayOfLife(d("2026-01-01"), d("2026-04-10"))).toBe(100);
    // 1900년대의 하루 수는 윤년 여덟 번을 넣어 손으로 셌다. 33년 = 365 × 33 + 8.
    expect(dayOfLife(d("1993-01-01"), d("2026-01-01"))).toBe(365 * 33 + 8 + 1);
  });

  it("오늘이 생일이면 남은 날이 0 이다", () => {
    expect(nextBirthday(d("1993-12-25"), d("2026-12-25"))).toEqual({ date: d("2026-12-25"), days: 0, age: 33 });
  });

  it("해를 넘기는 생일과 2월 29일생의 평년 생일을 센다", () => {
    expect(nextBirthday(d("1993-01-01"), d("2026-12-25"))).toEqual({ date: d("2027-01-01"), days: 7, age: 34 });
    expect(nextBirthday(d("2000-02-29"), d("2026-12-25"))).toEqual({ date: d("2027-03-01"), days: 66, age: 27 });
    expect(nextBirthday(d("2000-02-29"), d("2027-12-25"))).toEqual({ date: d("2028-02-29"), days: 66, age: 28 });
  });

  it("한국 날짜는 UTC 15시에 넘어간다", () => {
    expect(civilDateAt(new Date("2026-12-31T14:59:59Z"), 540)).toEqual(d("2026-12-31"));
    expect(civilDateAt(new Date("2026-12-31T15:00:00Z"), 540)).toEqual(d("2027-01-01"));
  });

  it("요일과 없는 날짜를 가린다", () => {
    expect(weekdayOf(d("2027-02-07"))).toBe(0);
    expect(weekdayOf(d("1941-01-27"))).toBe(1);
    expect(isCivilDate(d("1993-02-29"))).toBe(false);
    expect(isCivilDate(d("1992-02-29"))).toBe(true);
    expect(isCivilDate({ year: 1993, month: 13, day: 1 })).toBe(false);
    expect(isCivilDate({ year: 1993, month: 4, day: 31 })).toBe(false);
  });
});

describe("한국에서 지나는 해", () => {
  it("2002년생까지는 1·2월생이 한 해 먼저 입학하고 2003년생부터 함께 입학한다", () => {
    expect(koreanSchoolEntry(1993)).toEqual({ year: 2000, earlyMonths: 2, known: true });
    expect(koreanSchoolEntry(2002)).toEqual({ year: 2009, earlyMonths: 2, known: true });
    expect(koreanSchoolEntry(2003)).toEqual({ year: 2010, earlyMonths: 0, known: true });
  });

  it("학년이 4월에 시작하던 1955년생까지는 3월생도 먼저 입학하고 1944년생까지는 정하지 않는다", () => {
    expect(koreanSchoolEntry(1956).earlyMonths).toBe(2);
    expect(koreanSchoolEntry(1955)).toEqual({ year: 1962, earlyMonths: 3, known: true });
    expect(koreanSchoolEntry(1945).known).toBe(true);
    expect(koreanSchoolEntry(1944)).toEqual({ year: 1951, earlyMonths: 0, known: false });
  });

  it("1993년생까지 만 20세, 1994년생부터 만 19세에 성년이 된다", () => {
    expect(koreanAdulthood(1993)).toEqual({ year: 2013, age: 20 });
    expect(koreanAdulthood(1994)).toEqual({ year: 2013, age: 19 });
  });

  it("환갑은 태어난 해의 간지가 돌아오는 해이고 칠순·팔순·백 살은 세는나이다", () => {
    expect(koreanFeasts(1967)).toEqual({ hwangap: 2027, chilsun: 2036, palsun: 2046, misu: 2054, hundred: 2066 });
    expect(countingAge(1941, koreanFeasts(1941).misu)).toBe(88);
    expect(countingAge(1958, koreanFeasts(1958).chilsun)).toBe(70);
    expect(countingAge(1948, koreanFeasts(1948).palsun)).toBe(80);
    expect(countingAge(1928, koreanFeasts(1928).hundred)).toBe(100);
  });

  it("국민연금을 받기 시작하는 나이는 국민연금공단 표의 구간과 같다", () => {
    const bands: readonly (readonly [number, number, number])[] = [
      [1941, 1952, 60], [1953, 1956, 61], [1957, 1960, 62], [1961, 1964, 63], [1965, 1968, 64], [1969, 2020, 65],
    ];
    for (const [from, to, age] of bands) {
      for (let year = from; year <= to; year += 1) expect(koreanPensionAge(year), String(year)).toBe(age);
    }
  });
});
