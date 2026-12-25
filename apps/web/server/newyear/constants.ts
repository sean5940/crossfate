/** 신년 화면이 함께 쓰는 상수와 띠 번호 도우미다(ADR-0077 6절). 순수 모듈이라 서버와 브라우저가 같이 쓴다. */
import { samjaeStage, yearGanji, type SamjaeStage } from "@crossfate/engines";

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
export const DDI_SLUGS: readonly DdiSlug[] = [
  "rat",
  "ox",
  "tiger",
  "rabbit",
  "dragon",
  "snake",
  "horse",
  "goat",
  "monkey",
  "rooster",
  "dog",
  "pig",
];

/** 지지 한자다. 차례는 `DDI_SLUGS` 와 같다. */
export const DDI_HANJA: readonly string[] = [
  "\u5b50",
  "\u4e11",
  "\u5bc5",
  "\u536f",
  "\u8fb0",
  "\u5df3",
  "\u5348",
  "\u672a",
  "\u7533",
  "\u9149",
  "\u620c",
  "\u4ea5",
];

/** 영어 띠 이름이다. `Rat (Jwi)` 꼴이고 차례는 `DDI_SLUGS` 와 같다. */
export const DDI_NAMES_EN: readonly string[] = [
  "Rat (Jwi)",
  "Ox (So)",
  "Tiger (Horangi)",
  "Rabbit (Tokki)",
  "Dragon (Yong)",
  "Snake (Baem)",
  "Horse (Mal)",
  "Goat (Yang)",
  "Monkey (Wonsungi)",
  "Rooster (Dak)",
  "Dog (Gae)",
  "Pig (Dwaeji)",
];

/** 0~11 밖의 번호는 코드 잘못이라 던진다. */
export function ddiSlugOf(branch: number): DdiSlug {
  const slug = DDI_SLUGS[branch];
  if (slug === undefined) throw new RangeError(`지지 번호가 아니다: ${branch}`);
  return slug;
}

/** 모르는 slug 면 null 이다. */
export function branchOfSlug(slug: string): number | null {
  const branch = (DDI_SLUGS as readonly string[]).indexOf(slug);
  return branch === -1 ? null : branch;
}

/** 공개 범위 안에서 그 띠인 해를 오름차순으로 낸다. */
export function ddiBirthYears(branch: number): readonly number[] {
  const { min, max } = NEWYEAR_PUBLIC_BIRTH_YEARS;
  return Array.from({ length: max - min + 1 }, (_, i) => min + i).filter((year) => yearGanji(year).branch === branch);
}

/** 태어난 해로 보려는 해의 나이를 낸다. `full` 은 생일이 지난 뒤의 만 나이, `counted` 는 태어난 해를 한 살로 세는 나이다. */
export function ageInTargetYear(birthYear: number): { readonly full: number; readonly counted: number } {
  const full = NEWYEAR_TARGET_YEAR - birthYear;
  return { full, counted: full + 1 };
}

/** 보려는 해에 그 띠가 삼재의 어느 해인지 낸다. */
export function targetYearStage(branch: number): SamjaeStage {
  return samjaeStage(branch, yearGanji(NEWYEAR_TARGET_YEAR).branch);
}

/** 브라우저가 입력을 탭 안에만 둘 때 쓰는 저장 이름이다. 서버는 쓰지 않는다. */
export const NEWYEAR_INPUT_STORAGE_KEY = "crossfate.newyear.input";
