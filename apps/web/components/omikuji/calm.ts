/**
 * 오미쿠지 세 화면이 함께 쓰는 차분한 컨트롤 클래스 묶음이다 (ADR-0047 6절). 순수 모듈이다.
 * 색은 테마 토큰 클래스만 쓰고 모서리는 `rounded-md` 다. 알약 모양과 고정 폭은 쓰지 않는다.
 * 겉모습은 구현 task 가 다듬는다.
 */

export const CALM_PRIMARY =
  "flex min-h-12 touch-manipulation items-center justify-center rounded-md bg-[var(--color-gold)] px-5 text-[var(--color-ink)] font-semibold transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:opacity-60";

export const CALM_OUTLINE =
  "flex min-h-12 touch-manipulation items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-5 text-[var(--color-gold)] transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:opacity-60";

export const CALM_TOGGLE =
  "flex min-h-12 touch-manipulation items-center rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-4 text-[var(--color-muted)] aria-pressed:text-[var(--color-gold)]";

/** 긴 글이 가로로 넘치지 않게 줄을 바꾼다 (ADR-0050 6절). 한글은 낱말 단위로 끊고 긴 영문·주소는 어디서든 끊는다. */
export const CALM_WRAP = "min-w-0 break-keep [overflow-wrap:anywhere]";

/** 링크 상자 주소 한 줄에만 쓴다. 길면 말줄임표로 줄이고 줄을 바꾸지 않는다 (ADR-0050 6절). */
export const CALM_URL_LINE = "min-w-0 overflow-hidden text-ellipsis whitespace-nowrap";

/** 저장 이미지 화면 밖 틀의 부모(`aria-hidden`)에 붙인다. 레이아웃 폭을 차지하지 않는다 (ADR-0050 6절). */
export const CALM_CAPTURE_HOLDER = "pointer-events-none absolute left-0 top-0 h-0 w-0 overflow-hidden";
