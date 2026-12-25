/** 언어마다의 글과 셈법이다. 서버에서만 가져온다. 브라우저 부품에는 쓰는 글만 props 로 넘긴다. */
import { DDI_NAMES } from "@crossfate/engines";

import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import ko from "@/i18n/ko/birth-year.json";

import { KO_RULES } from "./rules/ko";
import type { BirthYearRules } from "./rules/types";

export type BirthYearCopy = (typeof ko)["birth-year"];

export interface BirthYearPack {
  copy: BirthYearCopy;
  rules: BirthYearRules;
  /** 지지 번호 0(자)부터 11(해) 차례의 동물 이름이다. */
  animals: readonly string[];
}

const PACKS: Readonly<Record<BirthYearLocale, BirthYearPack>> = {
  ko: { copy: ko["birth-year"], rules: KO_RULES, animals: DDI_NAMES },
};

export function birthYearPack(locale: BirthYearLocale): BirthYearPack {
  return PACKS[locale];
}

/** 0~11 밖의 번호는 코드 잘못이라 던진다. */
export function animalName({ animals }: BirthYearPack, branch: number): string {
  const name = animals[branch];
  if (name === undefined) throw new RangeError(`지지 번호가 아니다: ${branch}`);
  return name;
}

/** 「닭띠」 */
export function signName(pack: BirthYearPack, branch: number): string {
  return fmt(pack.copy.signName, { name: animalName(pack, branch) });
}
