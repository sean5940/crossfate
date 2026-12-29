/**
 * 한국어로 서로 부르는 말(`/what-to-call`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 다른 쪽의 링크가 모두 이 목록을 읽는다.
 *
 * 한국 사람은 이 답을 알고 있어 한국어 쪽은 만들지 않는다. 베트남어는 아직 글이 없다.
 * 언어를 더하려면 `content/what-to-call/<언어>.json` 을 쓰고 아래 목록과 `content/what-to-call/index.ts` 에 한 줄씩 더한다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const WHAT_TO_CALL_LOCALES = ["en", "ja", "zh-hant", "th"] as const;

export type WhatToCallLocale = (typeof WHAT_TO_CALL_LOCALES)[number];

export function isWhatToCallLocale(locale: string): locale is WhatToCallLocale {
  return (WHAT_TO_CALL_LOCALES as readonly string[]).includes(locale);
}
