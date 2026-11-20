/**
 * 오미쿠지 세 화면이 함께 쓰는 차분한 컨트롤 클래스 묶음이다 (ADR-0047 6절). 순수 모듈이다.
 * 색은 테마 토큰 클래스만 쓰고 모서리는 `rounded-calm`(8px) 이다. 알약 모양과 고정 폭은 쓰지 않는다.
 * 값은 DESIGN.md 「뽑기 화면의 차분한 판」(UXDR-0039)의 컨트롤 줄을 따른다.
 */

export const CALM_PRIMARY =
  "flex min-h-13 touch-manipulation items-center justify-center rounded-calm bg-[var(--color-gold)] px-5 text-[17px] font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:bg-[var(--color-ink-soft)] disabled:text-[var(--color-muted)] aria-disabled:bg-[var(--color-ink-soft)] aria-disabled:text-[var(--color-muted)]";

export const CALM_OUTLINE =
  "flex min-h-11 touch-manipulation items-center justify-center rounded-calm border border-[var(--color-border)] bg-[var(--color-card)] px-4 text-sm font-semibold text-[var(--color-text)] transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:bg-[var(--color-ink-soft)] disabled:text-[var(--color-muted)] aria-disabled:bg-[var(--color-ink-soft)] aria-disabled:text-[var(--color-muted)]";

export const CALM_TOGGLE =
  "inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-2 whitespace-nowrap rounded-calm border px-4 text-sm font-bold text-[var(--color-text)]";
