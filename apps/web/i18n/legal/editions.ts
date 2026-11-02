// 시그니처는 ADR-0014 6절 그대로.
import { editionFor } from "@/lib/legal";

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
