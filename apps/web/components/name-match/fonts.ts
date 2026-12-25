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
