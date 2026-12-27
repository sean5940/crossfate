/**
 * 이름 궁합(`/name-match`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 입구 링크가 모두 이 목록을 읽는다.
 * 언어를 더할 때는 `content/name-match/<언어>.json` 을 쓰고 `content/name-match/index.ts` 와 여기에 더한다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const NAME_MATCH_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type NameMatchLocale = (typeof NAME_MATCH_LOCALES)[number];

export function isNameMatchLocale(locale: string): locale is NameMatchLocale {
  return (NAME_MATCH_LOCALES as readonly string[]).includes(locale);
}
