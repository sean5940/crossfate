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

/** 이 증분(omikuji-draw-i6)이 새로 만드는 Key 의 이름이다 (ADR-0048 6절). 저장 안내 문단 하나뿐이다. 옛 문자열이 없어 `MOVED_UX_KEYS` 는 바뀌지 않는다. */
export type OmikujiI6Screen = "02";

export function uxKeyI6(screen: OmikujiI6Screen, element: "save_note"): string {
  return `ux.omikuji_draw_i6.${screen}.${element}`;
}

/** 이 에픽(epic-20261119)의 UX Key 이름이다 (ADR-0047 6절). 요소 이름은 화면별 레지스트리 값만 받는다. */
export type EpicKeyScreen = "01" | "02" | "03";

export type EpicKeyElement<S extends EpicKeyScreen> = S extends "01"
  ? "remaining" | "sound_toggle" | "bucket" | "pulled_stick" | "gauge" | "shake_start" | "hold_draw" | "waiting_message" | "fail_message" | "retry_button" | "sold_out_message" | "last_result_link"
  : S extends "02"
    ? "grade_name" | "result_art" | "ink_art" | "reading" | "today_task" | "save_image" | "save_status" | "share_button" | "copy_link" | "redraw" | "main_path" | "not_found_title" | "not_found_link"
    : "shared_date" | "grade_name" | "ink_art" | "reading_summary" | "join_draw" | "not_found_title" | "not_found_link";

/** 이 에픽(epic-20261119-i2)의 UX Key 이름이다 (ADR-0050 6절). 화면·요소 이름은 앞 에픽과 같고 접두만 다르다. */
export function uxKeyE20261119I2<S extends EpicKeyScreen>(screen: S, element: EpicKeyElement<S>): string {
  return `ux.epic_20261119_i2.${screen}.${element}`;
}

/** 이 에픽(epic-20261119-i2)의 UX Key 레지스트리 서른둘이다. 화면 01 열두 개, 02 열세 개, 03 일곱 개다. */
export const EPIC_20261119_I2_KEYS: readonly string[] = [
  "ux.epic_20261119_i2.01.remaining",
  "ux.epic_20261119_i2.01.sound_toggle",
  "ux.epic_20261119_i2.01.bucket",
  "ux.epic_20261119_i2.01.pulled_stick",
  "ux.epic_20261119_i2.01.gauge",
  "ux.epic_20261119_i2.01.shake_start",
  "ux.epic_20261119_i2.01.hold_draw",
  "ux.epic_20261119_i2.01.waiting_message",
  "ux.epic_20261119_i2.01.fail_message",
  "ux.epic_20261119_i2.01.retry_button",
  "ux.epic_20261119_i2.01.sold_out_message",
  "ux.epic_20261119_i2.01.last_result_link",
  "ux.epic_20261119_i2.02.grade_name",
  "ux.epic_20261119_i2.02.result_art",
  "ux.epic_20261119_i2.02.ink_art",
  "ux.epic_20261119_i2.02.reading",
  "ux.epic_20261119_i2.02.today_task",
  "ux.epic_20261119_i2.02.save_image",
  "ux.epic_20261119_i2.02.save_status",
  "ux.epic_20261119_i2.02.share_button",
  "ux.epic_20261119_i2.02.copy_link",
  "ux.epic_20261119_i2.02.redraw",
  "ux.epic_20261119_i2.02.main_path",
  "ux.epic_20261119_i2.02.not_found_title",
  "ux.epic_20261119_i2.02.not_found_link",
  "ux.epic_20261119_i2.03.shared_date",
  "ux.epic_20261119_i2.03.grade_name",
  "ux.epic_20261119_i2.03.ink_art",
  "ux.epic_20261119_i2.03.reading_summary",
  "ux.epic_20261119_i2.03.join_draw",
  "ux.epic_20261119_i2.03.not_found_title",
  "ux.epic_20261119_i2.03.not_found_link",
];

