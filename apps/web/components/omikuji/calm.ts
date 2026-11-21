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
