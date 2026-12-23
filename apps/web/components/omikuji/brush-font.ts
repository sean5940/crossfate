/**
 * 저장·공유 이미지의 시조 세 줄에만 쓰는 붓글씨 꼴이다 (UXDR-0028). 화면의 시조는 명조로 쓴다.
 * 화면 밖 저장 틀(`share-image-context.tsx`)에 입혀 두고 `share-image.ts` 가 그 틀에서 글꼴 이름을 읽는다.
 *
 * 개발 의존 `@fontsource/nanum-brush-script`(OFL)의 한글 woff2 를 빌드 때 읽어 자체 호스팅한다. 빌드가 외부 망에 닿지 않는다.
 * 파일이 없으면 빌드가 실패한다. 제목 서체 Gowun Dodum 은 글꼴을 내려받는 동안과 붓글씨 꼴에 없는 글자에만 쓴다.
 */

import localFont from "next/font/local";

export const brushFont = localFont({
  src: "../../node_modules/@fontsource/nanum-brush-script/files/nanum-brush-script-korean-400-normal.woff2",
  weight: "400",
  display: "swap",
  fallback: ["Gowun Dodum", "sans-serif"],
  adjustFontFallback: false,
});
