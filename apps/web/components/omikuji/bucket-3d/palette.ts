/**
 * 3D 산통 색이다 (ADR-0057 6절). DESIGN.md colors 의 card·line·ink-soft·gold-soft·text 값을 글자 그대로 옮긴다.
 * 다른 색 리터럴을 두지 않는다.
 */

export const BUCKET_3D_COLORS = {
  /** card */
  body: "#ffffff",
  /** line */
  band: "#ece2da",
  /** ink-soft */
  stick: "#f5eee8",
  /** gold-soft */
  stickTip: "#8f3550",
  /** text */
  shadow: "#2e2530",
} as const;
