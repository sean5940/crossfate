/**
 * 로또 영역 문구 검사의 스텁이다 (ADR-0006 6절 `lotto-copy.ts`, NFR-fortune-calendar-02). TASK-2 가 채운다.
 * 금지 표현 목록은 REQ-fortune-calendar-015 대조 결과가 나오면 그 목록으로 바꾼다.
 */

/** 대조 전에는 UXDR-0006 2절의 피할 낱말 여섯이다. */
export const LOTTO_BANNED_PHRASES_KO: readonly string[] = ["행운 번호", "당첨", "확률", "적중", "분석으로 고른", "운이 좋은 번호"];

/** 건강·의료·투자 조언 금지 표현 */
export const ADVICE_BANNED_PHRASES_KO: readonly string[] = [];

/** 로또 섹션 제목, 로또 아래 한 줄, 이번 주 상세 결제 화면 메시지 칸 전부, 담긴 것 설명, 사지 않은 주 소개 */
export function lottoCopySurfaces(): ReadonlyArray<{ name: string; text: string }> {
  return [];
}

/** 부분 문자열 일치로 센다. */
export function countBannedMatches(
  _texts: ReadonlyArray<{ name: string; text: string }>,
  _phrases: readonly string[],
): { count: number; hits: Array<{ name: string; phrase: string }> } {
  return { count: 0, hits: [] };
}
