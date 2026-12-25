/** 신년 입력의 모양과 칸 검사다(ADR-0077 6절). 순수 모듈이다. */
import type { SolarDate } from "@crossfate/engines";

import type { BirthConsentField } from "@/lib/birth-consent";

import { NEWYEAR_INPUT_YEAR_RANGE } from "./constants";

/** `consents` 는 동의를 받는 언어에서 체크한 칸이다. 결과 화면이 다시 셈할 때도 함께 보낸다. */
export type NewyearFormInput = (
  | { mode: "date"; calendar: "solar" | "lunar"; year: string; month: string; day: string; leap: boolean }
  | { mode: "year"; year: string }
) & { consents?: readonly BirthConsentField[] };

export type NewyearField = "year" | "month" | "day";
export type NewyearInputError = "empty" | "invalid_date" | "birth_after_target" | "year_out_of_range";
export type NewyearFieldErrors = Partial<Record<NewyearField, NewyearInputError>>;

/** 빈 칸·정수 아님·범위 밖만 본다. 없는 날짜인지는 계산 결과로 안다. */
export function validateNewyearInput(input: NewyearFormInput): NewyearFieldErrors {
  const errors: NewyearFieldErrors = {};
  const put = (field: NewyearField, error: NewyearInputError | null) => {
    if (error !== null) errors[field] = error;
  };
  put("year", yearError(input.year));
  if (input.mode === "year") return errors;
  put("month", partError(input.month, 12));
  put("day", partError(input.day, 31));
  return errors;
}

/** 해만 받은 입력이 쓸 날짜다. 입춘과 설을 모두 지난 3월 1일로 둔다. */
export function yearOnlyBirth(year: number): SolarDate {
  return { year, month: 3, day: 1 };
}

/** 서버 액션은 아무 값이나 받을 수 있어 글이 아닌 값도 빈 칸으로 본다. */
function integerOf(raw: unknown): number | "empty" | "invalid_date" {
  if (typeof raw !== "string" || raw.trim() === "") return "empty";
  return /^\d{1,4}$/.test(raw.trim()) ? Number(raw) : "invalid_date";
}

function yearError(raw: unknown): NewyearInputError | null {
  const year = integerOf(raw);
  if (typeof year === "string") return year;
  if (year > NEWYEAR_INPUT_YEAR_RANGE.max) return "birth_after_target";
  return year < NEWYEAR_INPUT_YEAR_RANGE.min ? "year_out_of_range" : null;
}

function partError(raw: unknown, max: number): NewyearInputError | null {
  const value = integerOf(raw);
  if (typeof value === "string") return value;
  return value >= 1 && value <= max ? null : "invalid_date";
}
