import { describe, expect, it } from "vitest";

import { birthdayAnswer, type BirthdayAnswer } from "../answer";
import { branchOfYear, readTurn, ribbonOf, type TurnRow } from "../turns";

const TODAY = { year: 2026, month: 12, day: 25 };
const [MONKEY, ROOSTER, HORSE, GOAT, TIGER, OX] = [8, 9, 6, 7, 2, 1];

/** 설날과 입춘은 한국천문연구원 표에서 손으로 옮겼다. */
const Y1993: TurnRow = [1993, 1, 23, 2, 4, 4, 37];
const Y2027: TurnRow = [2027, 2, 7, 2, 4, 10, 46];
const Y1986: TurnRow = [1986, 2, 9, 2, 4, 11, 12];
const Y2024: TurnRow = [2024, 2, 10, 2, 4, 17, 27];

function answerOf(year: number, month: number, day: number, row: TurnRow, today = TODAY): BirthdayAnswer {
  const answer = birthdayAnswer({ year, month, day }, readTurn(row), today);
  if (typeof answer === "string") throw new Error(answer);
  return answer;
}

describe("고른 생일의 답", () => {
  it("1993년 1월 28일생은 설날 뒤 입춘 전이라 닭띠이고 사주로는 원숭이띠다", () => {
    const answer = answerOf(1993, 1, 28, Y1993);
    expect(answer).toMatchObject({ age: 33, counting: 34, beforeNewYear: false, hwangapYear: 2053, isBirthday: false });
    expect(answer.signs).toEqual({ common: ROOSTER, saju: MONKEY, ipchunDay: false });
    expect(answer.next).toEqual({ date: { year: 2027, month: 1, day: 28 }, weekday: 4, days: 34, age: 34 });
  });

  it("설날 전날까지는 앞 해의 띠이고 설날부터 그해의 띠다", () => {
    expect(answerOf(1993, 1, 22, Y1993)).toMatchObject({ beforeNewYear: true, signs: { common: MONKEY } });
    expect(answerOf(1993, 1, 23, Y1993)).toMatchObject({ beforeNewYear: false, signs: { common: ROOSTER } });
  });

  it("입춘이 설날보다 이른 해에는 사주 띠가 먼저 바뀐다", () => {
    expect(answerOf(1986, 2, 5, Y1986).signs).toEqual({ common: OX, saju: TIGER, ipchunDay: false });
    expect(answerOf(1986, 2, 9, Y1986).signs).toEqual({ common: TIGER, saju: TIGER, ipchunDay: false });
  });

  it("입춘날에 태어났으면 시각에 따라 갈린다고 알린다", () => {
    expect(answerOf(1993, 2, 4, Y1993).signs.ipchunDay).toBe(true);
    expect(answerOf(1993, 2, 3, Y1993).signs.ipchunDay).toBe(false);
  });

  it("생일 전날·당일·다음 날에 만 나이가 바뀐다", () => {
    const on = (day: number) => answerOf(1993, 12, 25, Y1993, { year: 2026, month: 12, day });
    expect(on(24)).toMatchObject({ age: 32, isBirthday: false, next: { days: 1, age: 33 } });
    expect(on(25)).toMatchObject({ age: 33, isBirthday: true, next: { days: 365, age: 34 } });
    expect(on(26)).toMatchObject({ age: 33, isBirthday: false, next: { days: 364, age: 34 } });
  });

  it("새해가 되면 세는나이만 한 살 는다", () => {
    expect(answerOf(1993, 1, 28, Y1993, { year: 2026, month: 12, day: 31 })).toMatchObject({ age: 33, counting: 34 });
    expect(answerOf(1993, 1, 28, Y1993, { year: 2027, month: 1, day: 1 })).toMatchObject({ age: 33, counting: 35 });
  });

  it("없는 날과 오지 않은 날은 답 대신 까닭을 준다", () => {
    expect(birthdayAnswer({ year: 1993, month: 2, day: 29 }, readTurn(Y1993), TODAY)).toBe("no_date");
    expect(birthdayAnswer({ year: 2024, month: 2, day: 29 }, readTurn(Y2024), TODAY)).toMatchObject({ age: 2 });
    expect(birthdayAnswer({ year: 2026, month: 12, day: 26 }, readTurn([2026, 2, 17, 2, 4, 5, 2]), TODAY)).toBe("future");
  });
});

describe("날짜 띠", () => {
  it("2027년은 입춘이 설날보다 앞에 오고 두 주 뒤에서 끝난다", () => {
    const ribbon = ribbonOf(readTurn(Y2027));
    expect(ribbon.ipchunAt).toBeLessThan(ribbon.newYearAt);
    expect(ribbon.end).toEqual({ year: 2027, month: 2, day: 20 });
    // 1월 1일부터 2월 20일까지 51일이고 설날은 37일이 지난 자리다.
    expect(ribbon.newYearAt).toBe(72.55);
    expect(ribbon.ticks.map(({ date }) => date.month)).toEqual([1, 2]);
  });

  it("생일은 그날 칸의 가운데에 놓이고 띠 밖의 날은 자리가 없다", () => {
    const { placeOf, newYearAt } = ribbonOf(readTurn(Y1993));
    expect(placeOf({ year: 1993, month: 1, day: 22 })).toBeLessThan(newYearAt);
    expect(placeOf({ year: 1993, month: 1, day: 23 })).toBeGreaterThan(newYearAt);
    expect(placeOf({ year: 1993, month: 7, day: 1 })).toBeNull();
  });

  it("해의 띠는 2026년이 말, 2027년이 양이다", () => {
    expect([2026, 2027].map(branchOfYear)).toEqual([HORSE, GOAT]);
  });
});
