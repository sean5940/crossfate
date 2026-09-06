import { describe, expect, it } from "vitest";

import { hasLeapMonth, jdnToSolar, lunarToSolar, solarToLunar } from "../index";
import { julianDayNumber } from "../../julian";

/**
 * 널리 알려진 대응을 기준으로 삼는다. 설날은 음력 1월 1일이고 추석은
 * 음력 8월 15일이라 달력만 봐도 맞는지 알 수 있다.
 */
describe("양력에서 음력으로", () => {
  it("설날은 음력 1월 1일이다", () => {
    const cases: Array<[number, number, number, number]> = [
      // [양력 연, 월, 일, 음력 연]
      [2024, 2, 10, 2024],
      [2023, 1, 22, 2023],
      [2022, 2, 1, 2022],
      [2021, 2, 12, 2021],
      [2020, 1, 25, 2020],
    ];

    for (const [y, m, d, lunarYear] of cases) {
      const lunar = solarToLunar({ year: y, month: m, day: d });
      expect(
        `${lunar.year}-${lunar.month}-${lunar.day}`,
        `${y}-${m}-${d} 설날`,
      ).toBe(`${lunarYear}-1-1`);
      expect(lunar.leap).toBe(false);
    }
  });

  it("추석은 음력 8월 15일이다", () => {
    const cases: Array<[number, number, number]> = [
      [2024, 9, 17],
      [2023, 9, 29],
      [2022, 9, 10],
      [2021, 9, 21],
      [2020, 10, 1],
    ];

    for (const [y, m, d] of cases) {
      const lunar = solarToLunar({ year: y, month: m, day: d });
      expect(`${lunar.month}-${lunar.day}`, `${y}-${m}-${d} 추석`).toBe("8-15");
    }
  });

  it("부처님 오신 날은 음력 4월 8일이다", () => {
    const cases: Array<[number, number, number]> = [
      [2024, 5, 15],
      [2023, 5, 27],
      [2022, 5, 8],
    ];

    for (const [y, m, d] of cases) {
      const lunar = solarToLunar({ year: y, month: m, day: d });
      expect(`${lunar.month}-${lunar.day}`, `${y}-${m}-${d}`).toBe("4-8");
    }
  });
});

describe("음력에서 양력으로", () => {
  it("설날을 되돌리면 원래 양력이 나온다", () => {
    const cases: Array<[number, number, number, number]> = [
      [2024, 2024, 2, 10],
      [2023, 2023, 1, 22],
      [2022, 2022, 2, 1],
      [2021, 2021, 2, 12],
      [2020, 2020, 1, 25],
    ];

    for (const [lunarYear, y, m, d] of cases) {
      const solar = lunarToSolar({ year: lunarYear, month: 1, day: 1, leap: false });
      expect(
        `${solar.year}-${solar.month}-${solar.day}`,
        `${lunarYear}년 설날`,
      ).toBe(`${y}-${m}-${d}`);
    }
  });

  it("추석을 되돌리면 원래 양력이 나온다", () => {
    const solar = lunarToSolar({ year: 2024, month: 8, day: 15, leap: false });
    expect(`${solar.year}-${solar.month}-${solar.day}`).toBe("2024-9-17");
  });
});

describe("윤달", () => {
  // 2023년에는 윤2월이 있었다. 널리 알려진 사실이라 검산이 된다.
  it("2023년의 윤달은 2월이다", () => {
    expect(hasLeapMonth(2023, 2)).toBe(true);
    expect(hasLeapMonth(2023, 3)).toBe(false);
    expect(hasLeapMonth(2023, 5)).toBe(false);
  });

  it("2020년의 윤달은 4월이다", () => {
    expect(hasLeapMonth(2020, 4)).toBe(true);
    expect(hasLeapMonth(2020, 5)).toBe(false);
  });

  it("윤달이 없는 해에는 어느 달도 윤달이 아니다", () => {
    for (let m = 1; m <= 12; m += 1) {
      expect(hasLeapMonth(2024, m), `2024년 ${m}월`).toBe(false);
    }
  });

  it("윤달과 평달은 다른 양력 날짜로 간다", () => {
    const plain = lunarToSolar({ year: 2023, month: 2, day: 1, leap: false });
    const leap = lunarToSolar({ year: 2023, month: 2, day: 1, leap: true });
    expect(`${plain.month}-${plain.day}`).not.toBe(`${leap.month}-${leap.day}`);
  });
});

describe("되돌리기", () => {
  it("양력에서 음력으로 갔다가 돌아오면 같은 날이다", () => {
    const dates: SolarInput[] = [
      { year: 1994, month: 3, day: 15 },
      { year: 1988, month: 12, day: 1 },
      { year: 2001, month: 6, day: 30 },
      { year: 2023, month: 3, day: 22 },
      { year: 2024, month: 1, day: 1 },
      { year: 2024, month: 12, day: 31 },
      { year: 1978, month: 11, day: 2 },
    ];

    for (const d of dates) {
      const lunar = solarToLunar(d);
      const back = lunarToSolar(lunar);
      expect(
        `${back.year}-${back.month}-${back.day}`,
        `${d.year}-${d.month}-${d.day} (음력 ${lunar.year}-${lunar.leap ? "윤" : ""}${lunar.month}-${lunar.day})`,
      ).toBe(`${d.year}-${d.month}-${d.day}`);
    }
  });

  it("한 해 내내 되돌려도 어긋나지 않는다", () => {
    let checked = 0;
    for (let m = 1; m <= 12; m += 1) {
      for (const d of [1, 9, 17, 25]) {
        const input = { year: 2023, month: m, day: d };
        const back = lunarToSolar(solarToLunar(input));
        expect(
          `${back.year}-${back.month}-${back.day}`,
          `2023-${m}-${d}`,
        ).toBe(`2023-${m}-${d}`);
        checked += 1;
      }
    }
    expect(checked).toBe(48);
  });
});

describe("율리우스일 되돌리기", () => {
  it("날짜와 율리우스일이 서로 맞물린다", () => {
    for (const [y, m, d] of [
      [1900, 1, 1],
      [2000, 1, 1],
      [2024, 2, 29],
      [1994, 3, 15],
    ] as Array<[number, number, number]>) {
      const back = jdnToSolar(julianDayNumber(y, m, d));
      expect(`${back.year}-${back.month}-${back.day}`).toBe(`${y}-${m}-${d}`);
    }
  });
});

interface SolarInput {
  year: number;
  month: number;
  day: number;
}
