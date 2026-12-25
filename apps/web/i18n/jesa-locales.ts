/**
 * 제사상 차림(`/jesa/sang`), 제사 순서(`/jesa`), 49재와 삼우제 날짜(`/jesa/49jae`)를 가진 언어다. 주소, 사이트맵, 언어 이동, 입구 링크가 모두 이 목록을 읽는다.
 * 우리나라 제사와 차례를 다루는 글이라 한국어에만 둔다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const JESA_LOCALES = ["ko"] as const;

export type JesaLocale = (typeof JESA_LOCALES)[number];

export function isJesaLocale(locale: string): locale is JesaLocale {
  return (JESA_LOCALES as readonly string[]).includes(locale);
}
