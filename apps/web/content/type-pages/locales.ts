/**
 * 유형 화면의 네 체계 풀이·생년월일 예시·자주 묻는 질문과 유형 목록(`/type`)이 있는 언어다.
 * 언어를 더하려면 `type-pages.<언어>.json` 을 넣고 여기 이름을 적는다. 그러면 타입 검사가
 * `server/type-pages/type-page-packs.ts` 의 빠진 등록 줄을 짚는다.
 * Worker 진입점이 언어 이동을 정할 때도 읽으므로 자료를 import 하지 않는다.
 */
export const TYPE_PAGE_LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;
export type TypePageLocale = (typeof TYPE_PAGE_LOCALES)[number];

export function isTypePageLocale(locale: string): locale is TypePageLocale {
  return (TYPE_PAGE_LOCALES as readonly string[]).includes(locale);
}
