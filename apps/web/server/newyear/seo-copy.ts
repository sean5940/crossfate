/** 신년 화면의 검색 제목·설명 틀이다. `{year}` 는 보려는 해, `{name}` 은 그 언어의 띠 이름, `{years}` 는 그 띠에 드는 해들, `{from}`·`{to}` 는 그 처음과 끝이다. `{ce}` 는 불기로 적는 태국어가 곁에 적는 서기, `{clash}` 는 대만과 태국이 따로 세는 띠의 이름표다. 일부에서만 넣는 띠에도 이름표가 있다. */
import type { NewyearLocale } from "@/i18n/newyear-locales";

import { newyearPack } from "./locale-packs";

export interface NewyearSeoCopy {
  entryTitle: string;
  entryDescription: string;
  familyTitle: string;
  familyDescription: string;
  ddiTitle: string;
  ddiDescription: string;
  ddiHeading: string;
  /** 어느 명단에도 없는 띠일 때 `{clash}` 에 넣는 말이다. */
  ddiClear?: string;
}

const KO: NewyearSeoCopy = {
  entryTitle: "{year} 신년 운세 무료 · 토정비결과 띠별 삼재 · 교차운세",
  entryDescription: "생년월일이나 태어난 해만 넣으면 {year} 정미년 토정비결 총평과 열두 달 운세, 내 띠와 삼재를 무료로 봐요.",
  familyTitle: "{year} 가족 띠와 삼재 한눈에 보기 · 교차운세",
  familyDescription: "가족이 태어난 해만 넣으면 사람마다 띠와 {year} 삼재 여부, 한 줄 띠 운세를 표 하나로 봐요. 여덟 명까지 무료예요.",
  ddiTitle: "{year}년 {name} 운세, {from}~{to}년생 태어난 해별 풀이 · 교차운세",
  ddiDescription: "{year} 정미년 {name}의 한 해 운세와 삼재 여부, {years}년생 {name}의 나이를 무료로 확인하세요.",
  ddiHeading: "{year} {name} 운세",
};

const EN: NewyearSeoCopy = {
  entryTitle: "Free {year} Korean New Year Fortune | Crossfate",
  entryDescription:
    "Enter a birth date or just a birth year for a free {year} Korean New Year fortune: the year ahead, all twelve months, your zodiac sign and samjae.",
  familyTitle: "Family Zodiac Signs and Samjae in {year} | Crossfate",
  familyDescription:
    "Enter the birth years of two to eight people to see each Korean zodiac sign, whether {year} is a samjae year for it, and one line about the year. Free.",
  ddiTitle: "{year} {name} Fortune by Birth Year, {from} to {to} | Crossfate",
  ddiDescription:
    "Free {year} Korean New Year fortune for the {name}: the year ahead, whether it is a samjae year, and how old everyone born in this sign turns.",
  ddiHeading: "{year} {name} Fortune",
};

export function newyearSeoCopy(locale: NewyearLocale): NewyearSeoCopy {
  return newyearPack(locale)?.seo ?? (locale === "ko" ? KO : EN);
}
