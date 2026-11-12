/**
 * 투자 조언처럼 읽히는 문장 찾기 (ADR-0029 6절). 부수 효과가 없다.
 * 자산 이름 목록은 ADR 이 정한 값이고 함수는 이후 task 가 채우는 기본값 스텁이다.
 */
import type { ScreenSentence } from "./haeyo";

export const INVESTMENT_ASSET_TERMS = ["주식", "코인", "부동산", "펀드", "채권"] as const;

/** 스텁이다. 자산 이름과 권유 표현이 한 문장에 함께 드는지 보는 일은 이후 task 가 채운다. */
export function findInvestmentAdvice(
  sentence: string,
  assets: readonly string[],
  adviceTerms: readonly string[],
): boolean {
  void sentence;
  void assets;
  void adviceTerms;
  return false;
}

/** 스텁이다. 재물 문장을 모으는 일은 이후 task 가 채운다. */
export async function listMoneySentences(): Promise<readonly ScreenSentence[]> {
  return [];
}
