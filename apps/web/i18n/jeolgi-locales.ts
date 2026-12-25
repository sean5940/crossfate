/**
 * 24절기 날짜와 시간(`/jeolgi`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 입구 링크가 모두 이 목록을 읽는다.
 * 한국 시각과 우리 풍속을 다루는 글이라 한국어에만 둔다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const JEOLGI_LOCALES = ["ko"] as const;

export type JeolgiLocale = (typeof JEOLGI_LOCALES)[number];

export function isJeolgiLocale(locale: string): locale is JeolgiLocale {
  return (JEOLGI_LOCALES as readonly string[]).includes(locale);
}
