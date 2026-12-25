import { describe, expect, it } from "vitest";

import { dayGanji, monthGanji } from "../../calendar/ganji";
import { lunarMonthDays, lunarToSolar } from "../../calendar/lunar";
import { ALL_GUA_KEYS, computeTojeongGua, ILJIN_NUMBER, ILJIN_NUMBER_OTHER_BOOK, WOLGEON_NUMBER } from "../tojeong";
import { tojeongTable } from "../tojeong-table";

const table = tojeongTable(2027, { min: 1940, max: 2027 });

const guaKey = (year: number, month: number, day: number, targetYear = 2027) => {
  const result = computeTojeongGua({ calendar: "lunar", birth: { year, month, day, leap: false }, targetYear });
  return result.ok ? result.gua.key : result.error;
};

describe("2027년 토정비결 조견표", () => {
  it("첫 자리 표에 1940~2027년생이 한 번씩 들고 세는나이에 19를 더해 8로 나눈 나머지와 같다", () => {
    expect(table.taeseNumber).toBe(19);
    expect(table.upper.map(({ upper }) => upper)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    for (const { upper, years } of table.upper) {
      expect(years).toHaveLength(11);
      for (const year of years) expect((2027 - year + 1 + 19) % 8 || 8, `${year}년생`).toBe(upper);
    }
    expect(new Set(table.upper.flatMap(({ years }) => years)).size).toBe(88);
  });

  it("둘째 자리 표가 달 크기와 월건수로 센 값과 같다", () => {
    expect(table.months.map(({ middle }) => middle)).toEqual([6, 5, 1, 6, 3, 1, 6, 2, 6, 5, 3, 1]);
    for (const { month, middle, length, wolgeonNumber } of table.months) {
      expect(length).toBe(lunarMonthDays(2027, month, false));
      expect(wolgeonNumber).toBe(WOLGEON_NUMBER[monthGanji(2027, month).label]);
      expect(middle, `음력 ${month}월`).toBe((length + wolgeonNumber) % 6 || 6);
    }
  });

  it("셋째 자리 표의 모든 칸이 날수와 일진수로 센 값과 같다", () => {
    for (const { month, length, days } of table.months) {
      expect(days.map(({ day }) => day)).toEqual(Array.from({ length }, (_, index) => index + 1));
      for (const { day, lower, otherBook } of days) {
        const { label } = dayGanji(lunarToSolar({ year: 2027, month, day, leap: false })!);
        const at = `음력 ${month}월 ${day}일(${label})`;
        expect(lower, at).toBe((day + ILJIN_NUMBER[label]!) % 3 || 3);
        const other = (day + (ILJIN_NUMBER_OTHER_BOOK[label] ?? ILJIN_NUMBER[label]!)) % 3 || 3;
        expect(otherBook, at).toBe(other === lower ? null : other);
      }
    }
  });

  it("세 표에서 찾은 번호가 태어난 해를 바꿔 가며 셈한 번호와 같다", () => {
    for (const { upper, years } of table.upper) {
      for (const year of years) {
        for (const { month, middle, days } of table.months) {
          // 태어난 해의 그 달이 29일이면 30일 출생은 없다.
          for (const { day, lower } of days.slice(0, lunarMonthDays(year, month, false)!)) {
            const found = `${upper}${middle}${lower}`;
            if (guaKey(year, month, day) !== found) expect.fail(`${year}-${month}-${day}: 표 ${found}`);
          }
        }
      }
    }
  });

  it("책마다 셋째 자리가 갈리는 날이 서른이다", () => {
    const split = table.months.flatMap(({ month, days }) =>
      days.flatMap(({ day, lower, otherBook }) => (otherBook === null ? [] : [`${month}/${day} ${lower}>${otherBook}`])),
    );
    expect(table.splitDays).toBe(30);
    expect(split).toEqual([
      "1/1 2>3", "1/2 2>1", "2/12 1>3", "2/22 3>2", "2/23 2>3", "3/2 3>1", "3/3 3>2", "4/13 2>1", "4/23 1>3", "4/24 3>1",
      "5/3 1>2", "5/4 1>3", "6/14 3>2", "6/24 2>1", "6/25 1>2", "7/5 3>1", "7/6 3>2", "8/15 1>3", "8/25 3>2", "8/26 2>3",
      "9/6 1>2", "9/7 1>3", "10/17 3>2", "10/27 2>1", "10/28 1>2", "11/7 2>3", "11/8 2>1", "12/17 3>2", "12/27 2>1", "12/28 1>2",
    ]);
  });

  it("2027년에는 둘째 자리 4가 없어 괘 스물넷이 나오지 않는다", () => {
    expect(table.absentKeys).toHaveLength(24);
    expect(table.absentKeys).toEqual(ALL_GUA_KEYS.filter((key) => key.charAt(1) === "4"));
  });

  it("바깥에서 확인한 보기와 화면의 보기 생일이 맞는다", () => {
    expect(guaKey(1990, 1, 1)).toBe("162");
    expect(guaKey(1990, 1, 1, 2026)).toBe("533");
    expect(guaKey(1988, 3, 15)).toBe("313");
  });
});
