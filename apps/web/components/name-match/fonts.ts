import localFont from "next/font/local";

/**
 * 가나를 옮겨 나오는 한글만 담은 Hahmlet 700, `--kr-font-kana-hangul` 이다. 일본어 이름 궁합 화면만 쓴다.
 * 이 화면의 제목 글꼴에는 한글이 없어 판의 글자가 가는 바탕체로 바뀌던 것을 막는다.
 */
export const krKanaHangul = localFont({
  src: "../../assets/fonts/hahmlet-700-kana.ttf",
  weight: "700",
  display: "swap",
  variable: "--kr-font-kana-hangul",
  preload: false,
  // 다음 순위 글꼴은 `globals.css` 가 정한다. 여기에 한국 글꼴을 두면 가나까지 그 글꼴로 바뀐다.
  fallback: [],
  adjustFontFallback: false,
});

/**
 * 한국 판 제목 글꼴의 핵심 벌을 한글과 낱자에만 쓴다, `--kr-font-hangul`. 번체와 태국어 이름 궁합 화면이 쓴다.
 * 로마자와 한자를 옮긴 한글은 어떤 글자가 나올지 정해지지 않아 조각을 따로 뽑지 않는다.
 * 핵심 벌에 없는 한글은 루트 레이아웃이 부르는 나머지 벌(`krSerifRest`)이 그린다.
 */
export const krHangul = localFont({
  src: "../../assets/fonts/core/serif-700-core.woff2",
  weight: "700",
  display: "swap",
  variable: "--kr-font-hangul",
  preload: false,
  fallback: [],
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+3131-3163,U+AC00-D7A3" }],
});

const HANGUL_FONTS: Readonly<Record<string, string>> = { ja: krKanaHangul.variable, "zh-hant": krHangul.variable, th: krHangul.variable };

/** 한글만 한국 판의 글꼴로 그리는 언어의 클래스다. `globals.css` 의 `.name-match-hangul` 과 짝이다. */
export function hangulFontClass(locale: string): string | undefined {
  const font = HANGUL_FONTS[locale];
  return font === undefined ? undefined : `${font} name-match-hangul`;
}
