/**
 * 신년 화면이 함께 쓰는 상수와 띠 번호 도우미다(ADR-0077 6절). 순수 모듈이라 서버와 브라우저가 같이 쓴다.
 * 띠 목록과 함수는 아직 빈 값을 낸다.
 */
import type { SamjaeStage } from "@crossfate/engines";

/** 보려는 해다. */
export const NEWYEAR_TARGET_YEAR = 2027;

/** 입력으로 받는 태어난 해다. 아래 끝은 `SUPPORTED_YEAR_RANGE.min` 과 같다. */
export const NEWYEAR_INPUT_YEAR_RANGE: { readonly min: 1940; readonly max: 2027 } = { min: 1940, max: 2027 };

/** 띠 공개 쪽에 적는 태어난 해다. */
export const NEWYEAR_PUBLIC_BIRTH_YEARS: { readonly min: 1950; readonly max: 2027 } = { min: 1950, max: 2027 };

export type DdiSlug =
  | "rat"
  | "ox"
  | "tiger"
  | "rabbit"
  | "dragon"
  | "snake"
  | "horse"
  | "goat"
  | "monkey"
  | "rooster"
  | "dog"
  | "pig";

/** 지지 번호 0(자)부터 11(해) 차례다. */
export const DDI_SLUGS: readonly DdiSlug[] = [];

/** 지지 한자다. 차례는 `DDI_SLUGS` 와 같다. */
export const DDI_HANJA: readonly string[] = [];

/** 영어 띠 이름이다. `Rat (Jwi)` 꼴이고 차례는 `DDI_SLUGS` 와 같다. */
export const DDI_NAMES_EN: readonly string[] = [];

export function ddiSlugOf(branch: number): DdiSlug {
  void branch;
  return "rat";
}

/** 모르는 slug 면 null 이다. */
export function branchOfSlug(slug: string): number | null {
  void slug;
  return null;
}

/** 공개 범위 안에서 그 띠인 해를 오름차순으로 낸다. */
export function ddiBirthYears(branch: number): readonly number[] {
  void branch;
  return [];
}

/** 보려는 해에 그 띠가 삼재의 어느 해인지 낸다. */
export function targetYearStage(branch: number): SamjaeStage {
  void branch;
  return "none";
}

/** 입력을 탭 안에만 두는 sessionStorage 키다. */
export const NEWYEAR_INPUT_STORAGE_KEY = "crossfate.newyear.input";
