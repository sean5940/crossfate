/**
 * 띠 궁합(`/zodiac-match`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 입구 링크가 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례
 * 1. `content/zodiac-match/` 의 `eyes`·`hub`·`ui` 에 `<언어>.json` 을 쓴다.
 * 2. 아래 목록과 `content/zodiac-match/index.ts`, `lib/zodiac-match/load.ts` 의 표에 한 줄씩 더한다. 빠진 줄은 타입 오류로 드러난다.
 * 3. `share:previews` 로 짝마다의 미리보기 그림을, `zodiac-match:tables` 로 저장하는 표를 그린다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const ZODIAC_MATCH_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type ZodiacMatchLocale = (typeof ZODIAC_MATCH_LOCALES)[number];

export function isZodiacMatchLocale(locale: string): locale is ZodiacMatchLocale {
  return (ZODIAC_MATCH_LOCALES as readonly string[]).includes(locale);
}
