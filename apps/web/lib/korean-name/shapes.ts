/** 카드 주소의 `c` 번호와 차례가 같다. 차례를 바꾸지 않는다. 그림을 그리는 모듈이 첫 묶음에 딸려 오지 않게 따로 둔다. */
export const CARD_SHAPES = ["jogak", "najeon", "dojang"] as const;

export type CardShape = (typeof CARD_SHAPES)[number];
