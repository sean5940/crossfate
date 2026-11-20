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
