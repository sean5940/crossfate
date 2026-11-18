/**
 * 화선지 판 안 시조 세 줄에만 쓰는 붓글씨 꼴이다 (DESIGN.md 서체, UXDR-0028). 공유 페이지와 결과 화면이 함께 쓴다.
 *
 * 개발 의존 `@fontsource/nanum-brush-script`(OFL)의 한글 woff2 를 빌드 때 읽어 자체 호스팅한다. 빌드가 외부 망에 닿지 않는다.
 * 글꼴을 받지 못하면 제목 서체 Gowun Dodum 으로 떨어진다.
 */

import localFont from "next/font/local";

export const brushFont = localFont({
  src: "../../node_modules/@fontsource/nanum-brush-script/files/nanum-brush-script-korean-400-normal.woff2",
  weight: "400",
  display: "swap",
  fallback: ["Gowun Dodum", "sans-serif"],
  adjustFontFallback: false,
});
