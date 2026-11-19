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

/**
 * 옛 Key 문자열과 옮긴 Key 문자열의 쌍이다 (ADR-0046 6절). 옛 문자열은 소스에 글자째 적지 않고 조각을 이어 만든다.
 * 소스 훑기 시험이 `from` 이 소스에 남지 않았는지 본다.
 */
export const MOVED_UX_KEYS: readonly { readonly from: string; readonly to: string }[] = [
  { from: ["ux.omikuji_draw", "01", "hold_button"].join("."), to: uxKeyI4("01", "hold_draw") },
  { from: ["ux.omikuji_draw_i3", "02", "save_status"].join("."), to: uxKeyI5("02", "save_status") },
];
