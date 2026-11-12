/**
 * 파스텔 색 토큰 (ADR-0029 6절). 부수 효과가 없다.
 * 값은 DESIGN.md 파스텔 역할 열 그대로다. 함수는 이후 task 가 채우는 기본값 스텁이다.
 */
export const PASTEL_TOKENS = {
  ink: "#fbf7f2",
  inkSoft: "#f5eee8",
  card: "#ffffff",
  line: "#ece2da",
  gold: "#b4475f",
  goldSoft: "#8f3550",
  text: "#2e2530",
  muted: "#6e6169",
  lilac: "#ebe4f7",
  peach: "#fce6dc",
} as const;

/** 스텁이다. 소문자 hex 목록을 내는 일은 이후 task 가 채운다. */
export function pastelTokenValues(): readonly string[] {
  return [];
}

/** 스텁이다. 전역 CSS 의 테마 변수를 읽는 일은 이후 task 가 채운다. */
export function cssThemeTokens(css: string): Readonly<Record<string, string>> {
  void css;
  return {};
}
