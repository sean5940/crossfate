/**
 * 표현 자료를 검사하는 규칙이다(ADR-0074 6절). 시험과 서버만 쓴다. 순수 모듈이다.
 * 지금은 검사 함수가 아무 위반도 찾지 않는 스텁이다.
 */
import type { OmikujiSlipPool } from "../omikuji/slips.ko";
import type { ExpressionLocale } from "./types";

/** 한글 자모와 음절이다. 영어·일본어 자료에 한국어가 남았는지 본다. */
export const HANGUL_PATTERN = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/;

/** 흉한 말·건강 문구 기준표의 영어 판이다. 낱말은 자료를 쓸 때 채운다. */
export const EXPRESSION_FORBIDDEN_TERMS_EN: readonly string[] = [];
/** 같은 표의 일본어 판이다. */
export const EXPRESSION_FORBIDDEN_TERMS_JA: readonly string[] = [];

/** 한국 기능 이름에 쓰면 안 되는 일본 풍습 이름이다. 차례로 액년, 육요, 대안과 앞 둘의 로마자다. */
export const FOREIGN_CUSTOM_FEATURE_NAME_TERMS = [
  "\u5384\u5e74",
  "\u516d\u66dc",
  "\u5927\u5b89",
  "yakudoshi",
  "rokuyo",
] as const;

export interface ExpressionViolation {
  locale: ExpressionLocale;
  /** 예: `omikuji.lines.daikichi.wish` */
  path: string;
  rule: string;
  detail: string;
}

/** 빠진 키, 모자란 줄과 시, 남은 한글, 금지 표현, 기능 소개 규칙을 어긴 자리를 낸다. */
export function expressionPackViolations(locale: ExpressionLocale, ko?: OmikujiSlipPool): readonly ExpressionViolation[] {
  void locale;
  void ko;
  return [];
}

export interface ExpressionSourceEntry {
  locale: ExpressionLocale;
  /** 예: `omikuji.grades.daikichi.name` */
  path: string;
  url: string;
}

/** 뽑기 이름·등급 이름·항목 이름·기능 이름 칸의 출처를 모두 모은다. */
export function collectExpressionSources(): readonly ExpressionSourceEntry[] {
  return [];
}
