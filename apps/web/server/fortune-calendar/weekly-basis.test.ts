import { describe, expect, it } from "vitest";
import type { FortunePair } from "./person-source";
import { computeWeeklyBasis } from "./weekly-basis";

/** 일간이 갑(순번 0)인 1995-03-04생과 일간이 정(순번 3)인 1997-11-28생 */
const PAIR: FortunePair = {
  a: { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 },
  b: { birth: { year: 1997, month: 11, day: 28 }, dayMaster: 3 },
};

/** 두 사람 모두 일간 갑이다 */
const SAME_STEM_PAIR: FortunePair = {
  a: PAIR.a,
  b: { birth: { year: 1997, month: 11, day: 28 }, dayMaster: 0 },
};

describe("computeWeeklyBasis: 그 주의 날 기운", () => {
  it("2026-10-12 주를 계산하면 일곱 날이 월요일부터 일요일까지 차례로 나온다", () => {
    const basis = computeWeeklyBasis(PAIR, "2026-10-12");

    expect(basis.days.map((day) => day.date)).toEqual([
      "2026-10-12",
      "2026-10-13",
      "2026-10-14",
      "2026-10-15",
      "2026-10-16",
      "2026-10-17",
      "2026-10-18",
    ]);
  });

  it("2026-10-12 주는 두 사람 모두 resource 가 주된 무리이고 좋은 날은 10월 17일이며 개인 주 수는 4와 9다", () => {
    const basis = computeWeeklyBasis(PAIR, "2026-10-12");

    expect({
      dominantA: basis.dominantA,
      dominantB: basis.dominantB,
      bestDay: basis.bestDay,
      personalWeekA: basis.personalWeekA,
      personalWeekB: basis.personalWeekB,
    }).toEqual({ dominantA: "resource", dominantB: "resource", bestDay: "2026-10-17", personalWeekA: 4, personalWeekB: 9 });
  });

  it("2026-10-19 주는 주된 무리가 a 는 output 이고 b 는 peer 이며 좋은 날은 첫날이고 개인 주 수는 5와 1이다", () => {
    const basis = computeWeeklyBasis(PAIR, "2026-10-19");

    expect({
      dominantA: basis.dominantA,
      dominantB: basis.dominantB,
      bestDay: basis.bestDay,
      personalWeekA: basis.personalWeekA,
      personalWeekB: basis.personalWeekB,
    }).toEqual({ dominantA: "output", dominantB: "peer", bestDay: "2026-10-19", personalWeekA: 5, personalWeekB: 1 });
  });

  it("두 사람의 일간이 같은 주는 날마다 관계가 같고 점수가 같은 날이 여럿이면 가장 이른 날이 좋은 날이다", () => {
    const basis = computeWeeklyBasis(SAME_STEM_PAIR, "2026-10-12");

    expect(basis.days.map((day) => day.relationA)).toEqual(basis.days.map((day) => day.relationB));
    // 10월 15일과 16일이 같은 최고 점수다
    expect(basis.bestDay).toBe("2026-10-15");
  });

  it("무리 셋이 이틀씩 같은 횟수로 나온 주는 목록에서 가장 앞선 무리가 주된 무리다", () => {
    const basis = computeWeeklyBasis(SAME_STEM_PAIR, "2026-10-12");

    // resource·peer·officer 가 각 이틀이다
    expect(basis.dominantA).toBe("resource");
  });
});
