// 번체 「태어난 시각을 모를 때」 글의 표와 셈을 타이베이로 다시 얻어 견준다.
import { computeAxes } from "@crossfate/axes";
import { computePillars, computeWestern, jieEntry, pillarClock } from "@crossfate/engines";
import { typeNames } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { COMMA, numbersOf, zhBirth, zhGuide, zhPillar, zhSign } from "./zh-hant-example";

// 열 해의 모든 날을 스물네 번씩 돌린다.
vi.setConfig({ testTimeout: 60_000 });

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const DAY = "2000-09-21";
const TYPES = typeNames("zh-hant");
const guide = zhGuide("birth-time-unknown");

const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const distinct = <T>(values: readonly T[]): T[] => [...new Set(values)];

function valuesAt(date: string, time?: string) {
  const input = zhBirth(date, time);
  const { moon, asc } = computeWestern(input).raw;
  return { ...computePillars(input), moon: moon.sign.ko, asc: asc?.sign.ko, type: TYPES[computeAxes(input).typeKey]!.name };
}

describe("zh-hant birth-time-unknown 보기 생일", () => {
  const day = HOURS.map((hour) => valuesAt(DAY, clock(hour)));

  it("시각마다 나온 시주·상승궁·유형이 표와 같다", () => {
    // 한 시진이 홀수 시에 시작해서 0시와 23시가 같은 자시다.
    const pairs = [[0, 23], ...Array.from({ length: 11 }, (_, i) => [2 * i + 1, 2 * i + 2])];
    const shown = guide.rows(7);
    expect(shown.map((row) => numbersOf(row[0]!))).toEqual(pairs);
    expect(shown.map((row) => row.slice(1).map((cell) => cell.split(COMMA)))).toEqual(
      pairs.map((hours) => {
        const values = hours.map((hour) => day[hour]!);
        return [distinct(values.map(({ hour }) => zhPillar(hour))), distinct(values.map(({ asc }) => zhSign(asc))), distinct(values.map(({ type }) => type))];
      }),
    );
    const early = Math.round(pillarClock(zhBirth(DAY, "12:00"))?.correctionMinutes ?? 0);
    const kinds = [day.map(({ hour }) => hour), day.map(({ asc }) => asc)].map((list) => distinct(list).length);
    expect(guide.numbers(6)).toEqual([2000, 9, 21, 0, 23, ...kinds, Object.keys(TYPES).length, distinct(day.map(({ type }) => type)).length, early, early]);
  });

  it("세 기둥은 그대로이고 달은 12시와 13시 사이에 옮긴다", () => {
    for (const { year, month, day: name } of day) expect([year, month, name]).toEqual(["경진", "을유", "임오"]);
    for (const pillar of ["경진", "을유", "임오", day[23]!.hour]) expect(guide.text(8)).toContain(zhPillar(pillar));
    const [before, ...none] = distinct(day.slice(0, 13).map(({ moon }) => zhSign(moon)));
    const [after, ...rest] = distinct(day.slice(13).map(({ moon }) => zhSign(moon)));
    expect([...none, ...rest]).toEqual([]);
    expect(guide.text(8).indexOf(after!)).toBeGreaterThan(guide.text(8).indexOf(before!));

    const blank = valuesAt(DAY);
    expect([blank.hour, blank.asc]).toEqual([null, undefined]);
    expect(guide.text(8)).toContain(blank.type);
    expect(guide.numbers(8)).toEqual([24, 0, 23, 23, 12, 13, 24, day.filter(({ type }) => type === blank.type).length]);
  });

  it("15시부터 20시까지는 유형이 하나다", () => {
    const evening = distinct(day.slice(15, 21).map(({ type }) => type));
    expect(evening).toHaveLength(1);
    expect(day[21]!.type).not.toBe(evening[0]);
    expect(guide.text(14)).toContain(evening[0]);
    expect(guide.numbers(14)).toEqual([15, 20]);
  });

  it("백로가 든 날의 월주와 자정 앞의 일주가 글과 같다", () => {
    expect(jieEntry(2000, "baengno").at.toISOString()).toBe("2000-09-07T07:59:00.000Z");
    const months = ["15:58", "15:59", undefined].map((time) => computePillars(zhBirth("2000-09-07", time)).month);
    expect(months).toEqual(["갑신", "을유", "을유"]);
    expect(guide.text(3).indexOf(zhPillar(months[1]!))).toBeGreaterThan(guide.text(3).indexOf(zhPillar(months[0]!)));
    expect(guide.numbers(3)).toEqual([12, 2000, 9, 7, 3, 59]);

    expect(pillarClock(zhBirth(DAY, "23:54"))).toMatchObject({ date: "2000-09-22", time: "00:00" });
    expect(["23:53", "23:54"].map((time) => computePillars(zhBirth(DAY, time)).day)).toEqual(["임오", "계미"]);
    expect(guide.numbers(11)).toEqual([11, 54, 0, 11]);
  });
});

it("zh-hant birth-time-unknown 열 해를 센 값이 글과 같다", () => {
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
  expect(guide.numbers(13)).toEqual([days]);
  // 글은 말로 적었다. 한 시간이면 시주는 절반, 유형은 열에 넷이다. 두 시간이면 시주는 언제나, 유형은 열에 여섯이다.
  const tenths = off.map(({ all, hour, type }) => [hour, type].map((count) => Math.round((count / all) * 10)));
  expect(tenths).toEqual([[5, 4], [10, 6]]);
  expect(off[1]!.hour).toBe(off[1]!.all);
  // 표의 달 별자리 줄도 열흘에 나흘이라고 말로 적었다.
  expect(Math.round((moved / days) * 10)).toBe(4);
});
