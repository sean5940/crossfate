/** 글자의 윤곽선이다. 첫 화면 묶음에 들어가지 않게 어느 분인지 고른 뒤에 한 번 받는다. */

/** 칸 0~1000 에 맞춘 윤곽선이다. 글자가 열쇠다. */
export type JibangGlyphs = Readonly<Record<string, string>>;

export const GLYPH_BOX = 1000;

/** 글귀와 한글 지방의 글자다. 실패한 약속을 기억해 두지 않아 다시 부르면 다시 받는다. */
export const loadGlyphs = async (): Promise<JibangGlyphs> => (await import("@/content/jesa/jibang-glyphs.json")).default;

/** 본관과 성의 글자 전부를 한 파일로 받는다. 고른 본관의 글자만 받으면 그 요청으로 본관이 새어 나간다. */
export const loadClanGlyphs = async (): Promise<JibangGlyphs> => (await import("@/content/jesa/jibang-clan-glyphs.json")).default;
