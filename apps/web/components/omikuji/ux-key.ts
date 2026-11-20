/**
 * 이 증분(omikuji-draw-i2)의 UX Key 이름을 만든다 (ADR-0041 6절). 순수 모듈이다.
 * 요소 이름(`element`)은 화면 명세 UX Key 레지스트리 값을 그대로 넘긴다.
 */

export type OmikujiI2Screen = "01" | "02" | "03";

export function uxKeyI2(screen: OmikujiI2Screen, element: string): string {
  return `ux.omikuji_draw_i2.${screen}.${element}`;
}

/** 이 증분(omikuji-draw-i3)이 새로 만드는 화면의 UX Key 이름이다 (ADR-0042 6절). 공유 페이지('03')는 `uxKeyI2` 가 맡는다. */
export type OmikujiI3Screen = "01" | "02";

export function uxKeyI3(screen: OmikujiI3Screen, element: string): string {
  return `ux.omikuji_draw_i3.${screen}.${element}`;
}

/** 이 증분(omikuji-draw-i4)이 옮기거나 새로 만드는 Key 의 이름이다 (ADR-0044 2.6·6절). 나머지 요소는 앞 증분 Key 를 그대로 쓴다. */
export type OmikujiI4Screen = "01" | "02" | "03";

export function uxKeyI4(screen: OmikujiI4Screen, element: string): string {
  return `ux.omikuji_draw_i4.${screen}.${element}`;
}

/** 이 증분(omikuji-draw-i5)이 옮기는 Key 의 이름이다 (ADR-0046 6절). 저장 상태 문단 하나뿐이다. */
export type OmikujiI5Screen = "02";

export function uxKeyI5(screen: OmikujiI5Screen, element: "save_status"): string {
  return `ux.omikuji_draw_i5.${screen}.${element}`;
}

/** 이 에픽(epic-20261119)의 UX Key 이름이다 (ADR-0047 6절). 요소 이름은 화면별 레지스트리 값만 받는다. */
export type EpicKeyScreen = "01" | "02" | "03";

export type EpicKeyElement<S extends EpicKeyScreen> = S extends "01"
  ? "remaining" | "sound_toggle" | "bucket" | "pulled_stick" | "gauge" | "shake_start" | "hold_draw" | "waiting_message" | "fail_message" | "retry_button" | "sold_out_message" | "last_result_link"
  : S extends "02"
    ? "grade_name" | "result_art" | "ink_art" | "reading" | "today_task" | "save_image" | "save_status" | "share_button" | "copy_link" | "redraw" | "main_path" | "not_found_title" | "not_found_link"
    : "shared_date" | "grade_name" | "ink_art" | "reading_summary" | "join_draw" | "not_found_title" | "not_found_link";

export function uxKeyE20261119<S extends EpicKeyScreen>(screen: S, element: EpicKeyElement<S>): string {
  return `ux.epic_20261119.${screen}.${element}`;
}

/** 이 에픽의 UX Key 레지스트리 서른둘이다. 화면 01 열두 개, 02 열세 개, 03 일곱 개다. */
export const EPIC_20261119_KEYS: readonly string[] = [
  "ux.epic_20261119.01.remaining",
  "ux.epic_20261119.01.sound_toggle",
  "ux.epic_20261119.01.bucket",
  "ux.epic_20261119.01.pulled_stick",
  "ux.epic_20261119.01.gauge",
  "ux.epic_20261119.01.shake_start",
  "ux.epic_20261119.01.hold_draw",
  "ux.epic_20261119.01.waiting_message",
  "ux.epic_20261119.01.fail_message",
  "ux.epic_20261119.01.retry_button",
  "ux.epic_20261119.01.sold_out_message",
  "ux.epic_20261119.01.last_result_link",
  "ux.epic_20261119.02.grade_name",
  "ux.epic_20261119.02.result_art",
  "ux.epic_20261119.02.ink_art",
  "ux.epic_20261119.02.reading",
  "ux.epic_20261119.02.today_task",
  "ux.epic_20261119.02.save_image",
  "ux.epic_20261119.02.save_status",
  "ux.epic_20261119.02.share_button",
  "ux.epic_20261119.02.copy_link",
  "ux.epic_20261119.02.redraw",
  "ux.epic_20261119.02.main_path",
  "ux.epic_20261119.02.not_found_title",
  "ux.epic_20261119.02.not_found_link",
  "ux.epic_20261119.03.shared_date",
  "ux.epic_20261119.03.grade_name",
  "ux.epic_20261119.03.ink_art",
  "ux.epic_20261119.03.reading_summary",
  "ux.epic_20261119.03.join_draw",
  "ux.epic_20261119.03.not_found_title",
  "ux.epic_20261119.03.not_found_link",
];

