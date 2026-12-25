import localFont from "next/font/local";

/**
 * Noto Serif KR 700 의 천간 10자와 지지 12자 부분집합, `--kr-font-ganji` 다. 7KB 가 안 돼 미리 받는다.
 * 만세력의 여덟 글자는 첫 화면에 바로 보여서 늦게 바뀌면 글자 모양이 눈앞에서 달라진다.
 */
export const krGanji = localFont({
  src: "../../assets/fonts/noto-serif-kr-700-ganji.ttf",
  weight: "700",
  display: "swap",
  variable: "--kr-font-ganji",
  preload: true,
  fallback: ["AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});
