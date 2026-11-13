/**
 * 파스텔 색 토큰 (ADR-0029 6절·2.10). 부수 효과가 없다.
 *
 * 값은 DESIGN.md 파스텔 역할 열 그대로이고 전역 CSS(`app/globals.css`)의 같은 이름 테마 변수와 같아야 한다.
 * 유형 그림 SVG·공유 이미지가 이 상수에서만 색을 가져온다. 견줌은 인수 시험 TC-epic-20261104-036 이 한다.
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

/** 토큰 값을 소문자 hex 로 모은 목록이다. 유형 그림이 쓸 수 있는 색의 전부다. */
export function pastelTokenValues(): readonly string[] {
  return Object.values(PASTEL_TOKENS).map((value) => value.toLowerCase());
}

/**
 * 전역 CSS 글에서 `--color-*` 테마 변수를 읽어 이름(앞 `--` 포함)과 값으로 낸다.
 * 값은 앞뒤 공백을 걷은 그대로다. 같은 이름이 두 번 나오면 먼저 나온 것을 둔다(`@theme` 블록이 앞에 있다).
 */
export function cssThemeTokens(css: string): Readonly<Record<string, string>> {
  const tokens: Record<string, string> = {};
  for (const match of css.matchAll(/(--color-[a-z0-9-]+)\s*:\s*([^;{}]+);/gi)) {
    const name = match[1];
    const value = match[2]?.trim();
    if (name === undefined || value === undefined || name in tokens) continue;
    tokens[name] = value;
  }
  return tokens;
}
