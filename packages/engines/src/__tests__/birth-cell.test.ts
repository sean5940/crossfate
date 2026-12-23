import { describe, expect, it } from "vitest";

import {
  BIRTH_CELL_COUNT,
  UNREACHABLE_BIRTH_CELLS,
  allBirthCells,
  birthCellOf,
  cellIndexOf,
  computeDdi,
  dateIndexOf,
  ipchunDdiOf,
} from "../index";

describe("태어난 날의 번호", () => {
  it("윤년 달력 차례로 세고 2월 29일도 한 칸을 갖는다", () => {
    expect(dateIndexOf(1, 1)).toBe(0);
    expect(dateIndexOf(2, 28)).toBe(58);
    expect(dateIndexOf(2, 29)).toBe(59);
    expect(dateIndexOf(3, 1)).toBe(60);
    expect(dateIndexOf(12, 31)).toBe(365);
  });

  it.each([
    [0, 1],
    [13, 1],
    [1, 0],
    [2, 30],
    [4, 31],
    [1.5, 1],
    [1, 1.5],
    [Number.NaN, 1],
  ])("달력에 없는 %s월 %s일은 -1 이다", (month, day) => {
    expect(dateIndexOf(month, day)).toBe(-1);
  });
});

describe("칸 번호", () => {
  it("날짜 번호에 12를 곱하고 띠를 더한다", () => {
    expect(cellIndexOf(0, 0)).toBe(0);
    expect(cellIndexOf(59, 4)).toBe(712);
    expect(cellIndexOf(365, 11)).toBe(BIRTH_CELL_COUNT - 1);
  });

  it.each([
    [-1, 0],
    [366, 0],
    [0, -1],
    [0, 12],
    [0.5, 0],
  ])("범위 밖 날짜 번호 %s·띠 %s 는 -1 이다", (dateIndex, ddiBranch) => {
    expect(cellIndexOf(dateIndex, ddiBranch)).toBe(-1);
  });

  it("모든 칸을 번호 순으로 하나씩 낸다", () => {
    const cells = allBirthCells();
    expect(cells).toHaveLength(BIRTH_CELL_COUNT);
    expect(cells.filter((cell, i) => cell.index !== i)).toEqual([]);
    expect(cells.filter((cell) => dateIndexOf(cell.month, cell.day) !== cell.dateIndex)).toEqual([]);
    expect(cells.at(-1)).toEqual({ month: 12, day: 31, dateIndex: 365, ddiBranch: 11, index: 4391 });
  });
});

describe("생일로 칸 찾기", () => {
  it("입춘 전후로 띠가 갈린다", () => {
    // 2024년 입춘은 2월 4일 17시 27분이다.
    expect(birthCellOf({ year: 2024, month: 2, day: 3 })?.ddiBranch).toBe(3);
    expect(birthCellOf({ year: 2024, month: 2, day: 4 }, { hour: 0, minute: 0 })?.ddiBranch).toBe(3);
    expect(birthCellOf({ year: 2024, month: 2, day: 4 }, { hour: 23, minute: 59 })?.ddiBranch).toBe(4);
    expect(birthCellOf({ year: 2024, month: 2, day: 4 })?.ddiBranch, "시각을 모르는 입춘 당일").toBe(4);
  });

  it("1940년 설 앞에 태어난 사람도 칸을 받는다", () => {
    expect(birthCellOf({ year: 1940, month: 1, day: 1 })).toEqual({
      month: 1,
      day: 1,
      dateIndex: 0,
      ddiBranch: 3,
      index: 3,
    });
  });

  it("없는 날과 없는 시각은 null 이다", () => {
    expect(birthCellOf({ year: 2023, month: 2, day: 29 })).toBeNull();
    expect(birthCellOf({ year: 2024, month: 13, day: 1 })).toBeNull();
    expect(birthCellOf({ year: 2024, month: 5, day: 1 }, { hour: 24, minute: 0 })).toBeNull();
    expect(ipchunDdiOf({ year: 2023, month: 2, day: 29 })).toBeNull();
    expect(ipchunDdiOf({ year: 2024, month: 5, day: 1 }, { hour: 1, minute: 60 })).toBeNull();
  });

  it("사주의 입춘 기준 띠와 같은 띠를 낸다", () => {
    const different: string[] = [];
    for (let year = 1941; year <= 2025; year += 1) {
      for (const [month, day] of [[1, 15], [2, 3], [2, 4], [2, 5], [7, 1]] as const) {
        const birth = { year, month, day };
        const result = computeDdi({ birth, targetYear: 2026 });
        const ddi = ipchunDdiOf(birth);
        if (!result.ok || ddi?.branch !== result.ipchun.ddi.branch || ddi.name !== result.ipchun.ddi.name) {
          different.push(`${year}-${month}-${day}`);
        }
      }
    }
    expect(different).toEqual([]);
  });

  it("아무도 들지 않는 칸은 2월 29일의 아홉 띠뿐이다", () => {
    const seen = new Set<number>();
    for (let time = Date.UTC(1940, 0, 1); time < Date.UTC(2026, 0, 1); time += 86_400_000) {
      const at = new Date(time);
      const cell = birthCellOf({ year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() });
      if (cell) seen.add(cell.index);
    }
    const missing = allBirthCells().filter(({ index }) => !seen.has(index)).map(({ index }) => index);
    expect(missing).toEqual(UNREACHABLE_BIRTH_CELLS);
    expect(missing).toHaveLength(9);
  });
});
