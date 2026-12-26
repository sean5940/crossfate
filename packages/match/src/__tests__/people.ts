/** 지어낸 사람들이다. 씨앗을 고정해 돌릴 때마다 같은 짝이 나온다. */
import { crossRead, type CrossReading } from "@crossfate/axes";
import { computeAll, type BirthInput } from "@crossfate/engines";

const NOW = new Date("2026-12-26T00:00:00+09:00");
const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };
const DAY = 86_400_000;
const FIRST_DAY = Date.UTC(1960, 0, 1);
const DAYS = (Date.UTC(2013, 0, 1) - FIRST_DAY) / DAY;

/** 0 이상 1 미만의 수를 씨앗대로 낸다(mulberry32). */
export function randomFrom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export const readBirth = (date: string, time?: string): CrossReading =>
  crossRead(computeAll({ date, time, ...SEOUL } as BirthInput, NOW));

const two = (value: number) => String(value).padStart(2, "0");

/** 1960~2012년에 태어난 사람들이다. 절반은 태어난 시각이 있다. */
export function madeUpPeople(count: number, seed: number): CrossReading[] {
  const random = randomFrom(seed);
  return Array.from({ length: count }, () => {
    const date = new Date(FIRST_DAY + Math.floor(random() * DAYS) * DAY).toISOString().slice(0, 10);
    const time = `${two(Math.floor(random() * 24))}:${two(Math.floor(random() * 60))}`;
    return readBirth(date, random() < 0.5 ? time : undefined);
  });
}

/** 서로 다른 두 사람을 `count` 번 뽑는다. */
export function madeUpPairs(count: number, seed: number): Array<[CrossReading, CrossReading]> {
  const people = madeUpPeople(Math.ceil(count / 10), seed);
  const random = randomFrom(seed + 1);
  return Array.from({ length: count }, () => {
    const first = Math.floor(random() * people.length);
    const step = 1 + Math.floor(random() * (people.length - 1));
    return [people[first]!, people[(first + step) % people.length]!];
  });
}
