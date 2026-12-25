import { describe, expect, it } from "vitest";

import { julianDayNumber } from "../julian";
import { jdnToSolar } from "../lunar";
import { computePillars } from "../pillars";
import { SOLAR_TERM_TABLE } from "../solar-term-table.generated";
import { JIE_TERM_ORDER, TERM_NAMES, daysToTerm, sajuYearAt, solarTermIndexAt, termJdn } from "../solarTerms";

function termDate(year: number, idx: number): string {
  const d = jdnToSolar(termJdn(year, idx));
  return `${d.year}-${d.month}-${d.day}`;
}

/**
 * 절기 날짜는 달력에 실려 있어 검산이 된다. 해마다 하루씩 움직이는데,
 * 근사표를 쓰던 때는 이 움직임을 담지 못했다.
 */
describe("절입일", () => {
  it("입춘은 해마다 2월 3일에서 5일 사이에 든다", () => {
    for (let y = 1990; y <= 2030; y += 1) {
      const d = jdnToSolar(termJdn(y, 0));
      expect(d.month, `${y}년 입춘 ${d.month}월`).toBe(2);
      expect(d.day, `${y}년 입춘 ${d.day}일`).toBeGreaterThanOrEqual(3);
      expect(d.day, `${y}년 입춘 ${d.day}일`).toBeLessThanOrEqual(5);
    }
  });

  // 널리 알려진 값들이다. 근사표는 이 차이를 담지 못했다.
  it("알려진 절입일과 맞는다", () => {
    expect(termDate(2024, 0)).toBe("2024-2-4");
    expect(termDate(2023, 0)).toBe("2023-2-4");
    expect(termDate(2021, 0)).toBe("2021-2-3");
    expect(termDate(2025, 0)).toBe("2025-2-3");
  });

  it("입춘 날짜가 해마다 고정이 아니다", () => {
    const days = new Set<number>();
    for (let y = 2015; y <= 2035; y += 1) {
      days.add(jdnToSolar(termJdn(y, 0)).day);
    }
    // 근사표를 쓰면 늘 4일이라 한 가지만 나온다.
    expect(days.size).toBeGreaterThan(1);
  });

  it("열두 절기가 차례로 이어진다", () => {
    for (let i = 0; i < 11; i += 1) {
      expect(termJdn(2024, i + 1), `${i}번째와 다음 절기`).toBeGreaterThan(
        termJdn(2024, i),
      );
    }
  });
});

describe("절기 구간", () => {
  it("입춘 전후로 구간이 갈린다", () => {
    // 2024년 입춘은 2월 4일이다.
    expect(solarTermIndexAt(2024, 2, 3)).toBe(11);
    expect(solarTermIndexAt(2024, 2, 4)).toBe(0);
    expect(solarTermIndexAt(2024, 2, 5)).toBe(0);
  });

  it("입춘 전에 태어나면 사주에서 세는 해가 전해다", () => {
    expect(sajuYearAt(2024, 2, 3)).toBe(2023);
    expect(sajuYearAt(2024, 2, 4)).toBe(2024);
    expect(sajuYearAt(2024, 1, 20)).toBe(2023);
    expect(sajuYearAt(2024, 12, 31)).toBe(2024);
  });

  // 2021년 입춘은 2월 3일이라 4일생도 그해에 든다. 근사표는 이걸 놓쳤다.
  it("입춘이 3일인 해에는 4일생도 그해로 친다", () => {
    expect(sajuYearAt(2021, 2, 3)).toBe(2021);
    expect(sajuYearAt(2021, 2, 2)).toBe(2020);
  });
});

