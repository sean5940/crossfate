// 시그니처는 ADR-0014 6절 그대로.
import { editionFor } from "@/lib/legal";
import type { DateKey } from "@/server/fortune-calendar/kst-period";

import type { AppLocale } from "../config";

export const COMMON_ENGLISH_LEGAL_EDITION = "GLOBAL.en";

export function pickLegalEdition(input: { locale: AppLocale; country: string | null }): string {
  if (input.locale === "en") return COMMON_ENGLISH_LEGAL_EDITION;
  const edition = editionFor(input.locale, input.country);
  return edition ? `${edition.country}.${edition.locale}` : "";
}

export function legalHref(locale: AppLocale, slug: string): string {
  return `/${locale}/legal/${slug}`;
}

// 값은 lib/legal.ts 의 LEGAL_SLUGS 에서 옮겼다.
export const PRIVACY_SLUG = "privacy";

// 아래 둘은 ADR-0041 6절 스텁이다. TASK-1 이 채운다. `body` 꼴은 그때 정한다(impl/TASK-0a.md N절 (사) 참고).
export function legalEditionHref(locale: AppLocale, slug: string, effectiveDate: DateKey): string {
  void locale;
  void slug;
  void effectiveDate;
  return "";
}

export function findPastEdition(input: {
  locale: AppLocale;
  country: string | null;
  slug: string;
  effectiveDate: DateKey;
}): { effectiveDate: DateKey; body: unknown } | null {
  void input;
  return null;
}
