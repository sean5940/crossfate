/**
 * 설날 쪽(`/seollal`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 다른 쪽의 링크가 모두 이 목록을 읽는다.
 * 영어와 일본어의 설날 답은 `/year/2027` 이 맡는다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const SEOLLAL_LOCALES = ["ko"] as const;

export type SeollalLocale = (typeof SEOLLAL_LOCALES)[number];

export function isSeollalLocale(locale: string): locale is SeollalLocale {
  return (SEOLLAL_LOCALES as readonly string[]).includes(locale);
}
