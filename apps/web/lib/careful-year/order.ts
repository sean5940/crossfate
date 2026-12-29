/** 언어마다 나라를 보이는 차례다. 그 언어를 쓰는 사람의 나라가 맨 앞이다. 서버와 브라우저가 같이 쓴다. */
import type { CarefulCountry } from "@crossfate/engines/birth-year/careful-years";

import type { CarefulYearLocale } from "@/i18n/careful-year-locales";

export const COUNTRY_ORDER: Readonly<Record<CarefulYearLocale, readonly CarefulCountry[]>> = {
  ko: ["korea", "japan", "taiwan", "thailand"],
  en: ["taiwan", "japan", "thailand", "korea"],
  ja: ["japan", "korea", "taiwan", "thailand"],
  "zh-hant": ["taiwan", "japan", "korea", "thailand"],
  th: ["thailand", "taiwan", "japan", "korea"],
};

/** 띠를 보는 세 나라다. 일본 액년은 나이로 세어 띠의 판과 표에 없다. */
export type SignCountry = Exclude<CarefulCountry, "japan">;

export const signCountries = (locale: CarefulYearLocale): readonly SignCountry[] => COUNTRY_ORDER[locale].filter((country): country is SignCountry => country !== "japan");

/** 태어난 해의 답을 적는 줄이다. 한국은 삼재 아래에 아홉수를 붙인다. */
export type AnswerRow = CarefulCountry | "nines";

export const answerRows = (locale: CarefulYearLocale): readonly AnswerRow[] => COUNTRY_ORDER[locale].flatMap((country): readonly AnswerRow[] => (country === "korea" ? ["korea", "nines"] : [country]));

/** 앞으로 열두 해의 조각 띠에 놓는 줄이다. 일본은 남녀의 나이가 달라 두 줄이다. */
export type StripRow = "korea" | "nines" | "man" | "woman" | "taiwan" | "thailand";

export const stripRows = (locale: CarefulYearLocale): readonly StripRow[] =>
  COUNTRY_ORDER[locale].flatMap((country): readonly StripRow[] => (country === "korea" ? ["korea", "nines"] : country === "japan" ? ["man", "woman"] : [country]));
