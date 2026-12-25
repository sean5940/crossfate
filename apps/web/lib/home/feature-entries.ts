/** 첫 화면 기능 입구 표다(ADR-0078 2.6·6절). 새 기능 화면을 내는 에픽이 자기 줄의 `path` 와 `uxKey` 를 채운다. 순수 모듈이다. */
import type { FeatureExpressionKey } from "@/content/expressions/types";
import type { AppLocale } from "@/i18n/config";
import { isKoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import type { OperatorLocale } from "@/i18n/locale-route";
import { publicPath } from "@/i18n/public-path";
import { hasLocaleRoute } from "@/lib/i18n/language-links";

export type FeatureEntryKey = "newyear" | "manseryeok" | "iljin" | "taekil" | "age" | "hwangap" | "pair_match" | "zodiac_match" | "name_match" | "korean_name";

export interface FeatureEntry {
  key: FeatureEntryKey;
  covers: readonly FeatureExpressionKey[];
  /** null 이면 아직 화면이 없는 기능이다. */
  path: string | null;
  uxKey: string | null;
}

export const FEATURE_ENTRIES: readonly FeatureEntry[] = [
  {
    key: "newyear",
    // 토정비결과 띠·삼재를 한 화면이 함께 받는다(ADR-0077 2.1).
    covers: ["tojeong", "ddi_samjae"],
    path: "/newyear",
    uxKey: "ux.crossfate_s3_design_md.01.feature_newyear",
  },
  {
    key: "manseryeok",
    covers: ["manseryeok"],
    path: "/manse",
    uxKey: "ux.crossfate_s3_design_md.01.feature_manseryeok",
  },
  { key: "iljin", covers: ["iljin"], path: "/iljin", uxKey: "ux.crossfate_s3_design_md.01.feature_iljin" },
  { key: "taekil", covers: ["taekil"], path: "/taekil", uxKey: "ux.crossfate_s3_design_md.01.feature_taekil" },
  { key: "age", covers: [], path: "/age", uxKey: "ux.birth_year.01.home_entry" },
  { key: "hwangap", covers: [], path: "/hwangap", uxKey: "ux.hwangap.01.home_entry" },
  { key: "pair_match", covers: [], path: "/match", uxKey: "ux.pair_match.01.home_entry" },
  { key: "zodiac_match", covers: [], path: "/zodiac-match", uxKey: "ux.zodiac_match.01.home_entry" },
  { key: "name_match", covers: [], path: "/name-match", uxKey: "ux.name_match.01.home_entry" },
  { key: "korean_name", covers: [], path: "/korean-name", uxKey: "ux.korean_name.01.home_entry" },
];

/** 한국 이름의 한국어 화면은 외국인 친구에게 지어 주는 도구라 첫 화면에 입구를 두지 않는다. */
function hasHomeEntry(key: FeatureEntryKey, locale: AppLocale): boolean {
  return key !== "korean_name" || isKoreanNameIndexedLocale(locale);
}

/** 화면이 있고 그 언어가 열린 입구만 주소를 붙여 낸다. */
export function openFeatureEntries(
  locale: AppLocale,
  open: readonly OperatorLocale[],
): readonly (FeatureEntry & { href: string })[] {
  const operator = open.find((opened) => opened === locale);
  if (operator === undefined) return [];
  return FEATURE_ENTRIES.flatMap((entry) =>
    entry.path !== null && hasHomeEntry(entry.key, locale) && hasLocaleRoute(operator, entry.path)
      ? [{ ...entry, href: publicPath(locale, entry.path) }]
      : [],
  );
}
