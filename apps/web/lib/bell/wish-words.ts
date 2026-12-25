/** 줄과 차례를 읽는 말이다. 한국어는 「일곱째 줄 열네 번째」 처럼 우리말로 세고 다른 언어는 숫자를 그대로 쓴다. */
const TENS = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
const ROW_ONES = ["", "한", "두", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"];
const NTH_ONES = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"];

function korean(n: number, ones: readonly string[]): string {
  if (n === 20) return "스무";
  return `${TENS[Math.floor(n / 10)] ?? ""}${ones[n % 10] ?? ""}`;
}

export function rowWord(locale: string, row: number): string {
  if (locale !== "ko") return String(row);
  if (row === 1) return "첫째";
  if (row === 2) return "둘째";
  return row > 99 ? `${row}째` : `${korean(row, ROW_ONES)}째`;
}

export function nthWord(locale: string, nth: number): string {
  if (locale !== "ko") return String(nth);
  if (nth === 1) return "첫 번째";
  return nth > 99 ? `${nth}번째` : `${korean(nth, NTH_ONES)} 번째`;
}
