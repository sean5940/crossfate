/**
 * 홀로 놓인 조각의 솔기 선이다. 결과 본문의 직계 자식은 덩어리로 세므로 조각을 감싸는 요소(`PatchGrid`)를 더하지 못해
 * 조각 스스로 솔기를 두른다. 조각의 테두리는 어디서나 0 이라 테두리가 아닌 바깥선으로 긋는다.
 */
export const SEAM_EDGE_CLASS = "outline-2 -outline-offset-2 outline-(--kr-seam-line)";
