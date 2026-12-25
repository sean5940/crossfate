/**
 * 환갑·칠순·팔순 쪽(`/hwangap`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 다른 쪽의 링크가 모두 이 목록을 읽는다.
 * 언어를 더할 때는 `content/hwangap/<언어>.json` 을 쓰고 여기에 더한다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const HWANGAP_LOCALES = ["ko"] as const;

export type HwangapLocale = (typeof HWANGAP_LOCALES)[number];

export function isHwangapLocale(locale: string): locale is HwangapLocale {
  return (HWANGAP_LOCALES as readonly string[]).includes(locale);
}
