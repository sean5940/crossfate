import localFont from "next/font/local";

import type { WhatToCallLocale } from "@/i18n/what-to-call-locales";

/**
 * 일본어·번체·태국어 쪽에 나오는 한글만 담은 Hahmlet 700, `--kr-font-call` 이다. 세 언어의 화면 글꼴에는 한글이 없어 한글만 기기 글꼴로 바뀌던 것을 막는다.
 * 만드는 법은 `assets/fonts/README.md` 에 있다.
 */
const krCall = localFont({
  src: "../../assets/fonts/hahmlet-700-what-to-call.ttf",
  weight: "700",
  display: "swap",
  variable: "--kr-font-call",
  // 영어 쪽과 라우트가 같아 미리 받으면 영어 화면도 받는다.
  preload: false,
  fallback: ["AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});

/** 쪽을 두르는 요소에 건다. 영어 화면의 글꼴에는 한글이 있어 걸지 않는다. */
export function callFontClass(locale: WhatToCallLocale): string | undefined {
  return locale === "en" ? undefined : krCall.variable;
}

/** 한글 한 토막에 건다. 글자 단계 상수(`KR_*`) 안에 놓이므로 그 글꼴과 굵기를 덮는다. */
export function hangulFont(locale: WhatToCallLocale): string {
  return locale === "en" ? "" : "font-[family-name:var(--kr-font-call)]! font-bold!";
}
