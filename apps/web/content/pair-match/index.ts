/** `/match` 의 언어별 글이다. 언어를 다 싣고 있으므로 서버에서만 부르고 브라우저에는 한 언어의 `pairToolCopy` 만 넘긴다. */
import { pack } from "@crossfate/narrate";

import { dateToolScreenCopy } from "@/content/date-tools";
import type { MatchPageLocale } from "@/i18n/match-page-locales";
import { isZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import type { PairAxisId } from "@/lib/pair-match/read";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { newyearDdiName } from "@/server/newyear/ddi-names";
import { signNames } from "@/server/zodiac-match/names";

import en from "./copy/en.json";
import ja from "./copy/ja.json";
import ko from "./copy/ko.json";
import th from "./copy/th.json";
import zhHant from "./copy/zh-hant.json";
import type { PairCopy, PairToolCopy } from "./types";

const COPY: Readonly<Record<MatchPageLocale, PairCopy>> = { ko, en, ja, "zh-hant": zhHant, th };

/** 글을 마지막으로 고친 날이다. 화면과 구조화 데이터가 함께 읽는다. */
export const PAIR_MATCH_UPDATED = "2026-12-26";

export function pairCopy(locale: MatchPageLocale): PairCopy {
  return COPY[locale];
}

/** 띠 이름이다. 번체와 태국어는 「띠」 를 뜻하는 말이 이 화면의 글에 이미 붙어 있어 신년 화면의 맨 이름을 읽는다. */
export function signNamesOf(locale: MatchPageLocale): readonly string[] {
  const bare = locale === "zh-hant" || locale === "th";
  return !bare && isZodiacMatchLocale(locale) ? signNames(locale).full : DDI_SLUGS.map((_, branch) => newyearDdiName(locale, branch));
}

/** 화면 하나가 쓰는 글이다. 다섯 칸의 글은 저장된 궁합 화면과 같은 것을 읽는다. */
export function pairToolCopy(locale: MatchPageLocale): PairToolCopy {
  const { titles, copy } = pack(locale).match;
  const { names, sounds, birth } = dateToolScreenCopy(locale);
  const lines = copy as Readonly<Record<PairAxisId, PairToolCopy["axisLines"][PairAxisId]>>;
  const { M1, M2, M3, M4, M5 } = lines;
  const { tool, born } = COPY[locale];
  return {
    ...tool,
    born: born === undefined ? null : { ...born, cityExample: birth.placeExample, cityEmpty: birth.cityEmpty, cityLoading: birth.cityLoading },
    stems: names.stems,
    branches: names.branches,
    sounds,
    romanized: names.stems.갑.length > 1,
    signNames: signNamesOf(locale),
    axisTitles: { M1: titles.M1, M2: titles.M2, M3: titles.M3, M4: titles.M4, M5: titles.M5 },
    axisLines: { M1, M2, M3, M4, M5 },
  };
}

