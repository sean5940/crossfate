import { describe, expect, it } from "vitest";
import {
  personalMonthNumber,
  personalWeekNumber,
  personalYearNumber,
  reduceDigits,
  type BirthDate,
} from "./calendar-math";

const BIRTH_A: BirthDate = { year: 1995, month: 3, day: 4 };
const BIRTH_B: BirthDate = { year: 1997, month: 11, day: 28 };

describe("reduceDigits: 한 자리가 될 때까지 자릿수를 더한다", () => {
  it.each([
    [1, 1],
    [9, 9],
    [10, 1],
    [18, 9],
    [29, 2],
    [99, 9],
  ])("%i 는 %i 가 된다", (input, expected) => {
    expect(reduceDigits(input)).toBe(expected);
  });

  it("마스터 수 11 과 22 도 두지 않고 2 와 4 로 줄인다", () => {
    expect([11, 22].map(reduceDigits)).toEqual([2, 4]);
  });

  it.each([0, -3, 1.5])("%s 는 1 미만이거나 정수가 아니라 범위 오류를 던진다", (input) => {
    expect(() => reduceDigits(input)).toThrow(RangeError);
  });
});

describe("personalYearNumber: 생월·생일·해의 자릿수 합", () => {
  it("1995-03-04 의 개인년은 2026 에 8 이고 2027 에 9 다", () => {
    expect([2026, 2027].map((year) => personalYearNumber(BIRTH_A, year))).toEqual([8, 9]);
  });

  it("1997-11-28 의 개인년은 2026 에 4 이고 2027 에 5 다", () => {
    expect([2026, 2027].map((year) => personalYearNumber(BIRTH_B, year))).toEqual([4, 5]);
  });
});

describe("personalWeekNumber: 월요일의 해를 개인년으로 쓴다", () => {
  const WEEKS = ["2026-10-12", "2026-10-19", "2026-12-28", "2027-01-04"];

  it("1995-03-04 는 네 주에서 4·5·6·1 이다", () => {
    expect(WEEKS.map((week) => personalWeekNumber(BIRTH_A, week))).toEqual([4, 5, 6, 1]);
  });

  it("1997-11-28 은 같은 네 주에서 9·1·2·6 이다", () => {
    expect(WEEKS.map((week) => personalWeekNumber(BIRTH_B, week))).toEqual([9, 1, 2, 6]);
  });

  it("1월 1일이 월요일인 2024-01-01 주는 그해 첫 주로 센다", () => {
    expect(personalWeekNumber(BIRTH_A, "2024-01-01")).toBe(7);
  });

  it("윤년 2024-03-04 주는 2월 29일까지 센 일차로 열 번째 주다", () => {
    expect(personalWeekNumber(BIRTH_A, "2024-03-04")).toBe(7);
  });

  it("윤년 2024-12-30 주는 53번째 주다", () => {
    expect(personalWeekNumber(BIRTH_A, "2024-12-30")).toBe(5);
  });
});

describe("personalMonthNumber: 개인년에 달을 더해 줄인다", () => {
  it("1995-03-04 의 2026년 10월은 8 에 10 을 더한 18 에서 9 다", () => {
    expect(personalMonthNumber(BIRTH_A, 2026, 10)).toBe(9);
  });

  it("1995-03-04 의 2026년 12월은 8 에 12 를 더한 20 에서 2 다", () => {
    expect(personalMonthNumber(BIRTH_A, 2026, 12)).toBe(2);
  });
});
