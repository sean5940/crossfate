// @vitest-environment node
/** 비교 여섯 쪽이 글에 적는 셈과 표의 줄을 엔진으로 다시 센다. */
import { crossRead } from "@crossfate/axes";
import { computeBirthReadings, computePillars, computeThai, computeWestern } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { SYSTEM_DEPTH_LANGS } from "../../system-depth";

import { AGREEMENT, AGREEMENT_DAYS, BY_CHANCE, LIFE_PATHS, MOON_CHANGES, ONE_DAY, THAI_SHIFTED_HOURS, WEDNESDAY_THAI } from "./compare-facts";
import { answersIn, COMPARE_PAIRS, COMPARE_PERSON, COMPARE_ROWS, sideOf, systemsOf } from "./compare-person";
import { birthIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const DAY = 86_400_000;
const MINUTES = Array.from({ length: 24 * 60 }, (_, minute) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`);
const datesFrom = (first: string, last: string) =>
  Array.from({ length: (Date.parse(last) - Date.parse(first)) / DAY + 1 }, (_, i) => new Date(Date.parse(first) + i * DAY).toISOString().slice(0, 10));

describe("비교 보기의 사람", () => {
  const seoul = answersIn("ko");

  it("다섯 도시 어디에서 태어나도 답이 같다", () => {
    for (const lang of SYSTEM_DEPTH_LANGS) for (const pair of COMPARE_PAIRS) expect(answersIn(lang).sides(pair), `${lang} ${pair}`).toEqual(seoul.sides(pair));
  });

  it("표에 고른 물음이 정말 같은 쪽과 반대쪽이다", () => {
    for (const pair of COMPARE_PAIRS) {
      expect(seoul.sides(pair).same, pair).toEqual(expect.arrayContaining([...COMPARE_ROWS[pair].same]));
      expect(seoul.sides(pair).opposite, pair).toEqual(expect.arrayContaining([...COMPARE_ROWS[pair].opposite]));
    }
  });
});

describe("비교 쪽에 적는 셈", () => {
  it("마흔 해 생일에서 두 방식이 같은 쪽을 고른 비율, 우연히 같을 비율, 나온 생명수", () => {
    // 짝과 물음마다 둘 다 한쪽을 고른 사람의 수, 같은 쪽을 고른 수, 저마다 앞쪽을 고른 수다.
    const tally = new Map<string, { pair: string; both: number; same: number; left: number; right: number }>();
    const lifePaths = new Set<number>();
    const dates = datesFrom("1970-01-01", "2009-12-31");
    dates.forEach((date, i) => {
      const readings = computeBirthReadings(birthIn("ko", { date, time: MINUTES[(i * 431) % MINUTES.length]! }));
      lifePaths.add(readings.numerology.raw.lifePath.n);
      for (const { axis, scores } of crossRead(readings).verdicts) {
        const score = new Map(scores.map((s) => [s.system, s.score]));
        for (const pair of COMPARE_PAIRS) {
          const [left, right] = systemsOf(pair).map((system) => score.get(system));
          if (left === undefined || right === undefined) continue;
          const side = sideOf(left, right);
          if (side === "silent") continue;
          const key = `${pair} ${axis.id}`;
          const row = tally.get(key) ?? { pair, both: 0, same: 0, left: 0, right: 0 };
          row.both += 1;
          row.same += side === "same" ? 1 : 0;
          row.left += left > 0 ? 1 : 0;
          row.right += right > 0 ? 1 : 0;
          tally.set(key, row);
        }
      }
    });
    expect(dates).toHaveLength(AGREEMENT_DAYS);
    const percentOf = (count: (row: { both: number; same: number; left: number; right: number }) => number) =>
      Object.fromEntries(
        COMPARE_PAIRS.map((pair) => {
          const rows = [...tally.values()].filter((row) => row.pair === pair);
          const sum = (pick: typeof count) => rows.reduce((total, row) => total + pick(row), 0);
          return [pair, Number(((100 * sum(count)) / sum(({ both }) => both)).toFixed(1))];
        }),
      );
    expect(percentOf(({ same }) => same)).toEqual(AGREEMENT);
    expect(percentOf(({ both, left, right }) => (left * right + (both - left) * (both - right)) / both)).toEqual(BY_CHANCE);
    expect([...lifePaths].sort((a, b) => a - b)).toEqual(LIFE_PATHS);
  });

  it.each(SYSTEM_DEPTH_LANGS)("%s 의 도시에서 하루에 태어난 사람의 갈래", (lang) => {
    const { date } = COMPARE_PERSON;
    const saju = new Set<string>();
    const thai = new Set<string>();
    const numerology = new Set<number>();
    for (const time of MINUTES) {
      const input = birthIn(lang, { date, time });
      const { year, month, day, hour } = computePillars(input);
      saju.add([year, month, day, hour].join(" "));
      thai.add(computeThai(input).raw.day.key);
      numerology.add(computeBirthReadings(input).numerology.raw.lifePath.n);
    }
    expect({ saju: saju.size, thai: thai.size, numerology: numerology.size }).toEqual(ONE_DAY);
  });

  it("태국 점성술의 요일이 달력과 다른 시간", () => {
    const week = datesFrom("1998-02-08", "1998-02-14");
    const dayOf = (date: string, time: string | null) => computeThai(birthIn("ko", { date, time })).raw.day.key;
    const shifted = week.flatMap((date) => MINUTES.filter((time) => dayOf(date, time) !== dayOf(date, null)));
    expect(shifted.length / 60).toBe(THAI_SHIFTED_HOURS);
    expect(new Set(MINUTES.map((time) => dayOf("1998-02-11", time))).size).toBe(WEDNESDAY_THAI);
  });

  it("하루 사이에 달의 별자리가 바뀌는 날의 비율", () => {
    const signs = datesFrom("1990-01-01", "2000-01-01").map((date) => computeWestern(birthIn("ko", { date, time: "00:00" })).raw.moon.sign.index);
    const changed = signs.filter((sign, i) => i > 0 && sign !== signs[i - 1]).length;
    expect(Math.round((100 * changed) / (signs.length - 1))).toBe(MOON_CHANGES);
  });
});
