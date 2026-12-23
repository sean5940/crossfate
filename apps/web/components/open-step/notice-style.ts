/**
 * 열기 전 안내 문구와 누구나 열기 고지가 함께 쓰는 안내 줄의 모양이다.
 *
 * 두 문구는 따로 된 요소지만 같은 모양을 써야 읽는 사람이 한 묶음으로 본다. 결제 화면의 제한 사실 문장도 같은 모양을 쓰려고 상수로 따로 뒀다.
 * 안내 줄은 조각 안에 놓인다. 조각 안에 상자를 또 그리지 않으려고 위아래 솔기 선으로만 나눈다.
 * 글자는 16px(`text-base`)에 굵기 700(`font-bold`)이다.
 * 위쪽 여백은 칸마다 달라서 상수에 넣지 않고 쓰는 쪽에서 붙인다.
 */
export const NOTICE_BOX_CLASS =
  "border-y border-(--kr-seam-line) py-3 text-base font-bold leading-relaxed break-keep text-(--kr-text)";

/** 결제 화면의 작은 글 링크(약관·환불)다. 글은 작아도 누르는 높이는 48 을 지킨다. */
export const CHECKOUT_LINK_CLASS =
  "inline-flex min-h-12 items-center text-[15px] leading-[22px] text-(--kr-text-muted) underline underline-offset-4";

/** 결제 실패 안내다. 조각 안에 상자를 그리지 않고 오류 색 글자로만 알린다. */
export const CHECKOUT_ERROR_CLASS =
  "mt-4 text-base leading-relaxed font-bold break-keep text-(--kr-somok) dark:text-(--kr-text)";
