/**
 * 개인정보처리방침 화면 시험 진입점이다 (ADR-0019 6절 `privacyPageElement`).
 *
 * 약관 라우트의 기본 export 를 개인정보처리방침 slug 로 불러 그린 페이지 전체를 i18n 제공자로 감싼다.
 * 라우트 파일은 import 만 한다. 페이지가 요청 헤더에서 접속 나라를 읽으니 시험이 `next/headers` 를 대체해야 한다.
 */

import type { Locale as AppLocale } from "@crossfate/narrate";
import type { JSX } from "react";

import LegalPage from "@/app/[locale]/legal/[slug]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";

/** `lib/legal.ts` 의 `LEGAL_SLUGS` 두 번째 값이다. */
const PRIVACY_SLUG = "privacy";

export async function privacyPageElement(locale: AppLocale): Promise<JSX.Element> {
  const page = await LegalPage({ params: Promise.resolve({ locale, slug: PRIVACY_SLUG }) });
  return withI18nProvider(locale, page);
}
