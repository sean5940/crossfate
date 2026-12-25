/** 조각보 첫 화면의 문구를 언어로 고른다. */
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { dateToolCopy } from "@/content/date-tools";
import { featureExpressions } from "@/content/expressions";
import { HWANGAP_ENTRY } from "@/content/hwangap/entry";
import { KOREAN_NAME_ENTRY } from "@/content/korean-name/entry";
import { NAME_MATCH_ENTRY } from "@/content/name-match/entry";
import { PAIR_MATCH_ENTRY } from "@/content/pair-match/entry";
import { ZODIAC_MATCH_ENTRY } from "@/content/zodiac-match/entry";
import type { AppLocale } from "@/i18n/config";
import en from "@/i18n/en/home-jogakbo.json";
import ko from "@/i18n/ko/home-jogakbo.json";
import { isKoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { LOCALE_SCREENS } from "@/i18n/locale-screens";
import { isMatchPageLocale } from "@/i18n/match-page-locales";
import { isNameMatchLocale } from "@/i18n/name-match-locales";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import { isZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import type { DateTool } from "@/lib/date-tools/entries";
import type { FeatureEntry, FeatureEntryKey } from "@/lib/home/feature-entries";
import { screenMessages } from "@/lib/i18n/stretch";
// 이 모듈이 서버 쪽 `newyear-copy` 에 한국어·영어 밖 언어의 문구를 채운다.
import "@/server/newyear/locale-packs";

type HomeJogakboCopy = (typeof ko)["homeJogakbo"];

const COPY: Readonly<Record<AppLocale, HomeJogakboCopy>> = screenMessages({
  ko: ko.homeJogakbo,
  en: en.homeJogakbo,
  ja: LOCALE_SCREENS.ja.homeJogakbo,
  "zh-hant": LOCALE_SCREENS["zh-hant"].homeJogakbo,
  th: LOCALE_SCREENS.th.homeJogakbo,
  vi: LOCALE_SCREENS.vi.homeJogakbo,
});

export function homeJogakboCopy(locale: AppLocale): HomeJogakboCopy {
  return COPY[locale];
}

interface FeatureCopy {
  name: string;
  desc: string;
}

/** 결과 화면 입구와 글이 갈리지 않게 날짜 도구의 입구 글을 함께 쓴다. */
const DATE_TOOL_OF: Readonly<Partial<Record<FeatureEntryKey, DateTool>>> = {
  manseryeok: "manse",
  iljin: "iljin",
  taekil: "taekil",
};

/** 한국어에만 따로 적는 기능 입구 글이다. */
export const HOME_FEATURE_COPY_KO: Readonly<Partial<Record<FeatureEntryKey, FeatureCopy>>> = {
  newyear: { name: "2027 신년 운세", desc: "토정비결과 띠·삼재로 올해를 봐요" },
  age: { name: "만 나이 계산기", desc: "태어난 날로 오늘 나이와 띠를 봐요" },
  hwangap: HWANGAP_ENTRY,
};

/** 입구 하나의 이름과 설명이다. 날짜 도구 셋은 모든 언어가 도구의 글을 쓴다. 나머지 영어는 표현 자료의 이름을 잇고 첫 기능의 소개를 쓴다. 글이 없으면 null 이다. */
export function homeFeatureCopy(locale: AppLocale, entry: FeatureEntry): FeatureCopy | null {
  const tool = DATE_TOOL_OF[entry.key];
  if (tool !== undefined) {
    const { name, entry: desc } = dateToolCopy(locale).tools[tool];
    return screenMessages({ name, desc });
  }
  if (entry.key === "pair_match") return isMatchPageLocale(locale) ? screenMessages(PAIR_MATCH_ENTRY[locale]) : null;
  if (entry.key === "zodiac_match") return isZodiacMatchLocale(locale) ? screenMessages(ZODIAC_MATCH_ENTRY[locale]) : null;
  if (entry.key === "name_match") return isNameMatchLocale(locale) ? screenMessages(NAME_MATCH_ENTRY[locale]) : null;
  if (locale === "ko") return screenMessages(HOME_FEATURE_COPY_KO[entry.key] ?? null);
  if (entry.key === "korean_name") return isKoreanNameIndexedLocale(locale) ? screenMessages(KOREAN_NAME_ENTRY[locale]) : null;
  // 신년 화면은 번역을 마친 언어마다 입구 글을 함께 갖는다.
  if (entry.key === "newyear" && locale !== "en" && isNewyearLocale(locale)) {
    const { name, desc } = newyearCopy(locale).entry;
    return screenMessages({ name, desc });
  }
  // 그 밖의 기능 화면은 일본어·번체·태국어·베트남어에 아직 없어 여기까지 오지 않는다. 자료는 일본어만 먼저 있다.
  const expressions = featureExpressions(locale === "ja" ? "ja" : "en");
  const first = entry.covers[0];
  if (first === undefined) return null;
  return screenMessages({
    name: entry.covers.map((key) => expressions[key].name.value).join(" · "),
    desc: expressions[first].intro,
  });
}
