/**
 * 산통 뽑기 화면을 가진 언어다. 주소, 메뉴, 첫 화면 입구, 사이트맵, 언어 이동이 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례
 * 1. `i18n/<언어>/santong.json`(화면 문구)과 `santong-slips.json`(등급·항목·풀이·시), `home-omikuji-entry.json`(첫 화면 입구)을 쓴다.
 * 2. 이 목록에 언어를 넣는다. 타입 검사가 자료를 이을 표를 알려 준다. 차례로 `components/omikuji/copy-by-locale.ts`,
 *    `content/expressions/index.ts`, `content/expressions/check.ts`(금지 낱말), `components/home/omikuji-entry.ts` 다.
 * 3. `scripts/omikuji-grade-preview` 에 그 언어 글꼴을 두고 `omikuji:grade-previews <언어>` 로 공유 그림을 그린다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다. 언어를 켜고 끄는 일은 `ENABLED_LOCALES` 가 따로 정한다.
 */
export const SANTONG_LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;

export type SantongLocale = (typeof SANTONG_LOCALES)[number];

export function isSantongLocale(locale: string): locale is SantongLocale {
  return (SANTONG_LOCALES as readonly string[]).includes(locale);
}
