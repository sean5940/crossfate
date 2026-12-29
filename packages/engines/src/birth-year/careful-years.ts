/**
 * 한국과 일본과 대만과 태국이 어느 해를 조심하는 해로 보는지 센다.
 *
 * 한국과 대만과 태국은 띠와 해의 지지(쥐 0 ~ 돼지 11)를 견주고 일본은 나이로 센다. 브라우저의 입력 도구도 이 파일만
 * 따로 가져온다(`@crossfate/engines/birth-year/careful-years`). 그래서 음력 표나 절기 표를 부르지 않는다. 시계를 읽지 않는다.
 */
import { samjaeStage, type SamjaeStage } from "../newyear/samjae";
import { HAE_PAIRS, HYEONG_PAIRS, inPairs, PA_PAIRS } from "../zodiac-match/pairs";
import { countingAge } from "./age";

/** 그해의 지지다. 1900년이 쥐의 해다. */
export const yearBranch = (year: number): number => (((year - 4) % 12) + 12) % 12;

/** 띠에서 해까지 시계 방향으로 몇 칸인지다. */
const stepsBetween = (sign: number, year: number): number => (((year - sign) % 12) + 12) % 12;

/** 대만에서 태세와 엮인다고 부르는 사이다. 순서는 부르는 차례다. */
export type TaiSuiName = "self" | "opposite" | "punish" | "break" | "harm";

/** 그 띠가 그해에 태세와 엮이는 사이를 모두 낸다. 소띠와 양의 해처럼 둘이 겹칠 수 있다. */
export function taiSuiNames(sign: number, year: number): readonly TaiSuiName[] {
  const steps = stepsBetween(sign, year);
  return [
    ...(steps === 0 ? (["self"] as const) : []),
    ...(steps === 6 ? (["opposite"] as const) : []),
    ...(inPairs(HYEONG_PAIRS, sign, year) ? (["punish"] as const) : []),
    ...(inPairs(PA_PAIRS, sign, year) ? (["break"] as const) : []),
    ...(inPairs(HAE_PAIRS, sign, year) ? (["harm"] as const) : []),
  ];
}

/** 그해에서 앞뒤로 세 칸 떨어진 띠다. */
const isThird = (sign: number, year: number): boolean => stepsBetween(sign, year) % 6 === 3;

/**
 * 대만의 범태세다. 명단을 짜는 법이 둘이라 한쪽에만 드는 띠가 있다.
 * - `self`·`opposite`·`side` 는 두 법에 모두 든다.
 * - `harm` 은 언론의 명단에 있고 절의 명단에서 흔히 빠진다.
 * - `temple` 은 세 칸씩 세는 절의 명단에만 있다.
 */
export type TaiSuiTie = "self" | "opposite" | "side" | "harm" | "temple";

export function taiSuiTie(sign: number, year: number): TaiSuiTie | null {
  const names = taiSuiNames(sign, year);
  if (names.includes("self")) return "self";
  if (names.includes("opposite")) return "opposite";
  if (isThird(sign, year)) return names.length > 0 ? "side" : "temple";
  return names.length > 0 ? "harm" : null;
}

/** 태국의 삐총이다. `direct` 는 맞은편 띠, `joint` 는 함께 세는 세 띠다. `some` 은 용띠 같은 한 띠를 빼고 대신 넣는 곳이 있는 띠다. */
export type PiChongTie = "direct" | "joint" | "some";

export function piChongTie(sign: number, year: number): PiChongTie | null {
  const steps = stepsBetween(sign, year);
  if (steps === 6) return "direct";
  if (steps === 0 || isThird(sign, year)) return "joint";
  return inPairs(HAE_PAIRS, sign, year) ? "some" : null;
}

export type Sex = "man" | "woman";

/** 신사본청이 적은 세는나이다. 여자의 61은 괄호 안에 있어 빼는 곳이 있다. */
export const YAKUDOSHI_AGES: Readonly<Record<Sex, readonly number[]>> = { man: [25, 42, 61], woman: [19, 33, 37, 61] };
const BRACKETED_AGE = 61;
export const isBracketed = (sex: Sex, mainAge: number): boolean => sex === "woman" && mainAge === BRACKETED_AGE;

/** `before` 는 앞 해, `main` 은 본액, `after` 는 뒤 해다. `maybe` 는 넣는 곳과 빼는 곳이 갈리는 여자 61살과 그 앞뒤 해다. */
export type YakudoshiRole = "before" | "main" | "maybe" | "after";

export interface Yakudoshi {
  role: YakudoshiRole;
  /** 그해의 세는나이다. */
  age: number;
  /** 이 해가 딸린 본액의 나이다. */
  mainAge: number;
}

