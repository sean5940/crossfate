/** 일본어 기능 소개 자료다. 아직 글이 없는 빈 틀이다. */
import type { FeatureExpression, FeatureExpressionPack } from "./types";

const EMPTY_FEATURE: FeatureExpression = { name: { value: "", sources: [] }, intro: "" };

export const FEATURE_EXPRESSIONS_JA: FeatureExpressionPack = {
  tojeong: EMPTY_FEATURE,
  ddi_samjae: EMPTY_FEATURE,
  manseryeok: EMPTY_FEATURE,
  iljin: EMPTY_FEATURE,
  taekil: EMPTY_FEATURE,
};
