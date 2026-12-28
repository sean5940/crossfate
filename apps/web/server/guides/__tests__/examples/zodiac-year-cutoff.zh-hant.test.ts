/** 번체 「띠 기준 입춘」 글의 표와 셈을 대만의 음력설과 입춘(UTC+8)으로 다시 얻어 견준다. */
import { BRANCHES, computeSajuBirth, solarToLunar } from "@crossfate/engines";
import { yearTurn } from "@crossfate/engines/birth-year";
import { describe, expect, it } from "vitest";

import zodiac from "@/content/zodiac/zh-hant.json";

import { numbersOf, TAIWAN_OFFSET, zhBirth, zhGuide } from "./zh-hant-example";

const DAY_MS = 86_400_000;
const [FIRST_YEAR, LAST_YEAR] = [1940, 2030];
const guide = zhGuide("zodiac-year-cutoff");

interface Day {
  year: number;
  month: number;
  day: number;
}
const turnOf = (year: number) => yearTurn(year, "chinese", TAIWAN_OFFSET);
const turns = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => turnOf(FIRST_YEAR + i));
type Turn = (typeof turns)[number];
const tableTurns = turns.filter(({ year }) => year >= 2020);

const stamp = ({ year, month, day }: Day) => Date.UTC(year, month - 1, day);
const monthDay = (ms: number) => [new Date(ms).getUTCMonth() + 1, new Date(ms).getUTCDate()];
const gapOf = (turn: Turn) => (stamp(turn.ipchun.date) - stamp(turn.newYear)) / DAY_MS;
/** 그해가 시작된 뒤면 그해 띠, 앞이면 앞 해 띠다. */
const animal = (turn: Turn, started: boolean) => zodiac.signs[(started ? turn.ganji : turn.previousGanji).branch]!.name;
const sajuAnimal = (date: string, time?: string) => zodiac.signs[BRANCHES.indexOf(computeSajuBirth(zhBirth(date, time)).raw.year.branch)]!.name;

/** 두 띠가 다른 날의 처음과 끝이다. 시각을 봐야 하는 입춘날은 뺀다. */
function split(turn: Turn): [number, number] {
  const [newYear, ipchun] = [stamp(turn.newYear), stamp(turn.ipchun.date)];
  return newYear < ipchun ? [newYear, ipchun - DAY_MS] : [ipchun + DAY_MS, newYear - DAY_MS];
}

