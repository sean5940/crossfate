/**
 * 네 나라의 조심하는 해(`/careful-year`)를 가진 언어다. 주소, 사이트맵, 언어 이동, 바닥글이 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례: `content/careful-year/<언어>.json` 을 쓰고 여기와 `content/careful-year/index.ts` 의 표에 한 줄씩 더한다.
 * 그다음 `server/careful-year/words.ts` 의 이름 잇는 법과 `share:previews` 의 공유 그림을 채운다.
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const CAREFUL_YEAR_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type CarefulYearLocale = (typeof CAREFUL_YEAR_LOCALES)[number];

export function isCarefulYearLocale(locale: string | null | undefined): locale is CarefulYearLocale {
  return (CAREFUL_YEAR_LOCALES as readonly (string | null | undefined)[]).includes(locale);
}
