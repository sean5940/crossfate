/**
 * 띠 순서와 12간지 표(`/zodiac`)를 가진 언어다. 주소, 사이트맵, 언어 이동, 입구 링크가 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례: `content/zodiac/<언어>.json` 을 쓰고 여기와 `content/zodiac/index.ts` 의 표에 한 줄씩 더한다.
 * 그다음 `share:previews` 와 `zodiac:files` 로 공유 그림과 순서표를 그린다.
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const ZODIAC_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type ZodiacLocale = (typeof ZODIAC_LOCALES)[number];

export function isZodiacLocale(locale: string | null | undefined): locale is ZodiacLocale {
  return (ZODIAC_LOCALES as readonly (string | null | undefined)[]).includes(locale);
}