/** 일본의 액년이다. 띠와 달리 나이로 센다. */
export function yakudoshi(sex: Sex, birthYear: number, year: number): Yakudoshi | null {
  const age = countingAge(birthYear, year);
  const mainAge = YAKUDOSHI_AGES[sex].find((one) => Math.abs(age - one) <= 1);
  if (mainAge === undefined) return null;
  if (isBracketed(sex, mainAge)) return { role: "maybe", age, mainAge };
  return { role: age === mainAge ? "main" : age < mainAge ? "before" : "after", age, mainAge };
}

/** 한국의 아홉수다. 9, 19, 29처럼 아홉이 든 나이다. */
export const isNinesYear = (birthYear: number, year: number): boolean => countingAge(birthYear, year) % 10 === 9;

/** `signYear` 는 띠를 가르는 해다. 설날 전에 태어났으면 태어난 해보다 하나 작다. */
export interface CarefulPerson {
  birthYear: number;
  signYear: number;
  sex: Sex;
}

/** 한 사람이 그해에 네 나라에서 어떻게 세어지는지다. */
export interface CarefulYear {
  year: number;
  korea: SamjaeStage;
  japan: Yakudoshi | null;
  taiwan: TaiSuiTie | null;
  thailand: PiChongTie | null;
}

export function carefulYear({ birthYear, signYear, sex }: CarefulPerson, year: number): CarefulYear {
  const sign = yearBranch(signYear);
  const at = yearBranch(year);
  return { year, korea: samjaeStage(sign, at), japan: yakudoshi(sex, birthYear, year), taiwan: taiSuiTie(sign, at), thailand: piChongTie(sign, at) };
}

export const CAREFUL_COUNTRIES = ["korea", "japan", "taiwan", "thailand"] as const;
export type CarefulCountry = (typeof CAREFUL_COUNTRIES)[number];

/** `full` 은 두루 꼽는 해다. `part` 는 한쪽 명단에만 있거나 본액에 딸린 앞뒤 해다. */
export type CarefulWeight = "full" | "part" | "none";

const PART_TIES: readonly string[] = ["harm", "temple", "some", "before", "after", "maybe"];
const weigh = (tie: string | null): CarefulWeight => (tie === null || tie === "none" ? "none" : PART_TIES.includes(tie) ? "part" : "full");

export function carefulWeight(country: CarefulCountry, one: CarefulYear): CarefulWeight {
  return weigh(country === "japan" ? (one.japan?.role ?? null) : one[country]);
}

/** `year` 의 다음 해부터 `within` 해 안에서 처음 맞는 해다. */
function firstAfter(year: number, within: number, holds: (one: number) => boolean): number | null {
  return Array.from({ length: within }, (_, index) => year + 1 + index).find(holds) ?? null;
}

/** 다음에 돌아오는 해다. 한국은 들삼재, 일본은 본액(여자 61살 포함)의 해다. 일본은 나이가 지나면 없다. */
export function nextCareful(country: CarefulCountry, person: CarefulPerson, year: number): number | null {
  if (country === "japan") {
    return firstAfter(year, BRACKETED_AGE, (one) => YAKUDOSHI_AGES[person.sex].includes(countingAge(person.birthYear, one)));
  }
  return firstAfter(year, 12, (one) => {
    const found = carefulYear(person, one);
    return country === "korea" ? found.korea === "deul" : carefulWeight(country, found) === "full";
  });
}

export const nextNinesYear = (birthYear: number, year: number): number => firstAfter(year, 10, (one) => isNinesYear(birthYear, one)) ?? year;

/**
 * 「네 나라 가운데 몇 곳」 을 셀 때의 무게다. 한국은 삼재와 아홉수 가운데 하나만 들어도 꼽는다.
 * 일본은 본액만 세고 앞뒤 해는 세지 않는다. 넣는 곳이 갈리는 여자 61살도 그 앞뒤 해는 빼고 센다.
 */
export function countedWeight(country: CarefulCountry, person: CarefulPerson, year: number): CarefulWeight {
  const one = carefulYear(person, year);
  if (country === "korea" && isNinesYear(person.birthYear, year)) return "full";
  if (country === "japan" && one.japan !== null && one.japan.age !== one.japan.mainAge) return "none";
  return carefulWeight(country, one);
}

/** 네 나라가 모두 꼽는 태어난 해다. 세는나이 19살 여자는 아홉수이자 액년이고 띠의 맞은편 해라 해마다 든다. */
export function carefulEverywhere(year: number): readonly { birthYear: number; man: boolean; woman: boolean }[] {
  return Array.from({ length: BRACKETED_AGE + 1 }, (_, back) => year - back)
    .map((birthYear) => {
      const everywhere = (sex: Sex) => CAREFUL_COUNTRIES.every((country) => countedWeight(country, { birthYear, signYear: birthYear, sex }, year) === "full");
      return { birthYear, man: everywhere("man"), woman: everywhere("woman") };
    })
    .filter(({ man, woman }) => man || woman)
    .reverse();
}
