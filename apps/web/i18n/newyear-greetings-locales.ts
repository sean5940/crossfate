/**
 * 연말·새해 인사말 쪽(`/newyear/greetings`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 다른 쪽의 링크가 모두 이 목록을 읽는다.
 * 언어를 더할 때는 `content/newyear-greetings/<언어>.json` 을 쓰고 `content/newyear-greetings/index.ts` 와 여기에 더한다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const NEWYEAR_GREETINGS_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type NewyearGreetingsLocale = (typeof NEWYEAR_GREETINGS_LOCALES)[number];

export function isNewyearGreetingsLocale(locale: string): locale is NewyearGreetingsLocale {
  return (NEWYEAR_GREETINGS_LOCALES as readonly string[]).includes(locale);
}
