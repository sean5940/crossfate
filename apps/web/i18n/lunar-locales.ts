/**
 * 음력 변환과 우리 집 음력 날짜 화면(`/lunar`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 바닥글이 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례: `content/lunar/copy/<언어>.json` 을 쓰고 이 목록과 `content/lunar/index.ts` 의 표에 한 줄씩 더한다.
 * 공유 그림은 `share:previews` 로 그린다. 빠진 줄은 타입 오류로 드러난다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const LUNAR_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type LunarLocale = (typeof LUNAR_LOCALES)[number];

export function isLunarLocale(locale: string): locale is LunarLocale {
  return (LUNAR_LOCALES as readonly string[]).includes(locale);
}
