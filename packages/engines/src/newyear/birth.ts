/** 토정비결과 띠 셈이 함께 쓰는 출생일 검사(ADR-0072 2절 5). */

import {
  isSolarDate,
  lunarToSolar,
  solarToLunar,
  SUPPORTED_YEAR_RANGE,
  type LunarDate,
  type SolarDate,
} from "../calendar/lunar";

export type BirthError = "invalid_date" | "birth_after_target" | "year_out_of_range";

export type ResolvedBirth = { ok: true; lunar: LunarDate; solar: SolarDate } | { ok: false; error: BirthError };

const isSupportedYear = (year: number) =>
  Number.isInteger(year) && year >= SUPPORTED_YEAR_RANGE.min && year <= SUPPORTED_YEAR_RANGE.max;

/** 어느 해에도 없는 음력 날짜를 거른다. 표에 없는 해는 달 크기를 몰라 30일까지 받는다. */
const isPossibleLunarDate = ({ year, month, day }: LunarDate) =>
  [year, month, day].every(Number.isInteger) && month >= 1 && month <= 12 && day >= 1 && day <= 30;

const fail = (error: BirthError): ResolvedBirth => ({ ok: false, error });

/**
 * 출생일을 음력과 양력 두 날짜로 바꾼다.
 *
 * 없는 날짜, 지원하는 해 밖, 보려는 해보다 늦은 출생 순서로 본다. 출생 해는 양력으로
 * 넣어도 음력 해로 센다.
 */
export function resolveBirth(
  input: { calendar: "lunar"; birth: LunarDate } | { calendar: "solar"; birth: SolarDate },
  targetYear: number,
): ResolvedBirth {
  let lunar: LunarDate;
  let solar: SolarDate;

  if (input.calendar === "lunar") {
    const { year, month, day, leap } = input.birth;
    lunar = { year, month, day, leap };
    if (!isPossibleLunarDate(lunar)) return fail("invalid_date");
    if (!isSupportedYear(year)) return fail("year_out_of_range");
    const converted = lunarToSolar(lunar);
    if (converted === null) return fail("invalid_date");
    solar = converted;
  } else {
    const { year, month, day } = input.birth;
    solar = { year, month, day };
    if (!isSolarDate(solar)) return fail("invalid_date");
    const converted = solarToLunar(solar);
    if (converted === null) return fail("year_out_of_range");
    lunar = converted;
  }

  if (!isSupportedYear(targetYear)) return fail("year_out_of_range");
  if (lunar.year > targetYear) return fail("birth_after_target");
  return { ok: true, lunar, solar };
}
