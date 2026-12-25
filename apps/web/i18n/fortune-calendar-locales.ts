/**
 * 이번 주·올해·그룹 운세 화면을 가진 언어다. 그룹 주소, 첫 화면 조각, 결과·궁합 화면의 구획, 언어 이동이 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례
 * 1. `i18n/<언어>/fortune-calendar.json`(화면 문구)과 `fortune-calendar-lines.json`(운세·풀이 문장)을 쓴다.
 * 2. 이 목록에 언어를 넣는다. 타입 검사가 자료를 이을 두 표(`i18n/fortune-calendar-screens.ts`, `server/fortune-calendar/lines.ts`)를 알려 준다.
 * 3. `i18n/__tests__/fortune-calendar-copy.test.ts` 가 문장 수, 빈 글, 다른 언어 글, 겹친 문장을 본다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다. 언어를 켜고 끄는 일은 `ENABLED_LOCALES` 가 따로 정한다.
 */
export const FORTUNE_CALENDAR_LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const;

export type FortuneCalendarLocale = (typeof FORTUNE_CALENDAR_LOCALES)[number];

/** 한국어 정본은 코드 상수에 있고 나머지 언어는 JSON 에 있다. */
export type FortuneCalendarForeignLocale = Exclude<FortuneCalendarLocale, "ko">;

export function isFortuneCalendarLocale(locale: string): locale is FortuneCalendarLocale {
  return (FORTUNE_CALENDAR_LOCALES as readonly string[]).includes(locale);
}
