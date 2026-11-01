// @vitest-environment node
/**
 * 같은 짝이 연속한 두 주에 같은 한 줄 운세를 보는 경우를 센다 (순수 함수만 부르므로 Key·문구 대조는 없다).
 * 세기 함수 `countRepeats` 는 이 파일 안에 있고 결과를 `연속 주 같은 한 줄 운세: <n> / 비교 <m>` 한 줄로 출력한다.
 * 대조군 둘은 사전 길이와 판 안 순번 식에 기대지 않는 시험용 `pick` 이라 기대값이 n = m 과 n = 17 로 정해진다.
 */

import { describe, expect, it } from "vitest";

import { kstWeekKey, weekOrdinal } from "@/server/fortune-calendar/kst-period";
import type { FortunePair } from "@/server/fortune-calendar/person-source";
import { computeWeeklyBasis } from "@/server/fortune-calendar/weekly-basis";
import { WEEKLY_LINE_POOLS } from "@/server/fortune-calendar/weekly-dictionary";
import { weeklyLine } from "@/server/fortune-calendar/weekly-content";

import { weeksThrough } from "./support/b09-weeks";
import { julianDayNumber, kstAt, weekdayOf, ymdAddDays } from "./support/dates";
import { FIXTURE_PAIRS } from "./support/pairs";

const START_WEEK = "2026-01-05";
const END_AT = kstAt("2035-12-31");
const CONTROL = "__control__";

type Pick = (pair: FortunePair, week: string) => string;

interface RepeatCount {
  repeats: number;
  compared: number;
}

function countRepeats(weeks: readonly string[], pick: Pick): RepeatCount {
  let repeats = 0;
  let compared = 0;
  for (const { pair } of FIXTURE_PAIRS) {
    let previous: string | null = null;
    for (const week of weeks) {
      const current = pick(pair, week);
      if (previous !== null) {
        compared += 1;
        if (current === previous) repeats += 1;
      }
      previous = current;
    }
  }
  return { repeats, compared };
}

const measured: Pick = (pair, week) => weeklyLine(computeWeeklyBasis(pair, week));

/** 2035-12-31 이 든 주의 월요일이다. nextWeekKey 와 따로 UTC 정수 산술로 구한다. */
function independentWeekCount(): { count: number; lastWeek: string } {
  const endDate = "2035-12-31";
  const lastWeek = ymdAddDays(endDate, -((weekdayOf(endDate) + 6) % 7));
  return { count: (julianDayNumber(lastWeek) - julianDayNumber(START_WEEK)) / 7 + 1, lastWeek };
}

describe("연속 주 한 줄 운세", () => {
  it("TC-fortune-calendar-082 같은 짝이 연속한 두 주에 같은 한 줄 운세를 보는 경우 0건을 결정론 시험이 보고한다", () => {
    const [poolA, poolB] = WEEKLY_LINE_POOLS;
    expect(poolA.length, "판 0").toBeGreaterThan(0);
    expect(poolB.length, "판 1").toBeGreaterThan(0);
    expect(poolA.filter((line) => poolB.includes(line)), "두 판의 교집합").toEqual([]);
    expect([...poolA, ...poolB].includes(CONTROL), "대조 문자열이 판에 없다").toBe(false);

    const expected = independentWeekCount();
    const weeks = weeksThrough(START_WEEK, kstWeekKey(END_AT));
    expect(weeks, "주 목록").toHaveLength(expected.count);
    expect(weeks.at(-1)).toBe(expected.lastWeek);
    const total = 17 * (weeks.length - 1);

    const allSame = countRepeats(weeks, () => CONTROL);
    expect(allSame, "대조군 가").toEqual({ repeats: total, compared: total });
    const yearBoundaryOnly = countRepeats(weeks, (pair, week) => (week === "2026-12-28" || week === "2027-01-04" ? CONTROL : measured(pair, week)));
    expect(yearBoundaryOnly.repeats, "대조군 나").toBe(17);

    const result = countRepeats(weeks, measured);
    console.info(`연속 주 같은 한 줄 운세: ${result.repeats} / 비교 ${result.compared}`);
    expect(result.compared, "비교 수").toBe(total);
    expect(result.repeats, "연속 주 같은 한 줄 운세").toBe(0);

    const outsidePool: string[] = [];
    for (const { pair } of FIXTURE_PAIRS) {
      for (const week of weeks) {
        if (!WEEKLY_LINE_POOLS[weekOrdinal(week) % 2]?.includes(measured(pair, week))) outsidePool.push(week);
      }
    }
    expect(outsidePool.length, "해당 판에 없는 한 줄 운세").toBe(0);
  });
});
