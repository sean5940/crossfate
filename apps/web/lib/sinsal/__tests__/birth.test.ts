import { describe, expect, it } from "vitest";

import * as engine from "@crossfate/engines/date-tools";

import { lunarToSolarDate } from "@/lib/date-tools/lunar-date";

import { EMPTY_BIRTH, sinsalChart, type SinsalBirthDraft } from "../birth";

const NOW = Date.UTC(2026, 11, 25);
const chart = (part: Partial<SinsalBirthDraft>) => sinsalChart(engine, { ...EMPTY_BIRTH, ...part }, NOW);

describe("음력 날짜", () => {
  it("설날과 윤달을 양력으로 바꾼다", () => {
    expect(lunarToSolarDate(engine, 2024, 1, 1, false)).toBe("2024-02-10");
    expect(lunarToSolarDate(engine, 2023, 2, 1, true)).toBe("2023-03-22");
    expect(lunarToSolarDate(engine, 2023, 2, 1, false)).toBe("2023-02-20");
  });

  it("음력 한 해의 모든 달 첫날을 찾는다", () => {
    for (const year of [1920, 1957, 1984, 2001, 2020]) {
      for (let month = 1; month <= 12; month += 1) expect(lunarToSolarDate(engine, year, month, 1, false), `${year}-${month}`).not.toBeNull();
    }
  });

  it("없는 날과 없는 윤달은 까닭을 나눠 알린다", () => {
    expect(chart({ year: "1990", month: "5", day: "3", calendar: "leap" })).toEqual({ ok: true, chart: expect.anything() });
    expect(chart({ year: "1991", month: "5", day: "3", calendar: "leap" })).toEqual({ ok: false, error: "no_leap" });
    expect(chart({ year: "1990", month: "1", day: "31", calendar: "lunar" })).toEqual({ ok: false, error: "no_lunar" });
  });
});

describe("네 기둥", () => {
  it("시각을 모르면 시 기둥이 비고 알면 찬다", () => {
    const bare = chart({ year: "1990", month: "5", day: "17" });
    expect(bare.ok && bare.chart.pillars).toEqual({
      year: { stem: "경", branch: "오" },
      month: { stem: "신", branch: "사" },
      day: { stem: "임", branch: "오" },
      hour: null,
    });
    const timed = chart({ year: "1990", month: "5", day: "17", time: "09:30" });
    expect(timed.ok && timed.chart.pillars.hour).toEqual({ stem: "을", branch: "사" });
  });

  it("입춘 전에 태어나면 해 기둥이 띠와 다르다고 알린다", () => {
    const early = chart({ year: "1990", month: "1", day: "20" });
    expect(early.ok && early.chart.signNote).toBe("입춘 전에 태어나서 해 기둥의 지지는 뱀띠의 사예요. 1990년의 말띠와 달라요.");
    const later = chart({ year: "1990", month: "2", day: "10" });
    expect(later.ok && later.chart.signNote).toBeNull();
  });

  it("빈칸과 없는 날과 앞날은 까닭을 나눠 알린다", () => {
    expect(chart({ year: "1990" })).toEqual({ ok: false, error: "empty" });
    expect(chart({ year: "1990", month: "2", day: "30" })).toEqual({ ok: false, error: "invalid_date" });
    expect(chart({ year: "2027", month: "1", day: "1" })).toEqual({ ok: false, error: "future" });
  });
});
