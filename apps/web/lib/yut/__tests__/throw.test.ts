import { describe, expect, it } from "vitest";

import { BELLY_UP, orderWord, readSticks, throwFrom, turnsOf, type Sticks } from "../throw";

const BACK_BITS = BELLY_UP;
/** 배와 등 열여섯 가지다. */
export const SIXTEEN: readonly Sticks[] = Array.from({ length: 16 }, (_, mask) => [0, 1, 2, 3].map((index) => (mask & (1 << index)) !== 0) as unknown as Sticks);

describe("나올 몫", () => {
  const share = BELLY_UP / 65_536;
  const weight = (up: Sticks) => up.reduce((product, belly) => product * (belly ? share : 1 - share), 1);
  const percent = (hit: (up: Sticks) => boolean) => Math.round(SIXTEEN.filter(hit).reduce((sum, up) => sum + weight(up), 0) * 10_000) / 100;

  it("도개걸윷모와 빽도가 셈한 값과 같다", () => {
    const of = (name: string) => percent((up) => readSticks(up, true).name === name);
    expect([of("do"), of("gae"), of("geol"), of("yut"), of("mo")]).toEqual([18.13, 36.04, 31.85, 10.56, 3.42]);
    expect(percent((up) => readSticks(up, true).back)).toBe(4.53);
  });

  it("37355 는 배이고 37356 은 등이다", () => {
    expect(throwFrom([37_355, 37_356, 0, 65_535], true).up).toEqual([true, false, true, false]);
  });
});

describe("빽도", () => {
  it("켜면 표시한 가락 하나만 배일 때만 나오고 끄면 나오지 않는다", () => {
    expect(SIXTEEN.filter((up) => readSticks(up, true).back)).toEqual([[true, false, false, false]]);
    expect(SIXTEEN.filter((up) => readSticks(up, false).back)).toEqual([]);
    expect(throwFrom([0, BACK_BITS, BACK_BITS, BACK_BITS], false)).toMatchObject({ name: "do", back: false });
  });
});

describe("이어 던지기", () => {
  const mo: Sticks = [false, false, false, false];
  const yut: Sticks = [true, true, true, true];
  const geol: Sticks = [true, true, true, false];
  const gae: Sticks = [true, true, false, false];

  it("윷과 모 뒤는 한 묶음이고 다른 것 뒤는 새 묶음이다", () => {
    expect(turnsOf([mo, geol])).toEqual([[mo, geol]]);
    expect(turnsOf([gae, geol])).toEqual([[gae], [geol]]);
    expect(turnsOf([yut, mo, gae, geol])).toEqual([[yut, mo, gae], [geol]]);
    expect(turnsOf([])).toEqual([]);
  });
});

it("차례를 우리말로 읽는다", () => {
  expect([1, 2, 3, 4, 10, 11, 12, 20, 21, 99, 100].map(orderWord)).toEqual([
    "첫 번째", "두 번째", "세 번째", "네 번째", "열 번째", "열한 번째", "열두 번째", "스무 번째", "스물한 번째", "아흔아홉 번째", "100번째",
  ]);
});
