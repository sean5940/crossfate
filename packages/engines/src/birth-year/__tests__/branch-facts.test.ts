/** 십이지의 시각·달·방위와 육십갑자 표를 바깥 자료의 값과 견준다. */
import { describe, expect, it } from "vitest";

import { BRANCH_FACTS, nearestSignYears, sixtyGanji, yearGanji } from "../index";

/** 시각은 한국민족문화대백과사전 「12시 100각법」, 달은 「띠」, 방위는 「윤도」 를 손으로 옮긴 값이다. */
const EXPECTED = [
  ["자", 23, 1, 11, 0],
  ["축", 1, 3, 12, 30],
  ["인", 3, 5, 1, 60],
  ["묘", 5, 7, 2, 90],
  ["진", 7, 9, 3, 120],
  ["사", 9, 11, 4, 150],
  ["오", 11, 13, 5, 180],
  ["미", 13, 15, 6, 210],
  ["신", 15, 17, 7, 240],
  ["유", 17, 19, 8, 270],
  ["술", 19, 21, 9, 300],
  ["해", 21, 23, 10, 330],
] as const;

describe("십이지의 시각·달·방위", () => {
  it.each(EXPECTED.map((row, branch) => [branch, ...row] as const))("%i번 %s", (branch, _, startHour, endHour, lunarMonth, degrees) => {
    expect(BRANCH_FACTS[branch]).toEqual({ branch, startHour, endHour, lunarMonth, degrees });
  });
});

describe("육십갑자 표", () => {
  const entries = sixtyGanji(1924);

  it("예순 이름이 한 번씩 나오고 갑자로 시작해 계해로 끝난다", () => {
    expect(entries).toHaveLength(60);
    expect(new Set(entries.map(({ ganji }) => ganji.label)).size).toBe(60);
    expect([entries[0]?.ganji.label, entries[59]?.ganji.label]).toEqual(["갑자", "계해"]);
  });

  it("칸마다 두 해가 그 간지의 해이고 1924~2043년이 한 번씩 나온다", () => {
    for (const { ganji, years } of entries) for (const year of years) expect(yearGanji(year), String(year)).toEqual(ganji);
    expect(entries.flatMap(({ years }) => years).sort((a, b) => a - b)).toEqual(Array.from({ length: 120 }, (_, index) => 1924 + index));
  });

  it("갑자년이 아닌 해로 시작하면 던진다", () => {
    expect(() => sixtyGanji(1925)).toThrow(RangeError);
  });
});

describe("가까운 해 셋", () => {
  it("올해의 띠는 앞뒤 해를 함께 내고 똑같이 멀면 지난 해를 고른다", () => {
    expect(nearestSignYears(6, 2026)).toEqual([2014, 2026, 2038]);
    expect(nearestSignYears(0, 2026)).toEqual([2008, 2020, 2032]);
    expect(nearestSignYears(7, 2026)).toEqual([2015, 2027, 2039]);
  });

  it("열두 띠 모두 그 띠의 해만 낸다", () => {
    for (let branch = 0; branch < 12; branch += 1) {
      const years = nearestSignYears(branch, 2026);
      expect(years).toHaveLength(3);
      for (const year of years) expect(yearGanji(year).branch).toBe(branch);
    }
  });
});