/** 옛 Key 문자열을 조각을 이어 만든다. 소스에 옛 문자열이 글자째 남지 않게 한다. */
function oldKey(...parts: string[]): string {
  return parts.join(".");
}

/** 이 에픽이 뽑기 화면(01)에서 옮긴 옛 Key 짝이다. 옛 문자열은 소스에 글자째 적지 않고 조각을 이어 만든다. */
export const MOVED_SCREEN_01: readonly { readonly from: string; readonly to: string }[] = [
  { from: oldKey("ux.omikuji_draw_i4", "01", "hold_draw"), to: uxKeyE20261119I2("01", "hold_draw") },
  { from: oldKey("ux.omikuji_draw", "01", "exhausted_message"), to: uxKeyE20261119I2("01", "sold_out_message") },
];

/** 이 에픽이 결과(02)와 공유(03) 화면에서 옮긴 옛 Key 짝 열아홉이다. 공유 `shared_date` 는 옛 Key 가 없다. */
export const MOVED_SCREEN_02_03: readonly { readonly from: string; readonly to: string }[] = [
  { from: oldKey("ux.omikuji_draw_i4", "02", "grade_name"), to: uxKeyE20261119I2("02", "grade_name") },
  { from: oldKey("ux.omikuji_draw_i4", "02", "result_art"), to: uxKeyE20261119I2("02", "result_art") },
  { from: oldKey("ux.omikuji_draw_i4", "02", "ink_art"), to: uxKeyE20261119I2("02", "ink_art") },
  { from: oldKey("ux.omikuji_draw_i4", "02", "reading"), to: uxKeyE20261119I2("02", "reading") },
  { from: oldKey("ux.omikuji_draw_i3", "02", "todo_line"), to: uxKeyE20261119I2("02", "today_task") },
  { from: oldKey("ux.omikuji_draw_i4", "02", "save_image"), to: uxKeyE20261119I2("02", "save_image") },
  { from: oldKey("ux.omikuji_draw_i5", "02", "save_status"), to: uxKeyE20261119I2("02", "save_status") },
  { from: oldKey("ux.omikuji_draw_i3", "02", "native_share"), to: uxKeyE20261119I2("02", "share_button") },
  { from: oldKey("ux.omikuji_draw_i3", "02", "copy_link"), to: uxKeyE20261119I2("02", "copy_link") },
  { from: oldKey("ux.omikuji_draw_i4", "02", "redraw"), to: uxKeyE20261119I2("02", "redraw") },
  { from: oldKey("ux.omikuji_draw_i3", "02", "saju_cta"), to: uxKeyE20261119I2("02", "main_path") },
  { from: oldKey("ux.omikuji_draw_i4", "02", "not_found_title"), to: uxKeyE20261119I2("02", "not_found_title") },
  { from: oldKey("ux.omikuji_draw_i4", "02", "not_found_link"), to: uxKeyE20261119I2("02", "not_found_link") },
  { from: oldKey("ux.omikuji_draw_i2", "03", "grade_name"), to: uxKeyE20261119I2("03", "grade_name") },
  { from: oldKey("ux.omikuji_draw_i2", "03", "ink_art"), to: uxKeyE20261119I2("03", "ink_art") },
  { from: oldKey("ux.omikuji_draw_i4", "03", "reading_summary"), to: uxKeyE20261119I2("03", "reading_summary") },
  { from: oldKey("ux.omikuji_draw_i2", "03", "try_draw"), to: uxKeyE20261119I2("03", "join_draw") },
  { from: oldKey("ux.omikuji_draw_i2", "03", "not_found_title"), to: uxKeyE20261119I2("03", "not_found_title") },
  { from: oldKey("ux.omikuji_draw_i2", "03", "not_found_link"), to: uxKeyE20261119I2("03", "not_found_link") },
];

