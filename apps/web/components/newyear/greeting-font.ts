import localFont from "next/font/local";

/**
 * 일본어·번체·태국어 인사말 쪽에 나오는 한글만 담은 Hahmlet 400, `--kr-font-hangul` 이다.
 * 세 언어의 제목 글꼴에는 한글이 없어 한글만 기기 글꼴로 바뀌던 것을 막는다. 만드는 법은 `assets/fonts/README.md` 에 있다.
 */
export const krHangul = localFont({
  src: "../../assets/fonts/hahmlet-400-greetings.ttf",
  weight: "400",
  display: "swap",
  variable: "--kr-font-hangul",
  preload: false,
  fallback: ["AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});

/** 이 글꼴을 걸지 않은 언어에서는 제목 글꼴로 그린다. 글자 단계 상수(`KR_*`)와 함께 걸므로 그 글꼴과 굵기를 덮는다. */
export const HANGUL_FONT = "font-[family-name:var(--kr-font-hangul,var(--kr-font-serif))]! font-normal!";
