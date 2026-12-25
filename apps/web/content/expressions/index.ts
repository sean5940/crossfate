/** 언어에 맞는 표현 자료를 고른다(ADR-0074 6절). 순수 모듈이다. */
import { FEATURE_EXPRESSIONS_EN } from "./features.en";
import { FEATURE_EXPRESSIONS_JA } from "./features.ja";
import { OMIKUJI_EXPRESSIONS_EN } from "./omikuji.en";
import { OMIKUJI_EXPRESSIONS_JA } from "./omikuji.ja";
import { OMIKUJI_EXPRESSIONS_TH } from "./omikuji.th";
import { OMIKUJI_EXPRESSIONS_VI } from "./omikuji.vi";
import { OMIKUJI_EXPRESSIONS_ZH_HANT } from "./omikuji.zh-hant";
import type { ExpressionLocale, FeatureExpressionPack, OmikujiExpressionPack, OmikujiExpressionPackV2, SantongTextLocale } from "./types";

/** 산통 화면이 쓰는 자료다. `SANTONG_LOCALES` 에 언어를 더하면 여기에도 자료를 이어야 타입이 맞는다. */
const SANTONG_PACKS: Readonly<Record<SantongTextLocale, OmikujiExpressionPackV2>> = {
  en: OMIKUJI_EXPRESSIONS_EN,
  ja: OMIKUJI_EXPRESSIONS_JA,
  "zh-hant": OMIKUJI_EXPRESSIONS_ZH_HANT,
  th: OMIKUJI_EXPRESSIONS_TH,
  vi: OMIKUJI_EXPRESSIONS_VI,
};

const FEATURE_PACKS: Readonly<Record<ExpressionLocale, FeatureExpressionPack>> = {
  en: FEATURE_EXPRESSIONS_EN,
  ja: FEATURE_EXPRESSIONS_JA,
};

export function santongExpressions(locale: SantongTextLocale): OmikujiExpressionPackV2 {
  return SANTONG_PACKS[locale];
}

export function omikujiExpressions(locale: ExpressionLocale): OmikujiExpressionPack {
  return SANTONG_PACKS[locale];
}

export function featureExpressions(locale: ExpressionLocale): FeatureExpressionPack {
  return FEATURE_PACKS[locale];
}

/** 자료 파일의 저장소 상대 경로다. 시험이 원문을 읽어 확률이나 차례를 적은 칸이 없는지 본다. */
export const OMIKUJI_EXPRESSION_FILES: readonly string[] = [
  "apps/web/content/expressions/omikuji.en.ts",
  "apps/web/content/expressions/omikuji.ja.ts",
  "apps/web/i18n/ja/santong-slips.json",
  "apps/web/content/expressions/omikuji.zh-hant.ts",
  "apps/web/i18n/zh-hant/santong-slips.json",
  "apps/web/content/expressions/omikuji.th.ts",
  "apps/web/i18n/th/santong-slips.json",
  "apps/web/content/expressions/omikuji.vi.ts",
  "apps/web/i18n/vi/santong-slips.json",
  "apps/web/content/expressions/features.en.ts",
  "apps/web/content/expressions/features.ja.ts",
];
