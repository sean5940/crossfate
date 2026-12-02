// 시그니처는 ADR-0014 6절 그대로.
import { editionFor, legalDocs, type LegalVersion } from "@/lib/legal";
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

/**
 * 광고 절을 더한 처리방침 판의 시행일이다(ADR-0062 6절, `YYYY-MM-DD`).
 * 지금 값은 이 자리를 처음 만든 날로 둔 자리값이다. 실제 시행일은 배포 PR 에서 정한다(ADR-0062 2.9).
 */
export const PRIVACY_AD_EDITION_DATE: string = "2026-12-02";

// 아래 둘은 ADR-0041 6절 시그니처다. 지난 판 화면이 쓴다.
export function legalEditionHref(locale: AppLocale, slug: string, effectiveDate: DateKey): string {
  return `${legalHref(locale, slug)}/editions/${effectiveDate}`;
}

/** 그 문서의 이전 판 가운데 적용일이 effectiveDate 인 판. 없는 문서나 날짜면 null 이다. 지금 맨 위 판은 찾지 않는다. */
export function findPastEdition(input: {
  locale: AppLocale;
  country: string | null;
  slug: string;
  effectiveDate: DateKey;
}): { effectiveDate: DateKey; body: LegalVersion } | null {
  const doc = legalDocs(input.locale, input.country).find((d) => d.slug === input.slug);
  const body = doc?.previous?.find((version) => version.updatedAt === input.effectiveDate);
  return body ? { effectiveDate: input.effectiveDate, body } : null;
}
