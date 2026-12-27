/**
 * 토정비결 조견표 쪽(`/newyear/tojeong`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 다른 쪽의 링크가 모두 이 목록을 읽는다.
 * 언어를 더할 때는 `content/tojeong/<언어>.json` 을 쓰고 `content/tojeong/index.ts` 와 여기에 더한다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const TOJEONG_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type TojeongLocale = (typeof TOJEONG_LOCALES)[number];

export function isTojeongLocale(locale: string): locale is TojeongLocale {
  return (TOJEONG_LOCALES as readonly string[]).includes(locale);
}
