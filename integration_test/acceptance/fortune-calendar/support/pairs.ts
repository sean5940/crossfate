/**
 * 짝 픽스처다 (테스트 계획 1절 짝 픽스처).
 *
 * - `PAIR_X`: 궁합 id `m-fc-x`. a 는 1995-03-04 일간 0(갑), b 는 1997-11-28 일간 3(정). 결과 `r-x` 는 a 를 사람으로 하는 결과다.
 * - `PAIR_X_Y`: 같은 두 사람의 다른 궁합 `m-fc-y` 다.
 * - `FIXTURE_PAIRS`: `PAIR_X` 와 열여섯 짝, 모두 열일곱이다. 궁합 id 는 `m-fc-x` 와 `m-fc-p01`~`m-fc-p16` 이다.
 *   i = 0~9 마다 a 일간 i·b 일간 (i + 3) mod 10, a 1990-01-01 + 41i 일, b 1992-06-15 + 53i 일(p01~p10).
 *   k = 0~4 마다 a·b 일간이 같은 2k, a 1988-07-07 + 97k 일, b 1993-12-31 - 61k 일(p11~p15).
 *   2월 29일생 짝 하나(a 2000-02-29 일간 4, b 1996-02-29 일간 9)가 p16 이다.
 * - `fixturePairSource(options)`: `getPersonSource()` 대체가 돌려줄 `PersonSource` 다. `missing` 에 든 궁합 id·결과 id 는 null 을 낸다
 *   (결과를 지운 TC 가 쓴다). `subAxes` 는 `extraSubAxes` 로 준 결과만 값을 내고 나머지는 null 이다.
 *
 * 날짜는 dates.ts 의 UTC 일 산술로 만든다. apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { BirthDate, Stem } from "@/server/fortune-calendar/calendar-math";
import type { FortunePair, FortunePerson, PersonSource, SubAxisValues } from "@/server/fortune-calendar/person-source";

import { ymdAddDays } from "./dates";

export interface FixturePair {
  matchId: string;
  pair: FortunePair;
}

export function birthOf(ymd: string): BirthDate {
  const [year, month, day] = ymd.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) throw new Error(`YYYY-MM-DD 꼴이 아니다: ${ymd}`);
  return { year, month, day };
}

function person(ymd: string, dayMaster: number): FortunePerson {
  return { birth: birthOf(ymd), dayMaster: dayMaster as Stem };
}

export const PAIR_X: FixturePair = {
  matchId: "m-fc-x",
  pair: { a: person("1995-03-04", 0), b: person("1997-11-28", 3) },
};

export const PAIR_X_Y: FixturePair = { matchId: "m-fc-y", pair: PAIR_X.pair };

/** 결과 `r-x` 의 사람이다. */
export const RESULT_X_ID = "r-x";

function pairId(order: number): string {
  return `m-fc-p${String(order).padStart(2, "0")}`;
}

function buildFixturePairs(): FixturePair[] {
  const pairs: FixturePair[] = [PAIR_X];
  for (let i = 0; i <= 9; i += 1) {
    pairs.push({
      matchId: pairId(pairs.length),
      pair: { a: person(ymdAddDays("1990-01-01", 41 * i), i), b: person(ymdAddDays("1992-06-15", 53 * i), (i + 3) % 10) },
    });
  }
  for (let k = 0; k <= 4; k += 1) {
    pairs.push({
      matchId: pairId(pairs.length),
      pair: { a: person(ymdAddDays("1988-07-07", 97 * k), 2 * k), b: person(ymdAddDays("1993-12-31", -61 * k), 2 * k) },
    });
  }
  pairs.push({ matchId: pairId(pairs.length), pair: { a: person("2000-02-29", 4), b: person("1996-02-29", 9) } });
  return pairs;
}

export const FIXTURE_PAIRS: readonly FixturePair[] = buildFixturePairs();

export interface FixturePairSourceOptions {
  /** 이 궁합 id·결과 id 는 지운 것으로 보고 null 을 낸다. */
  missing?: readonly string[];
  /** 결과 id 마다 소축 값을 준다. 주지 않은 결과의 `subAxes` 는 null 이다. */
  extraSubAxes?: Readonly<Record<string, SubAxisValues>>;
  /** 결과 id 마다 사람을 더한다. 기본은 `r-x` 하나다. */
  extraPersons?: Readonly<Record<string, FortunePerson>>;
}

export function fixturePairSource(options: FixturePairSourceOptions = {}): PersonSource {
  const missing = new Set(options.missing ?? []);
  const pairs = new Map<string, FortunePair>([...FIXTURE_PAIRS, PAIR_X_Y].map((entry) => [entry.matchId, entry.pair]));
  const persons = new Map<string, FortunePerson>([[RESULT_X_ID, PAIR_X.pair.a], ...Object.entries(options.extraPersons ?? {})]);
  const subAxes = new Map<string, SubAxisValues>(Object.entries(options.extraSubAxes ?? {}));
  return {
    person: async (resultId) => (missing.has(resultId) ? null : (persons.get(resultId) ?? null)),
    pair: async (matchId) => (missing.has(matchId) ? null : (pairs.get(matchId) ?? null)),
    subAxes: async (resultId) => (missing.has(resultId) ? null : (subAxes.get(resultId) ?? null)),
  };
}
