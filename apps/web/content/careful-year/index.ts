/** 네 나라의 조심하는 해 쪽(`/careful-year`)의 글이다. 언어마다 새로 썼고 서버에서만 부른다. 브라우저 부품에는 쓰는 글만 넘긴다. */
import type { CarefulYearLocale } from "@/i18n/careful-year-locales";

import en from "./en.json";
import ja from "./ja.json";
import ko from "./ko.json";
import th from "./th.json";
import zhHant from "./zh-hant.json";

/** `when` 은 그해에 그 말이 맞을 때만 보이는 물음이다. `split` 은 대만의 두 명단이 갈리는 해, `some` 은 태국에서 일부만 넣는 띠가 있는 해다. */
export interface CarefulYearQuestion {
  when?: string;
  q: string;
  a: string;
}

export interface CarefulYearCopy extends Omit<typeof ko, "faq" | "home"> {
  /** 태어난 해를 띠마다 늘어놓는 글이다. 일본어는 액년 나이표가 이 일을 해서 길만 있다. */
  home: { link: string; title?: string; born?: string };
  faq: { title: string; items: readonly CarefulYearQuestion[] };
}

const COPY: Readonly<Record<CarefulYearLocale, CarefulYearCopy>> = { ko, en, ja, "zh-hant": zhHant, th };

export function carefulYearCopy(locale: CarefulYearLocale): CarefulYearCopy {
  return COPY[locale];
}
