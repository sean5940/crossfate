/**
 * 신살 찾기(`/sinsal`, `/sinsal/<이름>`)를 가진 언어다. 주소, 사이트맵, 바닥글, 언어 이동이 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례
 * 1. 그 나라에서 부르는 이름과 찾는 양을 먼저 잰다. 신살 이름과 규칙은 나라마다 다르게 굳었다.
 * 2. `content/sinsal` 의 글을 그 언어로 쓰고 이 목록에 언어를 넣는다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const SINSAL_LOCALES = ["ko"] as const;

export type SinsalLocale = (typeof SINSAL_LOCALES)[number];

export function isSinsalLocale(locale: string): locale is SinsalLocale {
  return (SINSAL_LOCALES as readonly string[]).includes(locale);
}
