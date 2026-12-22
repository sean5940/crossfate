import { describe, expect, it } from "vitest";

import { KST_OFFSET_MS } from "../../kst";
import { jieEntry } from "../../solarTerms";
import { computeDdi, type DdiInput } from "../ddi";
import { computeTojeongGua, type TojeongInput } from "../tojeong";

const solarGua = (year: number, month: number, day: number, targetYear = 2027) =>
  computeTojeongGua({ calendar: "solar", birth: { year, month, day }, targetYear });

describe("토정비결 입력의 경계", () => {
  it("숫자가 아니거나 소수인 입력에도 던지지 않고 오류 표지를 낸다", () => {
    expect(solarGua(Number.NaN, 1, 1)).toEqual({ ok: false, error: "invalid_date" });
    expect(solarGua(1990, 1.5, 1)).toEqual({ ok: false, error: "invalid_date" });
    expect(solarGua(1990, 5, Number.POSITIVE_INFINITY)).toEqual({ ok: false, error: "invalid_date" });
    expect(solarGua(1990, 5, 5, Number.NaN)).toEqual({ ok: false, error: "year_out_of_range" });
    expect(solarGua(1990, 5, 5, 2026.5)).toEqual({ ok: false, error: "year_out_of_range" });

    const lunar = (year: number, month: number, day: number): TojeongInput => ({
      calendar: "lunar",
      birth: { year, month, day, leap: false },
      targetYear: 2027,
    });
    expect(computeTojeongGua(lunar(1990, 1, Number.NaN))).toEqual({ ok: false, error: "invalid_date" });
    // 표에 없는 해라 달 크기를 몰라도 13월은 어느 해에도 없다.
    expect(computeTojeongGua(lunar(1930, 13, 1))).toEqual({ ok: false, error: "invalid_date" });
    expect(computeTojeongGua(lunar(1930, 12, 1))).toEqual({ ok: false, error: "year_out_of_range" });
  });

  it("출생 해는 음력으로 센다", () => {
    // 1940년 설은 2월 8일이다.
    expect(solarGua(1940, 2, 7)).toEqual({ ok: false, error: "year_out_of_range" });
    expect(solarGua(1940, 2, 8)).toMatchObject({ ok: true, basis: { koreanAge: 88 } });
    // 2028년 설은 1월 27일이라 그 전날은 음력 2027년생이다.
    expect(solarGua(2028, 1, 26)).toMatchObject({ ok: true, basis: { koreanAge: 1 } });
    expect(solarGua(2028, 1, 27)).toEqual({ ok: false, error: "birth_after_target" });
  });

  it("셈 근거에는 넣은 음력 출생일이 남고 생일은 셈에 쓴 날이다", () => {
    const result = computeTojeongGua({
      calendar: "lunar",
      birth: { year: 2023, month: 2, day: 10, leap: true },
      targetYear: 2027,
    });
    expect(result).toMatchObject({
      ok: true,
      basis: { lunarBirth: { year: 2023, month: 2, day: 10, leap: true }, birthDay: 10 },
      substitutions: [{ kind: "leap_month_as_regular", month: 2 }],
    });
  });
});

describe("띠 입력의 경계", () => {
  const ddi = (birth: DdiInput["birth"], targetYear = 2027, birthTime?: DdiInput["birthTime"]) =>
    computeDdi({ birth, targetYear, ...(birthTime === undefined ? {} : { birthTime }) });

  it("없는 날짜·없는 시각·범위 밖 해·늦은 출생에 오류 표지를 낸다", () => {
    expect(ddi({ year: 1990, month: 2, day: 30 })).toEqual({ ok: false, error: "invalid_date" });
    expect(ddi({ calendar: "lunar", year: 2024, month: 2, day: 1, leap: true })).toEqual({ ok: false, error: "invalid_date" });
    expect(ddi({ year: 1990, month: 5, day: 5 }, 2027, { hour: 24, minute: 0 })).toEqual({ ok: false, error: "invalid_date" });
    expect(ddi({ year: 1990, month: 5, day: 5 }, 2027, { hour: 3, minute: Number.NaN })).toEqual({ ok: false, error: "invalid_date" });
    expect(ddi({ year: 1930, month: 5, day: 5 })).toEqual({ ok: false, error: "year_out_of_range" });
    expect(ddi({ year: 1990, month: 5, day: 5 }, 2031)).toEqual({ ok: false, error: "year_out_of_range" });
    expect(ddi({ year: 2028, month: 3, day: 1 })).toEqual({ ok: false, error: "birth_after_target" });
  });

  it("절입 시각 표에 없는 2028~2030 도 입춘 시각 1분 사이로 띠가 갈린다", () => {
    const MINUTE = 60_000;
    for (const year of [2028, 2029, 2030]) {
      const branch = (year - 4) % 12;
      const firstMinute = Math.ceil((jieEntry(year, "ipchun").at.getTime() + KST_OFFSET_MS) / MINUTE) * MINUTE;
      const bornAt = (at: number) => {
        const kst = new Date(at);
        return ddi({ year, month: kst.getUTCMonth() + 1, day: kst.getUTCDate() }, 2030, {
          hour: kst.getUTCHours(),
          minute: kst.getUTCMinutes(),
        });
      };
      expect(bornAt(firstMinute - MINUTE), `${year} 입춘 전`).toMatchObject({ ok: true, ipchun: { ddi: { branch: branch - 1 } } });
      expect(bornAt(firstMinute), `${year} 입춘 뒤`).toMatchObject({ ok: true, ipchun: { ddi: { branch } } });
    }
  });
});
