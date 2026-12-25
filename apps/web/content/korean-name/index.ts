/**
 * 생일로 받는 한국 이름의 언어별 글이다. 화면 문구는 `copy/<언어>.json`, 이름과 한자의 뜻은 `names/<언어>.json`, 짓는 법 쪽은 `how/<언어>.json` 에 있다.
 * 모든 언어의 글이 딸려 오므로 서버에서만 부른다. 브라우저에는 페이지가 고른 한 언어의 문구만 넘기고 뜻은 `lib/korean-name/load.ts` 가 따로 받는다.
 */
import type { KoreanNameIndexedLocale, KoreanNameLocale } from "@/i18n/korean-name-locales";

import en from "./copy/en.json";
import ja from "./copy/ja.json";
import ko from "./copy/ko.json";
import howEn from "./how/en.json";
import howJa from "./how/ja.json";
import namesEn from "./names/en.json";
import namesJa from "./names/ja.json";
import namesKo from "./names/ko.json";

/** `notes` 는 그 언어에서 한자가 다른 말로 읽히는 이름에 붙이는 한 줄이다. 이름 번호로 찾는다. */
export type KoreanNameCopy = Omit<typeof en, "notes"> & { notes: Readonly<Record<string, string>> };
export type KoreanNameHowCopy = typeof howEn;

/** 이름마다의 뜻과 한자마다의 뜻이다. `say` 는 영어로 소리 나는 대로 적은 글이다. */
export interface NameTexts {
  names: Readonly<Record<string, { meaning: string; say?: string }>>;
  chars: Readonly<Record<string, string>>;
}

const COPY: Readonly<Record<KoreanNameLocale, KoreanNameCopy>> = { ko, en, ja };
const TEXTS: Readonly<Record<KoreanNameLocale, NameTexts>> = { ko: namesKo, en: namesEn, ja: namesJa };
const HOW: Readonly<Record<KoreanNameIndexedLocale, KoreanNameHowCopy>> = { en: howEn, ja: howJa };

export function koreanNameCopy(locale: KoreanNameLocale): KoreanNameCopy {
  return COPY[locale];
}

export function koreanNameTexts(locale: KoreanNameLocale): NameTexts {
  return TEXTS[locale];
}

export function koreanNameHowCopy(locale: KoreanNameIndexedLocale): KoreanNameHowCopy {
  return HOW[locale];
}
