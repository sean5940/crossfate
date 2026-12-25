/**
 * 한국 판의 글꼴 셋이다(ADR-0077 2.5·6절, ADR-0078 2.2). 저장소 안 파일을 자체 호스팅한다.
 *
 * 제목·본문 글꼴은 루트 레이아웃이 모든 화면에 달고 낙관 글꼴은 신년 레이아웃만 단다.
 * 한글 글꼴이 커서 굵기마다 핵심 벌(화면이 그리는 글자)과 나머지 벌(`fonts-rest.ts`)로 나눴다. 보통 쪽은 핵심 벌 네 파일
 * 약 260KB 만 받는다. 나머지 벌은 별명처럼 핵심 벌에 없는 글자가 나올 때만 받는다. 만드는 법은 `assets/fonts/README.md` 에 있다.
 * 미리 불러오지 않는다. 첫 그리기는 `swap` 이 기기 글꼴로 맡고 브라우저는 화면에 실제로 쓰인 굵기만 받는다.
 * 기본 보정값은 라틴 글꼴(Arial) 기준이라 한글 폭과 맞지 않아 끈다.
 */
import localFont from "next/font/local";

// 나머지 벌의 글꼴 이름은 `krSerifRest` 와 `krSansRest` 다. 아래 `fallback` 이 이 이름으로 부른다.
import "./fonts-rest";

/** Hahmlet, `--kr-font-serif`. 굵기는 화면이 쓰는 셋뿐이다. */
export const krSerif = localFont({
  src: [
    { path: "../../assets/fonts/core/serif-400-core.woff2", weight: "400", style: "normal" },
    { path: "../../assets/fonts/core/serif-500-core.woff2", weight: "500", style: "normal" },
    { path: "../../assets/fonts/core/serif-700-core.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--kr-font-serif",
  preload: false,
  fallback: ["krSerifRest", "AppleMyungjo", "Batang", "serif"],
  adjustFontFallback: false,
});

/** Gothic A1, `--kr-font-sans` */
export const krSans = localFont({
  src: [
    { path: "../../assets/fonts/core/sans-400-core.woff2", weight: "400", style: "normal" },
    { path: "../../assets/fonts/core/sans-500-core.woff2", weight: "500", style: "normal" },
    { path: "../../assets/fonts/core/sans-700-core.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--kr-font-sans",
  preload: false,
  fallback: ["krSansRest", "Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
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
