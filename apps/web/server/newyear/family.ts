/** 가족 띠·삼재 화면의 입력 규칙과 셈이다. 순수 모듈이라 브라우저 안에서 그대로 돈다. 글은 `./family-signs` 가 서버에서 낸다. */
import { yearGanji, type SamjaeStage } from "@crossfate/engines";

import { NEWYEAR_TARGET_YEAR } from "./constants";

/** 한 번에 보는 사람 수다. */
export const FAMILY_SIZE: { readonly min: 2; readonly max: 8 } = { min: 2, max: 8 };

/**
 * 받는 태어난 해다. 음력 달력 표가 필요 없는 띠만 셈하므로 입력 화면(1940년부터)보다 넓게 받는다.
 * 1940년 전에 태어난 조부모도 넣을 수 있어야 한다.
 */
export const FAMILY_YEAR_RANGE: { readonly min: 1900; readonly max: 2027 } = { min: 1900, max: NEWYEAR_TARGET_YEAR };

export type FamilyYearError = "empty" | "not_a_year" | "birth_after_target" | "year_out_of_range";

/** 띠 하나의 이름과 2027 삼재 단계, 한 줄 글이다. */
export interface FamilySign {
  name: string;
  stage: SamjaeStage;
  line: string;
}

/** 문제가 없으면 null 이다. */
export function familyYearError(raw: string): FamilyYearError | null {
  const text = raw.trim();
  if (text === "") return "empty";
  if (!/^\d+$/.test(text)) return "not_a_year";
  const year = Number(text);
  if (year > FAMILY_YEAR_RANGE.max) return "birth_after_target";
  return year < FAMILY_YEAR_RANGE.min ? "year_out_of_range" : null;
}

/** 태어난 해의 띠를 지지 번호로 낸다. 입춘 전 출생인지는 해만으로 알 수 없어 화면이 따로 알린다. */
export function familyBranchOf(year: number): number {
  return yearGanji(year).branch;
}
