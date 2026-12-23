/**
 * 한국 판의 글꼴 셋이다(ADR-0077 2.5·6절, ADR-0078 2.2). 저장소 안 파일을 자체 호스팅한다.
 *
 * 제목·본문 글꼴은 루트 레이아웃이 모든 화면에 달고 낙관 글꼴은 신년 레이아웃만 단다.
 * 한글 글꼴이 커서(네 파일 약 1MB) 미리 불러오지 않는다. 첫 그리기는 `swap` 이 기기 글꼴로 맡고
 * 브라우저는 화면에 실제로 쓰인 굵기만 받는다.
 * 기본 보정값은 라틴 글꼴(Arial) 기준이라 한글 폭과 맞지 않아 끈다.
 */
import localFont from "next/font/local";

/** Hahmlet, `--kr-font-serif` */
export const krSerif = localFont({
  src: "../../assets/fonts/hahmlet-var.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--kr-font-serif",
  preload: false,
  fallback: ["AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});

/** Gothic A1, `--kr-font-sans` */
export const krSans = localFont({
  src: [
    { path: "../../assets/fonts/gothic-a1-400.woff2", weight: "400", style: "normal" },
    { path: "../../assets/fonts/gothic-a1-500.woff2", weight: "500", style: "normal" },
    { path: "../../assets/fonts/gothic-a1-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--kr-font-sans",
  preload: false,
  fallback: ["Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
  adjustFontFallback: false,
});

/** Noto Serif KR 700 의 지지 12자 부분집합, `--kr-font-seal` */
export const krSeal = localFont({
  src: "../../assets/fonts/noto-serif-kr-700-branches.ttf",
  weight: "700",
  display: "swap",
  variable: "--kr-font-seal",
  preload: false,
  fallback: ["AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});

/** 저장소 루트 기준 경로다. 공유 이미지가 화면과 같은 글꼴 파일을 읽는다. */
export const KR_SEAL_TTF_PATH = "apps/web/assets/fonts/noto-serif-kr-700-branches.ttf";

/** 낙관에 쓰는 지지 열두 글자다. 자·축·인·묘·진·사·오·미·신·유·술·해 차례다. */
export const KR_SEAL_GLYPHS = "\u5b50\u4e11\u5bc5\u536f\u8fb0\u5df3\u5348\u672a\u7533\u9149\u620c\u4ea5";
