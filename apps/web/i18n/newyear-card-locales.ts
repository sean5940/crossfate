/**
 * 새해 연하장(`/newyear/card`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 띠 쪽의 연하장 단추가 모두 이 목록을 읽는다.
 * 언어를 더할 때는 `i18n/newyear-card.json` 에 문구를 넣고 여기에 한 줄 더한다. 인사말은 `content/newyear/ddi/<언어>.json` 의 것을 쓴다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const NEWYEAR_CARD_LOCALES = ["ko"] as const;

export type NewyearCardLocale = (typeof NEWYEAR_CARD_LOCALES)[number];

export function isNewyearCardLocale(locale: string): locale is NewyearCardLocale {
  return (NEWYEAR_CARD_LOCALES as readonly string[]).includes(locale);
}
