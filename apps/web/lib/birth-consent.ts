/**
 * 생년월일을 서버로 보내기 전에 어느 언어 화면이 어떤 동의를 받는지 정한다.
 * 브라우저 폼과 서버 처리기가 같은 함수를 부른다. 문구는 `i18n/<언어>/birth-consent.json` 에 있다.
 */

/** 동의 칸의 이름이다. 폼이 이 이름으로 `on` 을 보낸다. */
export type BirthConsentField = "consentProcessing" | "consentTransfer";

/** 여기 없는 언어는 동의 칸을 그리지 않고 서버도 묻지 않는다. */
const REQUIRED: Readonly<Record<string, readonly BirthConsentField[]>> = {
  "zh-hant": ["consentProcessing"],
  vi: ["consentProcessing", "consentTransfer"],
};

export function requiredBirthConsents(locale: string): readonly BirthConsentField[] {
  return Object.hasOwn(REQUIRED, locale) ? REQUIRED[locale]! : [];
}

/** 그 언어가 요구하는데 체크하지 않은 칸을 화면 차례대로 낸다. */
export function missingBirthConsents(locale: string, formData: FormData): readonly BirthConsentField[] {
  return requiredBirthConsents(locale).filter((field) => formData.get(field) !== "on");
}
