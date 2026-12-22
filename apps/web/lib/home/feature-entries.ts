/** 첫 화면 기능 입구 표의 자리다(ADR-0078 2.6·6절). 아직 비어 있어 입구를 하나도 내지 않는다. 순수 모듈이다. */
import type { FeatureExpressionKey } from "@/content/expressions/types";
import type { AppLocale } from "@/i18n/config";
import type { OperatorLocale } from "@/i18n/locale-route";

export type FeatureEntryKey = "newyear" | "manseryeok" | "iljin" | "taekil";

export interface FeatureEntry {
  key: FeatureEntryKey;
  covers: readonly FeatureExpressionKey[];
  /** null 이면 아직 화면이 없는 기능이다. */
  path: string | null;
  uxKey: string | null;
}

export const FEATURE_ENTRIES: readonly FeatureEntry[] = [];

/** 화면이 있고 그 언어가 열린 입구만 주소를 붙여 낸다. */
export function openFeatureEntries(
  locale: AppLocale,
  open: readonly OperatorLocale[],
): readonly (FeatureEntry & { href: string })[] {
  void [locale, open];
  return [];
}
