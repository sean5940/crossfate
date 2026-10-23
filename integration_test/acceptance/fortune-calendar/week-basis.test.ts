// @vitest-environment node
/**
 * 이번 주 근거 값(7일 일진·관계·개인 주 수·세운)이 손계산 기대값 표와 같은지 본다. TC-fortune-calendar-002.
 * 순수 함수만 부르므로 Key·문구 대조와 서버 모듈 대체가 없다. 기대값은 support/dates.ts 의 표다.
 */

import { describe, expect, it } from "vitest";

import { dayPillar, personalWeekNumber, yearPillar } from "@/server/fortune-calendar/calendar-math";
import { kstWeekKey } from "@/server/fortune-calendar/kst-period";
import { computeWeeklyBasis } from "@/server/fortune-calendar/weekly-basis";

import { DAY_PILLAR_INDEX_2000_01_01, DAY_TABLE, PAIR_X_WEEKS, YEAR_PILLAR_INDEX, kstAt, ymdAddDays } from "./support/dates";
import { PAIR_X, birthOf } from "./support/pairs";

describe("이번 주 근거 값", () => {
  it("TC-fortune-calendar-002 이번 주 근거 값이 그 주 7일 일진과 두 사람 개인 주 수의 기대값 표와 같다", () => {
    const first = computeWeeklyBasis(PAIR_X.pair, kstWeekKey(kstAt("2026-10-14")));
    const second = computeWeeklyBasis(PAIR_X.pair, kstWeekKey(kstAt("2026-10-21")));

    expect(first.days.map((day) => day.date)).toEqual(DAY_TABLE.map((row) => row.date));
    expect(first.days.map((day) => day.pillar.index)).toEqual(DAY_TABLE.map((row) => row.index));
    expect(first.days.map((day) => [day.pillar.stem, day.pillar.branch])).toEqual(DAY_TABLE.map((row) => [row.index % 10, row.index % 12]));
    expect(first.days.map((day) => day.relationA)).toEqual(DAY_TABLE.map((row) => row.relationA));
    expect(first.days.map((day) => day.relationB)).toEqual(DAY_TABLE.map((row) => row.relationB));
    const firstFacts = PAIR_X_WEEKS["2026-10-12"]!;
    expect({
      dominantA: first.dominantA,
      dominantB: first.dominantB,
      bestDay: first.bestDay,
      personalWeekA: first.personalWeekA,
      personalWeekB: first.personalWeekB,
    }).toEqual({
      dominantA: firstFacts.dominantA,
      dominantB: firstFacts.dominantB,
      bestDay: firstFacts.bestDay,
      personalWeekA: firstFacts.personalWeekA,
      personalWeekB: firstFacts.personalWeekB,
    });

    const secondFacts = PAIR_X_WEEKS["2026-10-19"]!;
    const secondDates = Array.from({ length: 7 }, (_, offset) => ymdAddDays("2026-10-19", offset));
    expect(second.days.map((day) => day.date)).toEqual(secondDates);
    expect(second.days.map((day) => day.pillar.index)).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect({
      dominantA: second.dominantA,
      dominantB: second.dominantB,
      bestDay: second.bestDay,
      personalWeekA: second.personalWeekA,
      personalWeekB: second.personalWeekB,
    }).toEqual({
      dominantA: secondFacts.dominantA,
      dominantB: secondFacts.dominantB,
      bestDay: secondFacts.bestDay,
      personalWeekA: secondFacts.personalWeekA,
      personalWeekB: secondFacts.personalWeekB,
    });

    // 해 경계 주의 개인 주 수
    const boundaryWeeks = ["2026-12-28", "2027-01-04"] as const;
    const personalWeeks = boundaryWeeks.map((week) => [
      personalWeekNumber(birthOf("1995-03-04"), week),
      personalWeekNumber(birthOf("1997-11-28"), week),
    ]);
    expect(personalWeeks).toEqual(boundaryWeeks.map((week) => [PAIR_X_WEEKS[week]!.personalWeekA, PAIR_X_WEEKS[week]!.personalWeekB]));

    expect(dayPillar("2000-01-01").index).toBe(DAY_PILLAR_INDEX_2000_01_01);
    expect([2026, 2027, 2028].map((year) => yearPillar(year).index)).toEqual([2026, 2027, 2028].map((year) => YEAR_PILLAR_INDEX[year]));
  });
});
