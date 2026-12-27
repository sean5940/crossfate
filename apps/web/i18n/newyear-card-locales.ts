/**
 * 새해 연하장(`/newyear/card`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 띠 쪽의 연하장 단추가 모두 이 목록을 읽는다.
 * 언어를 더할 때는 `i18n/newyear-card.json` 에 문구를, `lib/newyear/card-scene.ts` 의 `CARD_LIMITS` 에 글자 수를 넣고 여기에 더한다. 낱말 사이를 띄지 않는 언어면 줄을 바꿀 자리도 `lib/newyear/card-breaks.ts` 에 정한다.
 * 인사말은 `content/newyear/ddi/<언어>.json` 의 것을 쓴다. 카드 머리의 새해 인사와 말이 겹치는 글만 `content/newyear/card-greetings.json` 에 따로 적는다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const NEWYEAR_CARD_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

export type NewyearCardLocale = (typeof NEWYEAR_CARD_LOCALES)[number];

export function isNewyearCardLocale(locale: string): locale is NewyearCardLocale {
  return (NEWYEAR_CARD_LOCALES as readonly string[]).includes(locale);
}
