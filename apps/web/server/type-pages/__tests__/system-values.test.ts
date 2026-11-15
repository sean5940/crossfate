import { describe, expect, it } from "vitest";

import { SYSTEM_VALUE_IDS, systemValuesOf } from "../system-values";
import type { SystemId } from "../system-values";

/** 시작일부터 `count`일 이어서 날짜 문자열을 만든다. UTC 달력이라 시간대와 무관하다. */
function consecutiveDates(start: string, count: number): string[] {
  const first = Date.parse(`${start}T00:00:00Z`);
  return Array.from({ length: count }, (_, index) => new Date(first + index * 86_400_000).toISOString().slice(0, 10));
}

describe("systemValuesOf 요일", () => {
  it("수요일 낮 날짜에 밤 시각을 넣어도 비워도 수요일로 읽는다", () => {
    // 2000-01-05 는 수요일이다.
    expect(systemValuesOf({ date: "2000-01-05", time: "22:00" }).thai).toBe("wed");
    expect(systemValuesOf({ date: "2000-01-05" }).thai).toBe("wed");
  });

  it("일요일부터 이어지는 7일은 일요일부터 토요일 순서로 읽는다", () => {
    const days = consecutiveDates("2000-01-02", 7).map((date) => systemValuesOf({ date }).thai);
    expect(days).toEqual(["sun", "mon", "tue", "wed", "thu", "fri", "sat"]);
  });
});

describe("systemValuesOf 일간", () => {
  it("갑자일로 알려진 2000-01-07 은 갑목으로 읽는다", () => {
    expect(systemValuesOf({ date: "2000-01-07" }).saju).toBe("gap");
  });

  it("이어지는 10일은 표 순서대로 한 칸씩 돌고 열한 번째 날 처음 값으로 돌아온다", () => {
    const stems = consecutiveDates("2000-01-07", 11).map((date) => systemValuesOf({ date }).saju);
    expect(stems).toEqual([...SYSTEM_VALUE_IDS.saju, SYSTEM_VALUE_IDS.saju[0]]);
  });
});

describe("systemValuesOf 별자리와 생명수", () => {
  it("1992년 네 날짜의 태양 별자리를 읽는다", () => {
    expect(systemValuesOf({ date: "1992-02-11" }).western).toBe("aquarius");
    expect(systemValuesOf({ date: "1992-04-10" }).western).toBe("aries");
    expect(systemValuesOf({ date: "1992-08-10" }).western).toBe("leo");
    expect(systemValuesOf({ date: "1992-12-25" }).western).toBe("capricorn");
  });

  it("1992-02-11 은 모든 자릿수의 합 25 를 줄인 생명수 7 로 읽는다", () => {
    expect(systemValuesOf({ date: "1992-02-11" }).numerology).toBe("7");
  });

  it("마스터 수가 나오는 1990-05-05 는 생명수 11 로 읽는다", () => {
    // 1+9+9+0+0+5+0+5 = 29 → 2+9 = 11 에서 멈춘다.
    expect(systemValuesOf({ date: "1990-05-05" }).numerology).toBe("11");
  });
});

describe("systemValuesOf 두 해 전수", () => {
  it("1950·1951 모든 날짜가 표 안의 값이고 체계마다 값이 빠짐없이 나온다", () => {
    const seen: Record<SystemId, Set<string>> = { saju: new Set(), western: new Set(), numerology: new Set(), thai: new Set() };
    const outside: string[] = [];
    for (const date of consecutiveDates("1950-01-01", 730)) {
      const values = systemValuesOf({ date });
      for (const system of Object.keys(seen) as SystemId[]) {
        const value = values[system];
        if (!SYSTEM_VALUE_IDS[system].includes(value)) outside.push(`${date} ${system} ${value}`);
        seen[system].add(value);
      }
    }
    expect(outside).toEqual([]);
    expect(seen.saju.size).toBe(10);
    expect(seen.western.size).toBe(12);
    expect(seen.thai.size).toBe(7);
  });
});
