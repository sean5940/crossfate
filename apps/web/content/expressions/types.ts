/**
 * 한국어 밖 표현 자료의 타입이다(ADR-0074 6절).
 * 뽑힐 확률과 뽑는 차례는 한국어 자료와 뽑기 모듈이 정한다. 여기에는 그런 칸을 두지 않는다.
 */
import type { OmikujiFortuneItemV2 } from "../omikuji/slips-v2.ko";
import type { OmikujiFortuneItem, OmikujiSlipGrade } from "../omikuji/slips.ko";
import type { SantongLocale } from "../../i18n/santong-locales";

/** 기능 소개(`FeatureExpressionPack`)까지 갖춘 언어다. 산통 자료만 있는 언어는 `SantongTextLocale` 이다. */
export const EXPRESSION_LOCALES = ["en", "ja"] as const;
export type ExpressionLocale = (typeof EXPRESSION_LOCALES)[number];

/** 산통 글을 새로 쓴 언어다. 산통 화면을 연 언어에서 한국어를 뺀 것과 같다. */
export type SantongTextLocale = Exclude<SantongLocale, "ko">;

/** 출처를 단 값이다. `sources` 는 `https://` 로 시작하는 주소 하나 이상이다. */
export interface Sourced<T> {
  value: T;
  sources: readonly string[];
}

/** `no` 는 한국어 시(`OmikujiPoem.no`)와 짝이다. */
export interface ExpressionPoem {
  no: number;
  lines: readonly [string, string, string];
}

export interface OmikujiExpressionPack {
  locale: SantongTextLocale;
  name: Sourced<string>;
  grades: Readonly<Record<OmikujiSlipGrade, { name: Sourced<string>; description: string }>>;
  items: Readonly<Record<OmikujiFortuneItem, { name: Sourced<string> }>>;
  /** 칸마다 세 줄 이상이다. */
  lines: Readonly<Record<OmikujiSlipGrade, Readonly<Record<OmikujiFortuneItem, readonly string[]>>>>;
  /** 시의 꼴을 알리는 한 줄이다. */
  poemForm: string;
  /** 등급마다 세 편 이상이다. */
  poems: Readonly<Record<OmikujiSlipGrade, readonly ExpressionPoem[]>>;
}

/** 한국어 문구 2판의 열 항목을 모두 갖춘 자료다. 화면을 연 언어는 이 꼴이어야 한다. */
export interface OmikujiExpressionPackV2 extends OmikujiExpressionPack {
  items: Readonly<Record<OmikujiFortuneItemV2, { name: Sourced<string> }>>;
  lines: Readonly<Record<OmikujiSlipGrade, Readonly<Record<OmikujiFortuneItemV2, readonly string[]>>>>;
}

export const FEATURE_EXPRESSION_KEYS = ["tojeong", "ddi_samjae", "manseryeok", "iljin", "taekil"] as const;
export type FeatureExpressionKey = (typeof FEATURE_EXPRESSION_KEYS)[number];

export interface FeatureExpression {
  name: Sourced<string>;
  /** 영어는 40~300자, 일본어는 20~150자다. 한국의 풍습임을 본문에 밝힌다. */
  intro: string;
}

export type FeatureExpressionPack = Readonly<Record<FeatureExpressionKey, FeatureExpression>>;