describe("절입일까지의 날수", () => {
  it("순행과 역행의 날수를 합치면 그 구간의 길이다", () => {
    for (const [y, m, d] of [
      [1994, 3, 15],
      [2000, 7, 20],
      [2024, 1, 10],
      [1988, 12, 1],
    ] as Array<[number, number, number]>) {
      const forward = daysToTerm(y, m, d, 1);
      const backward = daysToTerm(y, m, d, -1);
      expect(forward, `${y}-${m}-${d} 순행`).toBeGreaterThan(0);
      expect(backward, `${y}-${m}-${d} 역행`).toBeGreaterThanOrEqual(0);
      // 한 절기 구간은 스무아흐레에서 서른두 날 사이다.
      expect(forward + backward).toBeGreaterThanOrEqual(28);
      expect(forward + backward).toBeLessThanOrEqual(33);
    }
  });

  it("절입일 당일이면 역행 날수가 0이다", () => {
    const d = jdnToSolar(termJdn(2024, 0));
    expect(daysToTerm(d.year, d.month, d.day, -1)).toBe(0);
  });
});

/** 직접 계산한 절기 날짜가 천문연구원 표와 하루 어긋나던 여섯 날이다. */
describe("태어난 시각을 모를 때 쓰는 절입 날짜", () => {
  it("표에 있는 절기 1,296개는 모두 표에 적힌 날부터 바뀐다", () => {
    const wrong = SOLAR_TERM_TABLE.entries.filter(({ year, term, kst }) => {
      const [y, m, d] = kst.slice(0, 10).split("-").map(Number) as [number, number, number];
      const index = JIE_TERM_ORDER.indexOf(term);
      const eve = jdnToSolar(julianDayNumber(y, m, d) - 1);
      return (
        solarTermIndexAt(y, m, d) !== index ||
        solarTermIndexAt(eve.year, eve.month, eve.day) !== (index + 11) % 12 ||
        sajuYearAt(y, m, d) !== year ||
        daysToTerm(y, m, d, -1) !== 0 ||
        daysToTerm(eve.year, eve.month, eve.day, 1) !== 1
      );
    });
    expect(SOLAR_TERM_TABLE.entries).toHaveLength(1296);
    expect(wrong).toEqual([]);
  });

  it("표를 쓰기 전과 월이 달라지는 날은 여섯뿐이다", () => {
    const changed = SOLAR_TERM_TABLE.entries.flatMap(({ kst }) => {
      const [y, m, d] = kst.slice(0, 10).split("-").map(Number) as [number, number, number];
      return [-1, 0, 1].flatMap((shift) => {
        const day = jdnToSolar(julianDayNumber(y, m, d) + shift);
        const [before, after] = [false, true].map((useTable) => solarTermIndexAt(day.year, day.month, day.day, 540, useTable));
        return before === after ? [] : [`${day.year}-${day.month}-${day.day} ${TERM_NAMES[before!]}→${TERM_NAMES[after!]}`];
      });
    });
    expect(changed).toEqual([
      "1939-6-6 입하→망종",
      "1965-11-7 입동→한로",
      "1982-10-8 한로→백로",
      "1991-12-7 입동→대설",
      "2013-4-4 청명→경칩",
      "2023-1-5 소한→대설",
    ]);
  });

  it("그 여섯 날은 시각 없이 넣어도 그날 마지막 분을 넣은 것과 연주·월주가 같다", () => {
    for (const date of ["1939-06-06", "1965-11-07", "1982-10-08", "1991-12-07", "2013-04-04", "2023-01-05"]) {
      // 절기가 든 날은 날짜로 가르면 하루가 모두 바뀐 뒤다. 그래서 23시 59분과 견준다.
      const { year, month } = computePillars({ date, time: "23:59" });
      expect(computePillars({ date }), date).toMatchObject({ year, month });
    }
    expect(computePillars({ date: "2023-01-05" }).month).toBe("임자");
  });

  it("태어난 곳의 시차로 날짜를 내린다", () => {
    // 표의 2008년 경칩은 한국 3월 5일 13시 59분이고 뉴욕 표준시로 3월 4일 23시 59분이다.
    expect(SOLAR_TERM_TABLE.entries.find((e) => e.year === 2008 && e.term === "gyeongchip")?.kst).toBe("2008-03-05T13:59");
    expect(solarTermIndexAt(2008, 3, 4, -300)).toBe(1);
    expect(solarTermIndexAt(2008, 3, 4)).toBe(0);
  });
});
