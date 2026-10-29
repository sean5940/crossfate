import { describe, expect, it } from "vitest";

import type { Stem } from "./calendar-math";
import { nextWeekKey } from "./kst-period";
import type { FortunePair } from "./person-source";
import { computeWeeklyBasis } from "./weekly-basis";
import { buildDateCourse, weeklyDeepSections, weeklyLine } from "./weekly-content";
import { DATE_COURSE_ACTIVITIES, DATE_COURSE_PLACE_KINDS, WEEKLY_LINE_POOLS } from "./weekly-dictionary";

/** 인수 테스트 픽스처 PAIR_X 와 같은 두 사람이다. a 는 1995-03-04 일간 갑, b 는 1997-11-28 일간 정이다. */
const PAIR_X: FortunePair = {
  a: { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 },
  b: { birth: { year: 1997, month: 11, day: 28 }, dayMaster: 3 },
};

const WEEK_1 = "2026-10-12";
const WEEK_2 = "2026-10-19";

/** 일간이 서로 다른 열 짝이다. 생일은 짝마다 40일씩 어긋나게 둔다. */
function spreadPairs(): FortunePair[] {
  return Array.from({ length: 10 }, (_, i) => ({
    a: { birth: { year: 1990 + i, month: 1 + (i % 12), day: 1 + i }, dayMaster: i as Stem },
    b: { birth: { year: 1992 + i, month: 6, day: 15 + i }, dayMaster: ((i + 3) % 10) as Stem },
  }));
}

describe("이번 주 한 줄 운세", () => {
  it("짝과 주가 정해지면 판 번호가 0인 주에는 첫째 판에서 35를 판 길이로 나눈 나머지 번째 문장을 고른다", () => {
    const [pool] = WEEKLY_LINE_POOLS;

    expect(weeklyLine(computeWeeklyBasis(PAIR_X, WEEK_1))).toBe(pool[35 % pool.length]);
  });

  it("판 번호가 1인 주에는 둘째 판에서 927을 판 길이로 나눈 나머지 번째 문장을 고른다", () => {
    const pool = WEEKLY_LINE_POOLS[1];

    expect(weeklyLine(computeWeeklyBasis(PAIR_X, WEEK_2))).toBe(pool[927 % pool.length]);
  });

  it("짝 열한 쌍 모두 스무 주를 이어 보아도 연속한 두 주의 한 줄이 같지 않다", () => {
    for (const pair of [PAIR_X, ...spreadPairs()]) {
      let week = WEEK_1;
      let previous = weeklyLine(computeWeeklyBasis(pair, week));
      for (let i = 0; i < 19; i += 1) {
        week = nextWeekKey(week);
        const current = weeklyLine(computeWeeklyBasis(pair, week));
        expect(current).not.toBe(previous);
        previous = current;
      }
    }
  });
});

describe("데이트 코스", () => {
  it("짝 X 의 2026-10-12 주에는 토요일 오후와 나무 오행 둘째 장소와 그 장소의 첫째 활동을 고른다", () => {
    const placeKind = DATE_COURSE_PLACE_KINDS.wood[1];

    expect(buildDateCourse(computeWeeklyBasis(PAIR_X, WEEK_1))).toEqual({
      timeSlot: "토요일 오후",
      placeKind,
      activity: DATE_COURSE_ACTIVITIES[placeKind]?.[0],
      text: `토요일 오후 · ${placeKind} · ${DATE_COURSE_ACTIVITIES[placeKind]?.[0]}`,
    });
  });
});

describe("이번 주 상세 풀이", () => {
  it("상세 풀이 글과 데이트 코스와 로또 다섯 줄이 모두 채워진다", () => {
    const sections = weeklyDeepSections(PAIR_X, "m-fc-x", WEEK_1);

    expect(sections.reading.length).toBeGreaterThan(0);
    expect(sections.dateCourse.text.length).toBeGreaterThan(0);
    expect(sections.lotto).toHaveLength(5);
  });

  it("상세 풀이 글에 무료 한 줄 운세 문장이 그대로 들어 있지 않다", () => {
    const { reading } = weeklyDeepSections(PAIR_X, "m-fc-x", WEEK_1);

    expect(WEEKLY_LINE_POOLS.flat().filter((line) => reading.includes(line))).toEqual([]);
  });

  it("상세 풀이 글에 좋은 날 요일 이름이 들어간다", () => {
    const { reading } = weeklyDeepSections(PAIR_X, "m-fc-x", WEEK_1);

    expect(reading).toContain("토요일이에요");
    expect(reading).not.toContain("<요일>");
  });

  it("같은 입력으로 두 번 부르면 같은 결과가 나온다", () => {
    expect(weeklyDeepSections(PAIR_X, "m-fc-x", WEEK_1)).toEqual(weeklyDeepSections(PAIR_X, "m-fc-x", WEEK_1));
  });
});
