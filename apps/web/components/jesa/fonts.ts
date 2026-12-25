import localFont from "next/font/local";

/**
 * 글귀 표에 나오는 한자만 담은 Noto Serif KR 500, `--kr-font-jibang` 이다. 맥의 기본 글꼴에 없는 글자가 있어
 * 글자마다 다른 글꼴로 그려지던 것을 막는다. 종이의 글자는 윤곽선이라 이 글꼴을 쓰지 않는다.
 */
export const krJibang = localFont({
  src: "../../assets/fonts/noto-serif-kr-500-jibang.ttf",
  weight: "500",
  display: "swap",
  variable: "--kr-font-jibang",
  preload: false,
  fallback: ["AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});

export const JIBANG_FONT = "font-[family-name:var(--kr-font-jibang)] font-medium";
