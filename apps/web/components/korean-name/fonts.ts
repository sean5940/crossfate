import localFont from "next/font/local";

/**
 * 이름에 나오는 한글만 담은 Hahmlet 700, `--kr-font-name` 이다. 16KB 라 미리 받는다.
 * 일본어 화면의 제목 글꼴에는 한글이 없어 이름만 다른 글꼴로 바뀌던 것을 막는다.
 */
export const krName = localFont({
  src: "../../assets/fonts/hahmlet-700-names.ttf",
  weight: "700",
  display: "swap",
  variable: "--kr-font-name",
  preload: true,
  fallback: ["AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});

/** 이름에 쓰는 한자만 담은 Noto Serif KR 700, `--kr-font-hanja` 다. 이름을 고른 뒤에만 보여 미리 받지 않는다. */
export const krHanja = localFont({
  src: "../../assets/fonts/noto-serif-kr-700-names.ttf",
  weight: "700",
  display: "swap",
  variable: "--kr-font-hanja",
  preload: false,
  fallback: ["AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});

export const HANGUL_FONT = "font-[family-name:var(--kr-font-name)] font-bold";
export const HANJA_FONT = "font-[family-name:var(--kr-font-hanja)] font-bold";
/** 번체 화면이 크게 쓰는 한자 이름이다. 글자 단계 상수(`KR_*`)와 함께 걸므로 그 글꼴을 덮는다. */
export const HANJA_READING = "font-[family-name:var(--kr-font-hanja)]!";
