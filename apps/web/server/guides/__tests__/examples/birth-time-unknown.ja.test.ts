// 일본어 「태어난 시각을 모를 때」 글의 표와 셈을 도쿄로 다시 얻어 견준다.
import { computeAxes } from "@crossfate/axes";
import { computePillars, computeWestern, pillarClock, SIGNS } from "@crossfate/engines";
import { signName, typeNames } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { FUKUOKA, jaBirth, jaGuide, jaPillar, numbersOf } from "./ja-example";

// 열 해의 모든 날을 스물네 번씩 돌린다.
vi.setConfig({ testTimeout: 60_000 });

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const DAY = "2000-09-21";
const NAMES = typeNames("ja");
const guide = jaGuide("birth-time-unknown");

const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const distinct = <T>(values: readonly T[]): T[] => [...new Set(values)];
const sign = (ko: string) => signName(SIGNS.findIndex((one) => one.ko === ko), "ja");

function valuesAt(date: string, time?: string) {
  const input = jaBirth(date, time);
  const { moon, asc } = computeWestern(input).raw;
  return { ...computePillars(input), moon: moon.sign.ko, asc: asc?.sign.ko ?? "", type: NAMES[computeAxes(input).typeKey]!.name };
}

describe("ja birth-time-unknown 보기 생일", () => {
  const day = HOURS.map((hour) => valuesAt(DAY, clock(hour)));

  it("시각마다 나온 시주·상승궁·유형이 표와 같다", () => {
    const pairs = [[0, 23], ...Array.from({ length: 11 }, (_, i) => [2 * i + 1, 2 * i + 2])];
    const shown = guide.rows(7);
    expect(shown.map((row) => numbersOf(row[0]!))).toEqual(pairs);
    expect(shown.map((row) => row.slice(1).map((cell) => cell.split("\u3001")))).toEqual(
      pairs.map((hours) => {
        const values = hours.map((hour) => day[hour]!);
        return [distinct(values.map(({ hour }) => jaPillar(hour!))), distinct(values.map(({ asc }) => sign(asc))), distinct(values.map(({ type }) => type))];
      }),
    );
    const kinds = [day.map(({ hour }) => hour), day.map(({ asc }) => asc)].map((list) => distinct(list).length);
    const types = distinct(day.map(({ type }) => type)).length;
    expect(guide.numbers(6)).toEqual([2000, 9, 21, 0, 23, 1, ...kinds, 32, types, Math.round(pillarClock(jaBirth(DAY, "12:00"))?.correctionMinutes ?? 0)]);
  });

  it("세 기둥은 그대로이고 달은 13시와 14시 사이에 옮긴다", () => {
    for (const { year, month, day: name } of day) expect([year, month, name]).toEqual(["경진", "을유", "임오"]);
    const blank = valuesAt(DAY);
    expect(distinct(day.slice(0, 14).map(({ moon }) => moon))).toEqual([blank.moon]);
    expect(distinct(day.slice(14).map(({ moon }) => moon))).toHaveLength(1);
    expect(day[14]!.moon).not.toBe(blank.moon);
    // 0시와 23시는 둘 다 자시인데 위 글자가 다르다. 밤 11시대는 시주만 이튿날의 첫 시로 센다.
    expect([day[0]!.hour, day[23]!.hour]).toEqual(["경자", "임자"]);
    expect(valuesAt("2000-09-22", clock(0)).hour).toBe("임자");
    expect(guide.numbers(8)).toEqual([24, 0, 23, 11, 13, 14, 24,day.filter(({ type }) => type === blank.type).length]);
    expect(guide.text(8)).toContain(blank.type);
  });

  it("15시부터 22시까지는 유형이 하나다", () => {
    const evening = distinct(day.slice(15, 23).map(({ type }) => type));
    expect(evening).toHaveLength(1);
    expect(guide.text(14)).toContain(evening[0]);
    expect(guide.numbers(14)).toEqual([15, 22]);
  });

  it("백로가 든 날의 월주와 자정 앞뒤의 일주가 글과 같다", () => {
    expect(["16:58", "16:59", undefined].map((time) => computePillars(jaBirth("2000-09-07", time)).month)).toEqual(["갑신", "을유", "을유"]);
    expect(guide.numbers(3)).toEqual([12, 2000, 9, 7, 4, 59]);
    expect(pillarClock(jaBirth(DAY, "00:00", FUKUOKA))).toMatchObject({ date: "2000-09-20", time: "23:41" });
    expect(["23:41", "23:42"].map((time) => computePillars(jaBirth(DAY, time)).day)).toEqual(["임오", "계미"]);
    expect(guide.numbers(11)).toEqual([0, 11, 41, 11, 42]);
  });
});

it("ja birth-time-unknown 열 해를 센 값이 글과 같다", () => {
  let [days, kinds, single, moved] = [0, 0, 0, 0];
  const off = [1, 2].map((gap) => ({ gap, all: 0, hour: 0, type: 0 }));
  for (let ms = Date.UTC(1991, 0, 1); ms <= Date.UTC(2000, 11, 31); ms += 86_400_000) {
    const date = new Date(ms).toISOString().slice(0, 10);
    const day = HOURS.map((hour) => valuesAt(date, clock(hour)));
    const types = distinct(day.map(({ type }) => type)).length;
    days += 1;
    kinds += types;
    if (types === 1) single += 1;
    if (distinct(day.map(({ moon }) => moon)).length > 1) moved += 1;
    for (const one of off) {
      for (let hour = 0; hour + one.gap < 24; hour += 1) {
        one.all += 1;
        if (day[hour]!.hour !== day[hour + one.gap]!.hour) one.hour += 1;
        if (day[hour]!.type !== day[hour + one.gap]!.type) one.type += 1;
      }
    }
  }
  expect(guide.numbers(9)).toEqual([1991, 2000, days, Number((kinds / days).toFixed(1)), 24, single]);
  const [one, two] = off.map(({ all, hour, type }) => ({ hour: hour / all, type: Math.round((type / all) * 10) }));
  expect(one!.hour).toBeCloseTo(0.5, 1);
  expect(two!.hour).toBe(1);
  expect(guide.numbers(13)).toEqual([days, 1, 10, one!.type, 2, 10, two!.type]);
  // 달이 별자리를 옮기는 날은 열흘에 나흘쯤이다.
  expect(numbersOf(guide.rows(2)[4]![2]!)).toEqual([10, Math.round((moved / days) * 10)]);
});
