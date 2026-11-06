import { computeSaju, julianDayNumber } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";

const FIXED_NOW = REFERENCE_TIME_2026_09_06;

// 엔진 상수를 가져오면 식과 표가 같은 출처가 되어 서로를 확인하지 못한다. 천간·지지는 여기서 따로 적는다.
const STEMS = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
const BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];

/** ADR-0005 의 일진 식이다. 순번 0 이 갑자이고 천간은 순번 mod 10, 지지는 순번 mod 12 다. */
function dayGanzhiByFormula(year: number, month: number, day: number): { index: number; name: string } {
  const index = (((julianDayNumber(year, month, day) + 49) % 60) + 60) % 60;
  return { index, name: `${STEMS[index % 10]}${BRANCHES[index % 12]}` };
}

// 계획 단계에서 만세력 순서로 손계산한 표다. 2026-10-12 가 기미(55)이고 하루에 순번 하나씩 오른다.
const HAND_TABLE: ReadonlyArray<readonly [string, number, string]> = [
  ["2026-10-12", 55, "기미"],
  ["2026-10-13", 56, "경신"],
  ["2026-10-14", 57, "신유"],
  ["2026-10-15", 58, "임술"],
  ["2026-10-16", 59, "계해"],
  ["2026-10-17", 0, "갑자"],
  ["2026-10-18", 1, "을축"],
  ["2026-10-19", 2, "병인"],
  ["2026-10-20", 3, "정묘"],
  ["2026-10-21", 4, "무진"],
  ["2026-10-22", 5, "기사"],
  ["2026-10-23", 6, "경오"],
  ["2026-10-24", 7, "신미"],
  ["2026-10-25", 8, "임신"],
];

const parts = (date: string) => date.split("-").map(Number) as [number, number, number];

const sajuDayName = (date: string) => {
  const { stem, branch } = computeSaju({ date, time: "12:00" }, FIXED_NOW).raw.day;
  return `${stem}${branch}`;
};

describe("일진 대조: 기존 사주 모듈의 일주와 ADR-0005 식", () => {
  it("2026-10-12 부터 2026-10-25 까지 열네 날 가운데 기존 사주 모듈의 일주가 ADR 식의 간지와 다른 날은 없다", () => {
    const mismatches = HAND_TABLE.map(([date]) => date).filter(
      (date) => sajuDayName(date) !== dayGanzhiByFormula(...parts(date)).name,
    );

    expect(mismatches).toEqual([]);
  });

  it("2026-10-12 부터 2026-10-25 까지 열네 날의 ADR 식 순번과 간지가 손계산표와 같다", () => {
    const fromFormula = HAND_TABLE.map(([date]) => {
      const { index, name } = dayGanzhiByFormula(...parts(date));
      return [date, index, name];
    });

    expect(fromFormula).toEqual(HAND_TABLE.map((row) => [...row]));
  });

  it("2000-01-01 은 순번 54 무오일이다", () => {
    expect(dayGanzhiByFormula(2000, 1, 1)).toEqual({ index: 54, name: "무오" });
  });
});
