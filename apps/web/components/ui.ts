/**
 * 화면 여러 곳이 함께 쓰는 Tailwind 클래스 조합.
 *
 * 같은 조합을 파일마다 적어 두면 한 곳만 고쳐지고 나머지가 어긋난다. 카드·주 버튼·
 * 입력칸·선택지는 여기서만 정의하고 화면은 이름으로 가져다 쓴다. 바깥 여백(`mt-*`)과
 * 안쪽 여백, 글자 크기처럼 자리마다 다른 것은 쓰는 쪽에서 덧붙인다.
 *
 * 캔버스의 디자인 시스템 보드와 같은 값이다. 여기를 바꾸면 그쪽도 함께 고친다.
 */

/** 기본 카드. 목록 칸, 해설 카드, 상품 칸이 모두 이 바탕이다. */
export const card =
  "rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)]";

/** 금빛 강조 카드. 한 화면에 하나만 쓴다. */
export const cardAccent =
  "rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8";

/**
 * 금빛 알약 버튼의 바탕. 높이·색·누름·초점만 정한다.
 * 안쪽 배치가 다른 버튼(상품 이름과 가격을 양 끝에 두는 구매 바)은 이것에 배치를 덧붙인다.
 */
export const buttonPrimaryBase =
  "flex h-14 touch-manipulation items-center rounded-full bg-[var(--color-gold)] text-[var(--color-ink)] transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:opacity-60";

/** 다음으로 넘어가는 주 버튼. 글자 한 줄을 가운데 둔다. */
export const buttonPrimary = `${buttonPrimaryBase} justify-center text-lg font-semibold`;

/**
 * 입력칸. 오류는 `aria-invalid` 로 표시하면 테두리가 붉어진다.
 * 좌우 여백과 글자 크기는 쓰는 쪽이 정한다.
 * `outline-none` 을 함께 쓰지 않는다. Tailwind 4 에서는 초점 외곽선까지 지운다.
 */
export const field =
  "h-12 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] focus:border-[var(--color-gold)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kr-ottchil) dark:focus-visible:outline-(--kr-jagae) aria-[invalid=true]:border-[var(--color-split)] disabled:opacity-40";

/**
 * 여럿 중 하나를 고르는 칸(성별, 양력·음력). 고른 칸은 면 색과 2px 테두리로 구분한다.
 * 테두리 한 겹은 안쪽 그림자다. `border-2` 로 바꾸면 고를 때마다 칸 폭이 달라진다.
 */
export function choice(selected: boolean): string {
  const base =
    "flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border text-[14px] font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-ottchil) dark:has-focus-visible:outline-(--kr-jagae)";
  return selected
    ? `${base} border-(--kr-text) bg-(--kr-piece-2) text-(--kr-text) inset-ring-1 inset-ring-(--kr-text)`
    : `${base} border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-muted)]`;
}