/** 앞 에픽(epic-20261119)의 옛 Key 서른둘이 이 에픽의 새 Key 로 옮겨 간 짝이다. 옛 접두에 새 접두 뒤의 화면·요소 이름을 붙여 만든다. */
const MOVED_PREV_EPIC: readonly { readonly from: string; readonly to: string }[] = EPIC_20261119_I2_KEYS.map((to) => ({
  from: oldKey("ux", "epic_20261119", to.slice("ux.epic_20261119_i2.".length)),
  to,
}));

/**
 * 옛 Key 문자열과 옮긴 Key 문자열의 쌍이다 (ADR-0046 6절, ADR-0050 2.1). 옛 문자열은 소스에 글자째 적지 않고 조각을 이어 만든다.
 * 소스 훑기 시험이 `from` 이 소스에 남지 않았는지 본다. `to` 는 모두 `EPIC_20261119_I2_KEYS` 안의 값이다.
 */
export const MOVED_UX_KEYS: readonly { readonly from: string; readonly to: string }[] = [
  { from: oldKey("ux.omikuji_draw", "01", "hold_button"), to: uxKeyE20261119I2("01", "hold_draw") },
  { from: oldKey("ux.omikuji_draw_i3", "02", "save_status"), to: uxKeyE20261119I2("02", "save_status") },
  ...MOVED_SCREEN_01,
  ...MOVED_SCREEN_02_03,
  ...MOVED_PREV_EPIC,
];

/** 쪽지 여덟 항목의 이름이다. `slips.ko.ts` 의 `OMIKUJI_FORTUNE_ITEMS` 와 같은 값이다. */
type SlipItemName = "wish" | "waiting" | "lost" | "travel" | "business" | "study" | "love" | "health";

/** 이 에픽(epic-20261220) 쪽지 판 결과 화면(02)이 새로 만드는 요소다. 나머지 요소는 앞 에픽 Key 를 그대로 쓴다. */
export type E20261220ResultElement = "stick_line" | "grade_hanja" | "item_list" | `item_${SlipItemName}`;

/** 이 에픽(epic-20261220) 쪽지 판 결과 화면의 UX Key 이름이다 (UX-epic-20261220-02). */
export function uxKeyE20261220Result(element: E20261220ResultElement): string {
  return `ux.epic_20261220.02.${element}`;
}

/** 증분 epic-20261220-i2 결과 화면이 새로 만드는 요소다 (UX-epic-20261220-i2-02). 더한 항목 둘과 오류 상태 셋이다. */
export type E20261220I2ResultElement = "item_move" | "item_gossip" | "open_fail" | "open_retry" | "back_to_draw";

export function uxKeyE20261220I2Result(element: E20261220I2ResultElement): string {
  return `ux.epic_20261220_i2.02.${element}`;
}

/** 궁합 공유 상자의 무료 안내 줄 Key 다 (UX-epic-20261220-i2-03). */
export const UX_KEY_MATCH_FREE_NOTICE = "ux.epic_20261220_i2.03.free_notice" as const;

/** 결과 화면 본편 안내 문단의 Key 다 (ADR-0052 6절). `EPIC_20261119_I2_KEYS` 에는 넣지 않는다. */
export const UX_KEY_MAIN_PATH_GUIDE = "ux.epic_20261119_i3.02.main_path_guide";

/** 결과 화면 판의 둘째 접힌 겹 Key 다 (ADR-0056 6절). */
export const UX_KEY_FOLD_SECOND = "ux.svg_css_8_280ms.02.fold_second" as const;

/** 결과 화면 판의 셋째 접힌 겹 Key 다 (ADR-0056 6절). */
export const UX_KEY_FOLD_THIRD = "ux.svg_css_8_280ms.02.fold_third" as const;

/** 이 에픽(svg-css-8-280ms)의 UX Key 레지스트리 둘이다(keys.md 2절). `EPIC_20261119_I2_KEYS` 에는 넣지 않는다. 그 목록을 통째로 견주는 시험이 있다. */
export const SVG_CSS_8_280MS_KEYS = [UX_KEY_FOLD_SECOND, UX_KEY_FOLD_THIRD] as const;
