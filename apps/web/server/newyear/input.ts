/** 신년 입력의 모양과 칸 검사다(ADR-0077 6절). 순수 모듈이다. */
import type { SolarDate } from "@crossfate/engines";

export type NewyearFormInput =
  | { mode: "date"; calendar: "solar" | "lunar"; year: string; month: string; day: string; leap: boolean }
  | { mode: "year"; year: string };

export type NewyearField = "year" | "month" | "day";
export type NewyearInputError = "empty" | "invalid_date" | "birth_after_target" | "year_out_of_range";
export type NewyearFieldErrors = Partial<Record<NewyearField, NewyearInputError>>;

/** 빈 칸·정수 아님·범위 밖만 본다. 없는 날짜인지는 계산 결과로 안다. 아직 아무 오류도 내지 않는다. */
export function validateNewyearInput(input: NewyearFormInput): NewyearFieldErrors {
  void input;
  return {};
}

/** 해만 받은 입력이 쓸 날짜다. 입춘과 설을 모두 지난 3월 1일로 둔다. */
export function yearOnlyBirth(year: number): SolarDate {
  return { year, month: 3, day: 1 };
}
