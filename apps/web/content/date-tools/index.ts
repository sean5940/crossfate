/**
 * 만세력·오늘의 일진·택일과 손 없는 날의 언어별 글이다. 글은 `copy/<언어>.json` 에 있고 한국어 파일이 곧 타입이다.
 * 여섯 언어 글이 다 딸려 오므로 서버에서만 부른다. 브라우저에는 페이지가 고른 한 언어의 `dateToolScreenCopy` 만 넘긴다.
 * 하루 글과 까닭 글은 결과를 그릴 때 `lib/date-tools/texts.ts` 가 따로 받는다.
 */
import { branchName, sajuElementName, stemName, tenGodName } from "@crossfate/narrate";

import type { AppLocale } from "@/i18n/config";

import en from "./copy/en.json";
import ja from "./copy/ja.json";
import ko from "./copy/ko.json";
import th from "./copy/th.json";
import vi from "./copy/vi.json";
import zhHant from "./copy/zh-hant.json";
import { BRANCHES, ELEMENTS, STEMS, TEN_GODS, type Branch, type SajuElement, type Stem, type TenGod } from "./codes";

export type DateToolCopy = typeof ko;
export type DateCopy = DateToolCopy["date"];
export type SonnalCopy = DateToolCopy["sonnal"];

const COPY: Readonly<Record<AppLocale, DateToolCopy>> = { ko, en, ja, "zh-hant": zhHant, th, vi };

export function dateToolCopy(locale: AppLocale): DateToolCopy {
  return COPY[locale];
}

/** 엔진이 한국어 낱말로 내는 값의 그 언어 이름이다. */
export interface DateToolNames {
  stems: Readonly<Record<Stem, string>>;
  branches: Readonly<Record<Branch, string>>;
  elements: Readonly<Record<SajuElement, string>>;
  tenGods: Readonly<Record<TenGod, string>>;
}

export type DateToolScreenCopy = DateToolCopy["screen"] & {
  locale: AppLocale;
  date: DateCopy;
  names: DateToolNames;
};

function named<K extends string>(codes: readonly K[], name: (code: K) => string): Record<K, string> {
  return Object.fromEntries(codes.map((code) => [code, name(code)])) as Record<K, string>;
}

/** 브라우저 화면 하나가 쓰는 글이다. 사주 이름은 개인 결과와 같은 이름표를 쓴다. */
export function dateToolScreenCopy(locale: AppLocale): DateToolScreenCopy {
  const { screen, date } = COPY[locale];
  return {
    ...screen,
    locale,
    date,
    names: {
      stems: named(STEMS, (code) => stemName(code, locale)),
      branches: named(BRANCHES, (code) => branchName(code, locale)),
      elements: named(ELEMENTS, (code) => sajuElementName(code, locale)),
      tenGods: named(TEN_GODS, (code) => tenGodName(code, locale)),
    },
  };
}
