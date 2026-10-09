/**
 * 화면 아래 고정 결제 바를 보일지 가른다.
 *
 * 첫 화면은 결과를 읽는 자리라 바를 숨기고, 반 화면쯤 내린 뒤부터 보인다.
 * 결제 구획이 화면에 걸려 있으면 구획이 이미 보이므로 숨긴다. 구획을 지나쳐
 * 올라갔을 때도 숨긴다. 그 아래는 공유 버튼과 푸터라 바가 가린다.
 */
export interface StickyBuyInput {
  scrollY: number;
  viewportHeight: number;
  /** 결제 구획이 화면과 조금이라도 겹치는가. */
  paywallIntersecting: boolean;
  /** 결제 구획 전체가 화면 위로 지나갔는가. */
  paywallAbove: boolean;
}

/** 이만큼(화면 높이의 비율) 내리면 바를 보인다. */
export const STICKY_BUY_SCROLL_RATIO = 0.5;

export function showStickyBuy(s: StickyBuyInput): boolean {
  // 높이를 아직 재지 못한 첫 그림(0)에서는 보이지 않는다. 서버와 브라우저의 첫 화면을 맞춘다.
  const scrolled = s.viewportHeight > 0 && s.scrollY >= s.viewportHeight * STICKY_BUY_SCROLL_RATIO;
  return scrolled && !s.paywallIntersecting && !s.paywallAbove;
}
