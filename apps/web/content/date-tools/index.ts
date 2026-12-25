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
  /** 한자를 어떻게 읽는지다. 한자 이름이 곧 읽는 이름인 언어는 칸이 null 이다. */
  sounds: { stems: Readonly<Record<Stem, string | null>>; branches: Readonly<Record<Branch, string | null>> };
};

function named<K extends string>(codes: readonly K[], name: (code: K) => string): Record<K, string> {
  return Object.fromEntries(codes.map((code) => [code, name(code)])) as Record<K, string>;
}

/**
 * 영어 화면의 간지 이름이다. 한국 사주를 찾아온 사람은 Gap, Eul 처럼 국어 로마자로 적은 이름을 본다.
 * 개인 결과는 중국식 이름(Jia)을 써서, 만세력의 일간 표가 두 이름을 나란히 적어 이어 준다.
 */
const KOREAN_ROMAN = {
  stems: ["Gap", "Eul", "Byeong", "Jeong", "Mu", "Gi", "Gyeong", "Sin", "Im", "Gye"],
  branches: ["ja", "chuk", "in", "myo", "jin", "sa", "o", "mi", "sin", "yu", "sul", "hae"],
} as const;

/** 일본어 음독이다. */
const JAPANESE_ON = {
  stems: ["コウ", "オツ", "ヘイ", "テイ", "ボ", "キ", "コウ", "シン", "ジン", "キ"],
  branches: ["シ", "チュウ", "イン", "ボウ", "シン", "シ", "ゴ", "ビ", "シン", "ユウ", "ジュツ", "ガイ"],
} as const;

function ganjiNames(locale: AppLocale): Pick<DateToolScreenCopy["names"], "stems" | "branches"> {
  if (locale === "en") {
    return {
      stems: named(STEMS, (code) => KOREAN_ROMAN.stems[STEMS.indexOf(code)] ?? ""),
      branches: named(BRANCHES, (code) => KOREAN_ROMAN.branches[BRANCHES.indexOf(code)] ?? ""),
    };
  }
  return {
    stems: named(STEMS, (code) => stemName(code, locale)),
    branches: named(BRANCHES, (code) => branchName(code, locale)),
  };
}

function ganjiSounds(locale: AppLocale): DateToolScreenCopy["sounds"] {
  if (locale !== "ja" && locale !== "zh-hant") return ganjiNames(locale);
  const read = <K extends string>(codes: readonly K[], sounds: readonly string[]) =>
    Object.fromEntries(codes.map((code, at) => [code, locale === "ja" ? (sounds[at] ?? null) : null])) as Record<K, string | null>;
  return { stems: read(STEMS, JAPANESE_ON.stems), branches: read(BRANCHES, JAPANESE_ON.branches) };
}

/** 브라우저 화면 하나가 쓰는 글이다. 오행과 십신 이름은 개인 결과와 같은 이름표를 쓴다. */
export function dateToolScreenCopy(locale: AppLocale): DateToolScreenCopy {
  const { screen, date } = COPY[locale];
  return {
    ...screen,
    locale,
    date,
    names: {
      ...ganjiNames(locale),
      elements: named(ELEMENTS, (code) => sajuElementName(code, locale)),
      tenGods: named(TEN_GODS, (code) => tenGodName(code, locale)),
    },
    sounds: ganjiSounds(locale),
  };
}
