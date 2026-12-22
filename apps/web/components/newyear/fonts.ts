/**
 * 신년 화면의 글꼴 셋이 들어갈 자리다(ADR-0077 2.5·6절).
 * 글꼴 파일이 아직 저장소에 없어 `next/font/local` 을 부르지 않고 같은 타입의 빈 값을 둔다.
 */
import type { NextFontWithVariable } from "next/dist/compiled/@next/font";

const EMPTY_FONT: NextFontWithVariable = { className: "", variable: "", style: { fontFamily: "" } };

/** Hahmlet, `--kr-font-serif` */
export const krSerif: NextFontWithVariable = EMPTY_FONT;
/** Gothic A1, `--kr-font-sans` */
export const krSans: NextFontWithVariable = EMPTY_FONT;
/** Noto Serif KR 700 의 지지 12자 부분집합, `--kr-font-seal` */
export const krSeal: NextFontWithVariable = EMPTY_FONT;

/** 저장소 루트 기준 경로다. 공유 이미지가 화면과 같은 글꼴 파일을 읽는다. */
export const KR_SEAL_TTF_PATH = "apps/web/assets/fonts/noto-serif-kr-700-branches.ttf";

/** 낙관에 쓰는 지지 열두 글자다. 자·축·인·묘·진·사·오·미·신·유·술·해 차례다. */
export const KR_SEAL_GLYPHS = "\u5b50\u4e11\u5bc5\u536f\u8fb0\u5df3\u5348\u672a\u7533\u9149\u620c\u4ea5";
