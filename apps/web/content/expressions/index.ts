/** 언어에 맞는 표현 자료를 고른다(ADR-0074 6절). 순수 모듈이다. */
import { FEATURE_EXPRESSIONS_EN } from "./features.en";
import { FEATURE_EXPRESSIONS_JA } from "./features.ja";
import { OMIKUJI_EXPRESSIONS_EN } from "./omikuji.en";
import { OMIKUJI_EXPRESSIONS_JA } from "./omikuji.ja";
import type { ExpressionLocale, FeatureExpressionPack, OmikujiExpressionPack } from "./types";

const OMIKUJI_PACKS: Readonly<Record<ExpressionLocale, OmikujiExpressionPack>> = {
  en: OMIKUJI_EXPRESSIONS_EN,
  ja: OMIKUJI_EXPRESSIONS_JA,
};

const FEATURE_PACKS: Readonly<Record<ExpressionLocale, FeatureExpressionPack>> = {
  en: FEATURE_EXPRESSIONS_EN,
  ja: FEATURE_EXPRESSIONS_JA,
};

export function omikujiExpressions(locale: ExpressionLocale): OmikujiExpressionPack {
  return OMIKUJI_PACKS[locale];
}

export function featureExpressions(locale: ExpressionLocale): FeatureExpressionPack {
  return FEATURE_PACKS[locale];
}

/** 자료 파일의 저장소 상대 경로다. 시험이 원문을 읽어 확률이나 차례를 적은 칸이 없는지 본다. */
export const OMIKUJI_EXPRESSION_FILES: readonly string[] = [
  "apps/web/content/expressions/omikuji.en.ts",
  "apps/web/content/expressions/omikuji.ja.ts",
  "apps/web/content/expressions/features.en.ts",
  "apps/web/content/expressions/features.ja.ts",
];