/** 이 에픽이 뽑기 화면(01)에서 옮긴 옛 Key 짝이다. 옛 문자열은 소스에 글자째 적지 않고 조각을 이어 만든다. */
export const MOVED_SCREEN_01: readonly { readonly from: string; readonly to: string }[] = [
  { from: ["ux.omikuji_draw_i4", "01", "hold_draw"].join("."), to: uxKeyE20261119("01", "hold_draw") },
  { from: ["ux.omikuji_draw", "01", "exhausted_message"].join("."), to: uxKeyE20261119("01", "sold_out_message") },
];
/** 이 에픽이 결과(02)·공유(03) 화면에서 옮긴 옛 Key 짝이다. 공유 화면 날짜 줄(`shared_date`)은 옛 Key 가 없어 넣지 않는다. */
export const MOVED_SCREEN_02_03: readonly { readonly from: string; readonly to: string }[] = [
  { from: ["ux.omikuji_draw_i4", "02", "grade_name"].join("."), to: uxKeyE20261119("02", "grade_name") },
  { from: ["ux.omikuji_draw_i4", "02", "result_art"].join("."), to: uxKeyE20261119("02", "result_art") },
  { from: ["ux.omikuji_draw_i4", "02", "ink_art"].join("."), to: uxKeyE20261119("02", "ink_art") },
  { from: ["ux.omikuji_draw_i4", "02", "reading"].join("."), to: uxKeyE20261119("02", "reading") },
  { from: ["ux.omikuji_draw_i3", "02", "todo_line"].join("."), to: uxKeyE20261119("02", "today_task") },
  { from: ["ux.omikuji_draw_i4", "02", "redraw"].join("."), to: uxKeyE20261119("02", "redraw") },
  { from: ["ux.omikuji_draw_i3", "02", "saju_cta"].join("."), to: uxKeyE20261119("02", "main_path") },
  { from: ["ux.omikuji_draw_i4", "02", "save_image"].join("."), to: uxKeyE20261119("02", "save_image") },
  { from: ["ux.omikuji_draw_i5", "02", "save_status"].join("."), to: uxKeyE20261119("02", "save_status") },
  { from: ["ux.omikuji_draw_i3", "02", "native_share"].join("."), to: uxKeyE20261119("02", "share_button") },
  { from: ["ux.omikuji_draw_i3", "02", "copy_link"].join("."), to: uxKeyE20261119("02", "copy_link") },
  { from: ["ux.omikuji_draw_i4", "02", "not_found_title"].join("."), to: uxKeyE20261119("02", "not_found_title") },
  { from: ["ux.omikuji_draw_i4", "02", "not_found_link"].join("."), to: uxKeyE20261119("02", "not_found_link") },
  { from: ["ux.omikuji_draw_i2", "03", "grade_name"].join("."), to: uxKeyE20261119("03", "grade_name") },
  { from: ["ux.omikuji_draw_i2", "03", "ink_art"].join("."), to: uxKeyE20261119("03", "ink_art") },
  { from: ["ux.omikuji_draw_i4", "03", "reading_summary"].join("."), to: uxKeyE20261119("03", "reading_summary") },
  { from: ["ux.omikuji_draw_i2", "03", "try_draw"].join("."), to: uxKeyE20261119("03", "join_draw") },
  { from: ["ux.omikuji_draw_i2", "03", "not_found_title"].join("."), to: uxKeyE20261119("03", "not_found_title") },
  { from: ["ux.omikuji_draw_i2", "03", "not_found_link"].join("."), to: uxKeyE20261119("03", "not_found_link") },
];

/**
 * 옛 Key 문자열과 옮긴 Key 문자열의 쌍이다 (ADR-0046 6절). 옛 문자열은 소스에 글자째 적지 않고 조각을 이어 만든다.
 * 소스 훑기 시험이 `from` 이 소스에 남지 않았는지 본다.
 */
export const MOVED_UX_KEYS: readonly { readonly from: string; readonly to: string }[] = [
  { from: ["ux.omikuji_draw", "01", "hold_button"].join("."), to: uxKeyI4("01", "hold_draw") },
  { from: ["ux.omikuji_draw_i3", "02", "save_status"].join("."), to: uxKeyI5("02", "save_status") },
  ...MOVED_SCREEN_01,
  ...MOVED_SCREEN_02_03,
];
