/**
 * 이 증분(omikuji-draw-i2)의 UX Key 이름을 만든다 (ADR-0041 6절). 순수 모듈이다.
 * 요소 이름(`element`)은 화면 명세 UX Key 레지스트리 값을 그대로 넘긴다.
 */

export type OmikujiI2Screen = "01" | "02" | "03";

export function uxKeyI2(screen: OmikujiI2Screen, element: string): string {
  return `ux.omikuji_draw_i2.${screen}.${element}`;
}
