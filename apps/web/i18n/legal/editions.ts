// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0014 6절 그대로.
import type { AppLocale } from "../config";

export const COMMON_ENGLISH_LEGAL_EDITION = "GLOBAL.en";

export function pickLegalEdition(input: { locale: AppLocale; country: string | null }): string {
  void input;
  return "";
}

export function legalHref(locale: AppLocale, slug: string): string {
  void locale;
  void slug;
  return "";
}

// 값은 lib/legal.ts 의 LEGAL_SLUGS 에서 옮겼다.
export const PRIVACY_SLUG = "privacy";
