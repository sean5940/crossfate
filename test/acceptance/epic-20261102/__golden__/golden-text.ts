/**
 * 골든 추출과 골든 비교 시험이 같이 쓰는 순수 함수다.
 * 렌더 결과의 공백과 시험마다 달라지는 결제 아이디를 같은 규칙으로 고른다.
 */

/** 연속 공백(줄바꿈 포함)을 공백 하나로 줄이고 앞뒤를 자른다. */
export function foldSpaces(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 문장 끝(마침표·물음표·느낌표) 뒤 공백에서 문장을 나눈다. 공백은 접은 뒤 나눈다. */
export function splitSentences(text: string): string[] {
  return foldSpaces(text)
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => sentence !== "");
}

/**
 * `sale-screens.tsx` 의 결제 아이디 카운터(`pay-test-<n>`)는 모듈 수준이라 호출 순서에 따라 n 이 바뀐다.
 * 추출과 골든 비교가 모두 n 을 N 으로 바꿔 견준다.
 */
export function normalizePaymentIds(text: string): string {
  return text.replace(/pay-test-\d+/g, "pay-test-N");
}