describe("zh-hant zodiac-year-cutoff 의 셈", () => {
  it("첫 표는 두 띠가 다른 생일의 처음과 끝이다", () => {
    expect(guide.rows(9).map((row) => [numbersOf(row[0]!), row[1], row[2]])).toEqual(
      tableTurns.map((turn) => {
        const [from, to] = split(turn);
        const byIpchun = animal(turn, from > stamp(turn.ipchun.date));
        for (const at of [from, to]) expect(sajuAnimal(new Date(at).toISOString().slice(0, 10), "12:00")).toBe(byIpchun);
        return [[turn.year, ...monthDay(from), ...(from === to ? [] : monthDay(to))], animal(turn, from >= stamp(turn.newYear)), byIpchun];
      }),
    );
  });

  it("둘째 표는 대만의 음력설과 입춘이고 먼저 온 쪽을 적는다", () => {
    const rows = guide.rows(10);
    expect(rows.map((row) => row.slice(0, 3).map(numbersOf))).toEqual(
      tableTurns.map((turn) => [[turn.year], [turn.newYear.month, turn.newYear.day], [turn.ipchun.date.month, turn.ipchun.date.day]]),
    );
    // 먼저 온 쪽의 이름은 2020년(음력설)과 2021년(입춘)의 두 가지뿐이다.
    const [newYearFirst, ipchunFirst] = [rows[0]![3], rows[1]![3]];
    expect(newYearFirst).not.toBe(ipchunFirst);
    expect(rows.map((row) => row[3])).toEqual(tableTurns.map((turn) => (gapOf(turn) > 0 ? newYearFirst : ipchunFirst)));
  });

  it("입춘 자료와 한국 설날이 하루 늦은 해가 글과 같다", () => {
    for (const { year, ipchun } of tableTurns) expect(ipchun.basis).toBe(year <= 2027 ? "kasi" : "computed");
    const later = tableTurns.filter((turn) => stamp(yearTurn(turn.year).newYear) - stamp(turn.newYear) === DAY_MS).map(({ year }) => year);
    expect(guide.numbers(11)).toEqual([2027, 2028, ...later]);
  });

  it("아흔한 해를 센 값이 글과 같다", () => {
    const newYears = turns.map(({ newYear }) => newYear).sort((a, b) => a.month * 100 + a.day - (b.month * 100 + b.day));
    const [first, last] = [newYears[0]!, newYears.at(-1)!];
    expect(guide.numbers(1)).toEqual([FIRST_YEAR, LAST_YEAR, first.month, first.day, last.month, last.day, 2, 3, 5, first.month, first.day - 1, last.month, last.day]);

    const count = (match: (gap: number) => boolean) => turns.filter((turn) => match(gapOf(turn)));
    expect(guide.numbers(7)).toEqual([turns.length, count((gap) => gap > 0).length, count((gap) => gap < 0).length, ...count((gap) => gap === 0).map(({ year }) => year)]);

    const total = (Date.UTC(LAST_YEAR + 1, 0, 1) - Date.UTC(FIRST_YEAR, 0, 1)) / DAY_MS;
    const between = count((gap) => gap !== 0).reduce((sum, turn) => sum + (split(turn)[1] - split(turn)[0]) / DAY_MS + 1, 0);
    expect(guide.numbers(2)).toEqual([turns.length, total, between, Math.round(total / between / 10) * 10, 1]);

    const on = (day: number) => turns.filter(({ ipchun }) => ipchun.date.month === 2 && ipchun.date.day === day).map(({ year }) => year);
    expect(on(3).length + on(4).length + on(5).length).toBe(turns.length);
    expect(guide.numbers(14)).toEqual([2, 4, FIRST_YEAR, LAST_YEAR, 2, 4, on(4).length, 2, 5, on(5).length, on(5).at(-1), 2, 3, ...on(3)]);
  });

  it("지어낸 두 생일의 띠와 음력이 글과 같다", () => {
    const [y1993, y2027] = [turnOf(1993), turnOf(2027)];
    expect(guide.numbers(4)).toEqual([1993, 1, 28, y1993.newYear.month, y1993.newYear.day, y1993.ipchun.date.month, y1993.ipchun.date.day]);
    expect(guide.numbers(6)).toEqual([2027, 2, 5, y2027.ipchun.date.month, y2027.ipchun.date.day, y2027.newYear.month, y2027.newYear.day]);
    // 두 문단 모두 음력설로 센 띠를 먼저 적고 입춘으로 센 띠를 뒤에 적는다.
    for (const [index, byNewYear, date] of [[4, animal(y1993, true), "1993-01-28"], [6, animal(y2027, false), "2027-02-05"]] as const) {
      const at = guide.text(index).lastIndexOf(byNewYear);
      expect(at).toBeGreaterThan(-1);
      expect(guide.text(index).lastIndexOf(sajuAnimal(date))).toBeGreaterThan(at);
    }
    const birthdays = [{ year: 1993, month: 1, day: 28 }, { year: 2027, month: 2, day: 5 }];
    expect(guide.numbers(21)).toEqual(
      birthdays.flatMap((solar) => {
        const lunar = solarToLunar(solar, TAIWAN_OFFSET);
        expect(lunar.leap).toBe(false);
        return [solar.year, solar.month, solar.day, lunar.year, lunar.month, lunar.day];
      }),
    );
  });

  it("2025년 입춘날은 대만 시각으로 사주의 띠가 바뀐다", () => {
    const { ipchun } = turnOf(2025);
    expect(guide.numbers(13)).toEqual([2025, ipchun.date.month, ipchun.date.day, ipchun.hour - 12, ipchun.minute, 3, 11, 30]);
    const [dragon, snake] = [zodiac.signs[4]!.name, zodiac.signs[5]!.name];
    expect(["15:00", "22:09", "22:10", "23:30"].map((time) => sajuAnimal("2025-02-03", time))).toEqual([dragon, dragon, snake, snake]);
    expect(guide.text(13).indexOf(snake)).toBeGreaterThan(guide.text(13).indexOf(dragon));
  });
});
