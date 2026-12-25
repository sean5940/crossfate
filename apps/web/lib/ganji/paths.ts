/** 육십갑자 표의 주소와 미리 만들어 둔 한 장의 주소다. 파일은 `public/ganji/` 에 있고 `ganji:files` 가 만든다. */
export const GANJI_PATH = "/ganji";

/** 예순 칸의 자리다. */
export const GANJI_BOARD_ID = "board";
/** 예순 이름과 해의 큰 표다. 다른 쪽이 여기로 바로 보내기도 한다. */
export const GANJI_YEARS_ID = "years";

export const GANJI_POSTER_SIZE = { width: 1080, height: 1350 } as const;
export const GANJI_POSTER_PNG = `${GANJI_PATH}/ganji-60.png`;
export const GANJI_POSTER_PDF = `${GANJI_PATH}/ganji-60.pdf`;
