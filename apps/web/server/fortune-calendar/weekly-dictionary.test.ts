import { describe, expect, it } from "vitest";

import { TEN_GOD_GROUP_ORDER } from "./calendar-math";
import {
  DATE_COURSE_ACTIVITIES,
  DATE_COURSE_PLACE_KINDS,
  WEEKLY_LINE_POOLS,
  WEEKLY_READING_BEST_DAY_TEMPLATE,
  WEEKLY_READING_GROUP_PHRASES,
  WEEKLY_READING_NUMBER_LINES,
} from "./weekly-dictionary";

const PLACE_KINDS = Object.values(DATE_COURSE_PLACE_KINDS).flat();

describe("이번 주 한 줄 운세 두 판", () => {
  it("두 판 모두 스물다섯 문장 이상이다", () => {
    expect(WEEKLY_LINE_POOLS[0].length).toBeGreaterThanOrEqual(25);
    expect(WEEKLY_LINE_POOLS[1].length).toBeGreaterThanOrEqual(25);
  });

  it("두 판에 같은 문장이 없다", () => {
    expect(WEEKLY_LINE_POOLS[0].filter((line) => WEEKLY_LINE_POOLS[1].includes(line))).toEqual([]);
  });

  it("한 판 안에서도 같은 문장이 두 번 나오지 않는다", () => {
    for (const pool of WEEKLY_LINE_POOLS) expect(new Set(pool).size).toBe(pool.length);
  });
});

describe("데이트 코스 사전", () => {
  it("장소 종류 열 개가 서로 모두 다르다", () => {
    expect(PLACE_KINDS).toHaveLength(10);
    expect(new Set(PLACE_KINDS).size).toBe(10);
  });

  it("활동 사전의 키가 장소 종류 열 개와 같다", () => {
    expect(Object.keys(DATE_COURSE_ACTIVITIES).sort()).toEqual([...PLACE_KINDS].sort());
  });

  it("장소 종류마다 활동이 셋이고 서른 활동이 서로 모두 다르다", () => {
    const activities = Object.values(DATE_COURSE_ACTIVITIES);

    expect(activities.every((list) => list.length === 3)).toBe(true);
    expect(new Set(activities.flat()).size).toBe(30);
  });
});

describe("이번 주 상세 풀이 틀", () => {
  it("무리 다섯마다 서술부가 하나씩 있다", () => {
    expect(Object.keys(WEEKLY_READING_GROUP_PHRASES).sort()).toEqual([...TEN_GOD_GROUP_ORDER].sort());
    expect(Object.values(WEEKLY_READING_GROUP_PHRASES).every((phrase) => phrase.length > 0)).toBe(true);
  });

  it("합친 개인 주 수 1부터 9까지 문장이 아홉이고 서로 다르다", () => {
    expect(WEEKLY_READING_NUMBER_LINES).toHaveLength(9);
    expect(new Set(WEEKLY_READING_NUMBER_LINES).size).toBe(9);
  });

  it("좋은 날 틀에 요일 자리표시가 한 번 있다", () => {
    expect(WEEKLY_READING_BEST_DAY_TEMPLATE.split("<요일>")).toHaveLength(2);
  });
});
