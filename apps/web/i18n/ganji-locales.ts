/**
 * 육십갑자 표(`/ganji`)를 가진 언어다. 주소, 사이트맵, 언어 이동, 입구 링크가 모두 이 목록을 읽는다.
 * 한국사 사건으로 해 이름을 찾는 글이라 한국어에만 둔다. 영어와 일본어의 예순 칸은 `/zodiac` 에 있다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const GANJI_LOCALES = ["ko"] as const;

export type GanjiLocale = (typeof GANJI_LOCALES)[number];

export function isGanjiLocale(locale: string): locale is GanjiLocale {
  return (GANJI_LOCALES as readonly string[]).includes(locale);
}
