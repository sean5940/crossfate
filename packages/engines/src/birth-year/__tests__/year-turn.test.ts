/**
 * 설날과 입춘을 홍콩천문대의 「Gregorian-Lunar Calendar Conversion Table」과 견준다.
 * 원문: https://www.hko.gov.hk/en/gts/time/calendar/text/files/T1993e.txt (해마다 한 파일, 2026-12-25 에 받음)
 *
 * 홍콩은 우리보다 한 시간 늦다. 그래서 합삭이나 입춘이 한국 시각 0시와 1시 사이에 들면 한국 날짜가 하루 늦다.
 * 아래 목록에는 그런 해만 적는다. 목록 밖의 해는 두 나라 날짜가 같아야 한다.
 */
import { describe, expect, it } from "vitest";

import { ipchunOnOldKoreanClock, lunarDayInSolar, signYearsOf, yearTurn } from "../index";

const HKO_FIRST = 1930;
const HKO_NEW_YEAR = `
0130 0217 0206 0126 0214 0204 0124 0211 0131 0219 0208
0127 0215 0205 0125 0213 0202 0122 0210 0129 0217
0206 0127 0214 0203 0124 0212 0131 0218 0208 0128
0215 0205 0125 0213 0202 0121 0209 0130 0217 0206
0127 0215 0203 0123 0211 0131 0218 0207 0128 0216
0205 0125 0213 0202 0220 0209 0129 0217 0206 0127
0215 0204 0123 0210 0131 0219 0207 0128 0216 0205
0124 0212 0201 0122 0209 0129 0218 0207 0126 0214
0203 0123 0210 0131 0219 0208 0128 0216 0205 0125
0212 0201 0122 0210 0129 0217 0206 0126`
  .trim()
  .split(/\s+/);
const HKO_IPCHUN = `
0204 0205 0205 0204 0204 0205 0205 0204 0204 0205 0205
0204 0204 0205 0205 0204 0204 0204 0205 0204 0204
0204 0205 0204 0204 0204 0205 0204 0204 0204 0205
0204 0204 0204 0205 0204 0204 0204 0205 0204 0204
0204 0205 0204 0204 0204 0205 0204 0204 0204 0205
0204 0204 0204 0204 0204 0204 0204 0204 0204 0204
0204 0204 0204 0204 0204 0204 0204 0204 0204 0204
0204 0204 0204 0204 0204 0204 0204 0204 0204 0204
0204 0204 0204 0204 0204 0204 0203 0204 0204 0204
0203 0204 0204 0204 0203 0204 0204 0204`
  .trim()
  .split(/\s+/);

/** 합삭이 한국 시각 0시와 1시 사이라 설날이 홍콩보다 하루 늦은 해다. */
const KOREAN_NEW_YEAR_A_DAY_LATER = [1944, 1954, 1958, 1966, 1988, 1997, 2027, 2028];
/** 입춘이 한국 시각 0시와 1시 사이라 날짜가 홍콩보다 하루 늦은 해다. */
const KOREAN_IPCHUN_A_DAY_LATER = [1947, 1951, 1984, 2017];

const YEARS = HKO_NEW_YEAR.map((_, index) => HKO_FIRST + index);
const mmdd = ({ month, day }: { month: number; day: number }, shift = 0) => {
  const at = new Date(Date.UTC(2001, month - 1, day + shift));
  return `${String(at.getUTCMonth() + 1).padStart(2, "0")}${String(at.getUTCDate()).padStart(2, "0")}`;
};

describe("띠가 바뀌는 날", () => {
  it("1930~2028년 설날이 홍콩천문대 표와 같고 한 시간 시차로 하루 늦은 해는 여덟 해뿐이다", () => {
    expect(YEARS).toHaveLength(99);
    for (const [index, year] of YEARS.entries()) {
      const { newYear } = yearTurn(year);
      const later = KOREAN_NEW_YEAR_A_DAY_LATER.includes(year);
      expect(newYear.year).toBe(year);
      expect(mmdd(newYear, later ? -1 : 0), `${year}년 설날`).toBe(HKO_NEW_YEAR[index]);
    }
  });

  it("중국 달력으로 물으면 하루 늦던 해도 홍콩천문대 표와 같다", () => {
    for (const year of [1988, 1997, 2027, 2028]) {
      expect(mmdd(yearTurn(year, "chinese").newYear), `${year}년 춘절`).toBe(HKO_NEW_YEAR[year - HKO_FIRST]);
    }
  });

  it("1930~2028년 입춘 날짜가 홍콩천문대 표와 같고 하루 늦은 네 해는 한국 시각이 0시대다", () => {
    for (const [index, year] of YEARS.entries()) {
      const { ipchun } = yearTurn(year);
      const later = KOREAN_IPCHUN_A_DAY_LATER.includes(year);
      expect(mmdd(ipchun.date, later ? -1 : 0), `${year}년 입춘`).toBe(HKO_IPCHUN[index]);
      expect(ipchun.hour === 0, `${year}년 입춘 시각 ${ipchun.hour}시`).toBe(later);
    }
  });

  it("2027년까지는 한국천문연구원 표를 쓰고 2028년은 계산값임을 밝힌다", () => {
    expect(YEARS.filter((year) => yearTurn(year).ipchun.basis === "computed")).toEqual([2028]);
  });

  it("앞뒤 해의 간지를 함께 준다", () => {
    const { ganji, previousGanji } = yearTurn(1993);
    expect([previousGanji.label, ganji.label]).toEqual(["임신", "계유"]);
  });

  it("2027년과 2028년 추석은 9월 15일과 10월 3일이다", () => {
    expect(lunarDayInSolar(2027, 8, 15)).toEqual({ year: 2027, month: 9, day: 15 });
    expect(lunarDayInSolar(2028, 8, 15)).toEqual({ year: 2028, month: 10, day: 3 });
  });
});

describe("옛 표준시의 입춘 시각", () => {
  it("표준시가 30분 늦던 1955~1961년에만 그때 시계를 함께 준다", () => {
    const shifted = YEARS.filter((year) => ipchunOnOldKoreanClock(yearTurn(year).ipchun) !== null);
    expect(shifted).toEqual([1955, 1956, 1957, 1958, 1959, 1960, 1961]);
    expect(yearTurn(1958).ipchun).toMatchObject({ hour: 16, minute: 49 });
    expect(ipchunOnOldKoreanClock(yearTurn(1958).ipchun)).toEqual({ hour: 16, minute: 19 });
  });
});

describe("생일의 띠", () => {
  const signs = (year: number, month: number, day: number) => signYearsOf({ year, month, day }, yearTurn(year));

  it("설날 전날까지는 앞 해의 띠이고 설날부터 그해의 띠다", () => {
    expect(signs(1993, 1, 22)).toEqual({ byNewYear: 1992, byIpchun: 1992, ipchunDay: false });
    expect(signs(1993, 1, 23)).toEqual({ byNewYear: 1993, byIpchun: 1992, ipchunDay: false });
    expect(signs(1993, 2, 5)).toEqual({ byNewYear: 1993, byIpchun: 1993, ipchunDay: false });
  });

  it("입춘이 설날보다 이른 해는 사주의 띠가 먼저 바뀐다", () => {
    expect(signs(1962, 2, 3)).toEqual({ byNewYear: 1961, byIpchun: 1961, ipchunDay: false });
    expect(signs(1962, 2, 4)).toEqual({ byNewYear: 1961, byIpchun: 1962, ipchunDay: true });
    expect(signs(1999, 2, 10)).toEqual({ byNewYear: 1998, byIpchun: 1999, ipchunDay: false });
  });
});
