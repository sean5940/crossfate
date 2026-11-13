/**
 * 열기 전 안내 문구와 누구나 열기 고지가 함께 쓰는 색 띠 칸의 모양이다.
 *
 * 두 문구는 따로 된 요소지만 같은 칸 모양을 써야 읽는 사람이 한 묶음으로 본다. 결제 화면의 제한 사실 문장도 같은 모양을 쓰려고 상수로 따로 뒀다.
 * 칸은 면 색과 둥근 모서리(12px)로만 보인다. 왼쪽 색 줄은 두지 않는다(DESIGN.md U-13).
 * 글자는 16px(`text-base`)에 굵기 700(`font-bold`)이다.
 * 배경은 반투명이 아니라 금색 10%와 카드색 90%를 섞은 불투명색이다. 뒤 배경이 달라져도 글자와의 대비가 색 한 쌍으로 정해진다.
 * 글자색 `--color-text` 와 이 배경의 대비는 4.5:1 이상이어야 한다. 팔레트 토큰을 바꾸면 다시 계산한다.
 * 위쪽 여백은 칸마다 달라서 상수에 넣지 않고 쓰는 쪽에서 붙인다.
 */
export const NOTICE_BOX_CLASS =
  "rounded-xl bg-[color-mix(in_srgb,var(--color-gold)_10%,var(--color-card))] px-4 py-3.5 text-base font-bold leading-relaxed break-keep text-[var(--color-text)]";
