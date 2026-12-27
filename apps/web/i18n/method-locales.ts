/**
 * 사주 계산 방법 쪽(`/method`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 바닥글과 만세력의 링크가 모두 이 목록을 읽는다.
 * 언어를 더할 때는 `content/method/copy/<언어>.json` 을 쓰고 `content/method/index.ts` 와 이 목록에 한 줄씩 더한다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const METHOD_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type MethodLocale = (typeof METHOD_LOCALES)[number];

export function isMethodLocale(locale: string): locale is MethodLocale {
  return (METHOD_LOCALES as readonly string[]).includes(locale);
}
