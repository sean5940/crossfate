/**
 * 제야의 종 화면(`/bell`)을 가진 언어다. 주소, 첫 화면 입구, 사이트맵, 언어 이동이 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례
 * 1. `content/bell/lines/<언어>.json`(번째마다 글), `reading/<언어>.json`(읽을거리), `copy/<언어>.json`(화면 문구)을 쓴다.
 * 2. 이 목록에 언어를 넣고 `content/bell/index.ts` 의 표에 한 줄 더한다. 다 차는 횟수는 `lib/bell/pieces.ts` 에 이미 있다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const BELL_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type BellLocale = (typeof BELL_LOCALES)[number];

export function isBellLocale(locale: string): locale is BellLocale {
  return (BELL_LOCALES as readonly string[]).includes(locale);
}
