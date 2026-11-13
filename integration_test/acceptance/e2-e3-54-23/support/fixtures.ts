/**
 * e2-e3-54-23 인수 테스트가 함께 쓰는 입력 픽스처와 시계 도우미다.
 *
 * - P1~P6 은 순수 함수(`computeAxes` 등)에 넣는 `BirthInput` 꼴이다. 서울 좌표는 넣지 않고
 *   화면 입력(`toFormBirth`)에서만 `birthPlace: "Seoul"` 로 둔다(앞 에픽 `BIRTH_FIXTURE` 관례).
 * - `withoutGender` 는 구현 쪽 도우미를 쓰지 않는다. 구현이 틀려도 입력은 맞게 만들어야 하기 때문이다.
 * - 시계는 `Date` 만 가짜로 바꾼다. `setTimeout` 같은 타이머는 실제 그대로 돌아야 한다.
 * - 기준 시각 함수는 호출마다 새 `Date` 를 낸다. 같은 객체를 돌려주면 한 TC 가 바꾼 값이 다른 TC 로 샌다.
 */

import { vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import type { BirthFixtureInput } from "@/components/start-intent/birth-flow";

export { MEASUREMENT_ID } from "../../epic-20261102/support/fixtures";

/** 성별 키를 지운 사본을 낸다. 키 자체가 없어야 하므로 `undefined` 를 넣지 않는다. */
export function withoutGender(input: BirthInput): BirthInput {
  const { gender: _gender, ...rest } = input;
  return rest;
}

export const P1: BirthInput = { date: "1990-05-17", time: "08:30", gender: "male" };
export const P2: BirthInput = withoutGender(P1);
export const P3: BirthInput = { date: "1985-11-03", gender: "female" };
export const P4: BirthInput = withoutGender(P3);
export const P5: BirthInput = { date: "2001-02-03", time: "23:40", gender: "male" };
export const P6: BirthInput = { date: "1972-12-31", time: "00:10", gender: "female" };

/** 생년월일 입력 화면 제출 값으로 옮긴다. 시각이 없으면 키를 만들지 않는다. */
export function toFormBirth(input: BirthInput): BirthFixtureInput {
  return {
    birthDate: input.date,
    ...(input.time === undefined ? {} : { birthTime: input.time }),
    ...(input.gender === undefined ? {} : { gender: input.gender }),
    birthPlace: "Seoul",
  };
}

/** 기준 시각이다. 한국 시각 2026-09-06 0시다. */
export const R0 = (): Date => new Date("2026-09-06T00:00:00+09:00");
export const T_2027_06_15 = (): Date => new Date("2027-06-15T00:00:00+09:00");
export const T_2040_01_01 = (): Date => new Date("2040-01-01T00:00:00+09:00");
export const T_2027_09_06 = (): Date => new Date("2027-09-06T00:00:00+09:00");
export const T_2027_01_01 = (): Date => new Date("2027-01-01T00:00:00+09:00");
/** 한국 시각 2026-12-31 23:59:59 다. 해가 바뀌기 1초 전이다. */
export const T1 = (): Date => new Date("2026-12-31T14:59:59Z");
/** 한국 시각 2027-01-01 0시 정각이다. */
export const T2 = (): Date => new Date("2026-12-31T15:00:00Z");

/** `Date` 만 `at` 으로 고정한다. 타이머는 건드리지 않는다. */
export function useFakeDate(at: Date): void {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(at);
}

/** `useFakeDate` 로 바꾼 시계를 되돌린다. */
export function restoreClock(): void {
  vi.useRealTimers();
}
