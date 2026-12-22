/**
 * 루트 레이아웃이 `<style>` 로 한 번 내는 판 CSS 다(ADR-0078 2.2). 판은 기기 설정으로만 갈려 서버 HTML 은 두 판이 같다.
 * 옛 `--color-*` 이름은 여기서 내지 않는다. 전역 CSS(`app/globals.css`)가 같은 :root 에서 이 변수들에 잇는다.
 */
import { krCssVariables } from "@/lib/design/kr-tokens";
import { krThemeCss } from "@/lib/newyear/kr-tokens";

/**
 * 판에 맞지 않는 부품을 숨긴다. 부품이 인라인 `display` 를 달아도 숨도록 `!important` 를 쓴다.
 * 두 질의가 서로의 여집합이라 어느 기기에서나 한 쪽만 보인다.
 */
export const THEME_ONLY_CSS =
  "@media not all and (prefers-color-scheme: dark){[data-kr-night-only]{display:none!important}}" +
  "@media (prefers-color-scheme: dark){[data-kr-day-only]{display:none!important}}";

export const ROOT_THEME_CSS =
  `:root{${krCssVariables("light")}}` +
  `@media (prefers-color-scheme: dark){:root{${krCssVariables("dark")}}}` +
  krThemeCss(":root") +
  THEME_ONLY_CSS;
