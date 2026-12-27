/**
 * 두 생일로 보는 사주 궁합 화면(`/match`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 바닥글이 모두 이 목록을 읽는다.
 * 저장된 궁합(`/match/<아이디>`)은 이 목록과 상관없이 모든 언어에 있다.
 *
 * 언어를 더하는 차례: `content/pair-match/copy/<언어>.json` 을 쓰고 이 목록과 `content/pair-match/index.ts` 의 표에 한 줄씩 더한다.
 * 공유 그림은 `share:previews` 로 그린다. 빠진 줄은 타입 오류로 드러난다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const MATCH_PAGE_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type MatchPageLocale = (typeof MATCH_PAGE_LOCALES)[number];

export function isMatchPageLocale(locale: string): locale is MatchPageLocale {
  return (MATCH_PAGE_LOCALES as readonly string[]).includes(locale);
}
