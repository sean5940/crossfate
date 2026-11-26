/**
 * 오미쿠지 세 화면이 함께 쓰는 차분한 컨트롤 클래스 묶음이다 (ADR-0047 6절). 순수 모듈이다.
 * 색은 테마 토큰 클래스만 쓰고 모서리 반경은 8px 하나다 (ADR-0052 6절). 고정 폭은 쓰지 않는다.
 * 주 버튼은 최소 높이 52px, 테두리 버튼과 토글은 44px 이다.
 */

/** 주 버튼이다. 금색 바탕에 폭을 다 채운다. */
export const CALM_PRIMARY =
  "flex w-full min-h-[52px] touch-manipulation items-center justify-center rounded-[8px] bg-[var(--color-gold)] px-5 text-[17px] font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:bg-[var(--color-ink-soft)] disabled:text-[var(--color-muted)]";

/** 테두리 버튼이다. 바탕색과 폭은 넣지 않았으니 필요하면 쓰는 컴포넌트에서 클래스를 더한다. */
export const CALM_OUTLINE =
  "flex min-h-[44px] touch-manipulation items-center justify-center rounded-[8px] border border-[var(--color-border)] px-5 text-sm font-semibold text-[var(--color-text)] transition-transform active:scale-[0.98] motion-reduce:transition-none disabled:border-[var(--color-line)] disabled:bg-[var(--color-ink-soft)] disabled:text-[var(--color-muted)]";

/** 켜고 끄는 토글이다. 켜짐 꼴은 `aria-pressed` 변형으로만 바뀌어 켜짐·꺼짐의 클래스 문자열이 같다. */
export const CALM_TOGGLE =
  "inline-flex min-h-[44px] shrink-0 touch-manipulation items-center gap-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-card)] px-4 text-sm font-bold text-[var(--color-text)] aria-pressed:border-[var(--color-text)] aria-pressed:bg-[var(--color-ink-soft)] aria-pressed:shadow-[inset_0_0_0_1px_currentColor]";

/** 긴 글이 가로로 넘치지 않게 줄을 바꾼다 (ADR-0050 6절). 한글은 낱말 단위로 끊고 긴 영문·주소는 어디서든 끊는다. */
export const CALM_WRAP = "min-w-0 break-keep [overflow-wrap:anywhere]";

/** 링크 상자 주소 한 줄에만 쓴다. 길면 말줄임표로 줄이고 줄을 바꾸지 않는다 (ADR-0050 6절). */
export const CALM_URL_LINE = "min-w-0 overflow-hidden text-ellipsis whitespace-nowrap";

/** 저장 이미지 화면 밖 틀의 부모(`aria-hidden`)에 붙인다. 레이아웃 폭을 차지하지 않는다 (ADR-0050 6절). */
export const CALM_CAPTURE_HOLDER = "pointer-events-none absolute left-0 top-0 h-0 w-0 overflow-hidden";

/** 컨트롤 모서리 반경과 종류별 최소 높이(px)다. */
export const CALM_CONTROL_PX = { radius: 8, primaryMinHeight: 52, outlineMinHeight: 44, toggleMinHeight: 44 } as const;

export type CalmControlKind = "primary" | "outline" | "toggle";

/** 둘 이상에 맞으면 앞에 있는 종류를 고른다. */
const KIND_ORDER: readonly (readonly [CalmControlKind, string])[] = [
  ["primary", CALM_PRIMARY],
  ["toggle", CALM_TOGGLE],
  ["outline", CALM_OUTLINE],
];

function wordsOf(className: string): string[] {
  return className.split(/\s+/).filter((word) => word !== "");
}

/** 클래스 문자열이 어느 차분한 컨트롤인지 낸다. 한 상수의 낱말을 모두 가지면 그 종류이고 아무 상수에도 맞지 않으면 null 이다. */
export function calmControlKind(className: string): CalmControlKind | null {
  const words = new Set(wordsOf(className));
  for (const [kind, constant] of KIND_ORDER) {
    const required = wordsOf(constant);
    // 낱말이 없는 상수는 모든 입력에 맞으므로 건너뛴다.
    if (required.length > 0 && required.every((word) => words.has(word))) return kind;
  }
  return null;
}

/** 남은 횟수 줄 클래스다. 글과 소리 토글을 양 끝에 둔다. */
export const CALM_REMAINING_ROW: string = "flex min-h-[44px] items-center justify-between gap-3";

/** 서비스 이름 줄 클래스다 (ADR-0052 2.9). 제목 서체 한 줄에 아래 구분선을 긋는다. */
export const CALM_SERVICE_NAME_LINE: string =
  "mb-4 border-b border-[var(--color-line)] py-[10px] font-display text-[17px] font-normal leading-[1.5] text-[var(--color-text)]";
