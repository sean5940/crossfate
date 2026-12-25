/** 첫 화면 기능 입구 표다(ADR-0078 2.6·6절). 새 기능 화면을 내는 에픽이 자기 줄의 `path` 와 `uxKey` 를 채운다. 순수 모듈이다. */
import type { FeatureExpressionKey } from "@/content/expressions/types";
import type { AppLocale } from "@/i18n/config";
import type { OperatorLocale } from "@/i18n/locale-route";
import { publicPath } from "@/i18n/public-path";
import { hasLocaleRoute } from "@/lib/i18n/language-links";

export type FeatureEntryKey = "newyear" | "manseryeok" | "iljin" | "taekil" | "age" | "korean_name";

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
  // 한국어 화면은 외국인 친구에게 지어 주는 도구라 입구 글을 두지 않는다. 글이 없으면 목록이 줄을 건너뛴다.
  { key: "korean_name", covers: [], path: "/korean-name", uxKey: "ux.korean_name.01.home_entry" },
];

/** 화면이 있고 그 언어가 열린 입구만 주소를 붙여 낸다. */
export function openFeatureEntries(
  locale: AppLocale,
  open: readonly OperatorLocale[],
): readonly (FeatureEntry & { href: string })[] {
  const operator = open.find((opened) => opened === locale);
  if (operator === undefined) return [];
  return FEATURE_ENTRIES.flatMap((entry) =>
    entry.path !== null && hasLocaleRoute(operator, entry.path)
      ? [{ ...entry, href: publicPath(locale, entry.path) }]
      : [],
  );
}
