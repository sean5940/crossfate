import { describe, expect, it } from "vitest";

import { ALL_CORRECTIONS } from "../../corrections";
import { julianDayNumber } from "../../julian";
import { hasLeapMonth, jdnToSolar, lunarToSolar, solarToLunar, type LunarDate } from "../index";
import { solarToLunarWith } from "../months";
import publicMonths from "./fixtures/korean-lunar-months-2031-2050.json";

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

/** 동지가 든 달부터 다음 주기로 읽는 고침(`lunar_year_seam`)이다. 고치기 전에는 2033년 윤11월을 12월로 냈다. */
describe("동지를 지나는 달의 번호", () => {
  const dateOf = ({ year, month, day }: SolarInput) =>
    `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const nameOf = ({ year, month, day, leap }: LunarDate) => `${year}-${leap ? "윤" : ""}${month}-${day}`;

  it.each([
    ["2033-12-21", "2033-11-30"],
    ["2033-12-22", "2033-윤11-1"],
    ["2033-12-31", "2033-윤11-10"],
    ["2034-01-19", "2033-윤11-29"],
    ["2034-01-20", "2033-12-1"],
  ])("%s 는 음력 %s 이다", (date, lunar) => {
    const [year, month, day] = date.split("-").map(Number) as [number, number, number];
    expect(nameOf(solarToLunar({ year, month, day }))).toBe(lunar);
  });

  it("1900-01-31 부터 2100-12-31 까지 바뀐 날은 2033년 12월의 열흘뿐이고 되돌리면 같은 날이다", () => {
    const before = new Set([...ALL_CORRECTIONS].filter((name) => name !== "lunar_year_seam"));
    const changed: string[] = [];
    const lost: string[] = [];
    let days = 0;
    for (let jdn = julianDayNumber(1900, 1, 31); jdn <= julianDayNumber(2100, 12, 31); jdn += 1) {
      const solar = jdnToSolar(jdn);
      const lunar = solarToLunar(solar);
      if (nameOf(solarToLunarWith(solar, undefined, before)) !== nameOf(lunar)) changed.push(dateOf(solar));
      if (dateOf(lunarToSolar(lunar)) !== dateOf(solar)) lost.push(dateOf(solar));
      days += 1;
    }
    expect(days).toBe(73_384);
    expect(changed).toEqual(Array.from({ length: 10 }, (_, i) => `2033-12-${22 + i}`));
    expect(lost).toEqual([]);
  }, 60_000);

  // 한국천문연구원 기준값은 2030년까지다. 그 뒤는 다른 사람이 만든 공개 표와 견준다. 천문연 값이 아니다.
  it("2031~2050년 달마다 첫날과 길이가 공개 표와 같다", () => {
    const rows = publicMonths.values as [number, number, boolean, string, number][];
    expect(rows).toHaveLength(248);
    const wrong = rows.flatMap(([year, month, leap, start, length]) => {
      const first = lunarToSolar({ year, month, day: 1, leap });
      const firstJdn = julianDayNumber(first.year, first.month, first.day);
      const seen = [0, length - 1, length].map((shift) => nameOf(solarToLunar(jdnToSolar(firstJdn + shift))));
      const same =
        dateOf(first) === start &&
        seen[0] === nameOf({ year, month, day: 1, leap }) &&
        seen[1] === nameOf({ year, month, day: length, leap }) &&
        seen[2]!.endsWith("-1");
      return same ? [] : [`${nameOf({ year, month, day: 1, leap })}: 표 ${start} ${length}일, 셈 ${dateOf(first)} ${seen.join(" ")}`];
    });
    expect(wrong).toEqual([]);
  });
});
