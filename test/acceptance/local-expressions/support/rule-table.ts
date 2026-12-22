/**
 * 테스트 계획 1절 「규칙 표」를 옮긴 것이다. 쿠키 없는 뿌리 요청의 기대 언어와 자동 판정 신호다.
 * `browserLang` 은 헤더에 처음 적힌 언어의 주 태그라 중국어 다섯 행이 모두 `zh` 다.
 */

export interface RuleRow {
  id: string;
  acceptLanguage: string;
  enabledLocales: string;
  locale: "ko" | "en" | "ja";
  browserLang: string;
}

export const KO_EN = "ko,en";
export const KO_EN_JA = "ko,en,ja";

export const RULE_ROWS: readonly RuleRow[] = [
  { id: "R01", acceptLanguage: "ko-KR", enabledLocales: KO_EN, locale: "ko", browserLang: "ko" },
  { id: "R02", acceptLanguage: "en-GB", enabledLocales: KO_EN, locale: "en", browserLang: "en" },
  { id: "R03", acceptLanguage: "ja-JP", enabledLocales: KO_EN, locale: "en", browserLang: "ja" },
  { id: "R04", acceptLanguage: "zh-TW", enabledLocales: KO_EN, locale: "en", browserLang: "zh" },
  { id: "R05", acceptLanguage: "zh-Hant", enabledLocales: KO_EN, locale: "en", browserLang: "zh" },
  { id: "R06", acceptLanguage: "zh-CN", enabledLocales: KO_EN, locale: "en", browserLang: "zh" },
  { id: "R07", acceptLanguage: "zh-Hans", enabledLocales: KO_EN, locale: "en", browserLang: "zh" },
  { id: "R08", acceptLanguage: "zh", enabledLocales: KO_EN, locale: "en", browserLang: "zh" },
  { id: "R09", acceptLanguage: "id", enabledLocales: KO_EN, locale: "en", browserLang: "id" },
  { id: "R10", acceptLanguage: "ar", enabledLocales: KO_EN, locale: "en", browserLang: "ar" },
  { id: "R11", acceptLanguage: "fr", enabledLocales: KO_EN, locale: "en", browserLang: "fr" },
  { id: "R12", acceptLanguage: "fr, ko;q=0.5", enabledLocales: KO_EN, locale: "ko", browserLang: "fr" },
  { id: "R13", acceptLanguage: "ja-JP", enabledLocales: KO_EN_JA, locale: "ja", browserLang: "ja" },
  { id: "R14", acceptLanguage: "zh-TW", enabledLocales: KO_EN_JA, locale: "en", browserLang: "zh" },
];

/** 규칙 표의 행 수다. 표가 줄어 시험이 헛도는 것을 막는다. */
export const RULE_ROW_COUNT = 14;

/** R01~R12 의 헤더 열둘과 헤더 없음이다(TC-local-expressions-002). */
export const PREF_ACCEPT_LANGUAGES: readonly (string | null)[] = [
  ...RULE_ROWS.slice(0, 12).map((row) => row.acceptLanguage),
  null,
];
