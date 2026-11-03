/**
 * 처리방침 페이지 시험 진입점이다 (ADR-0024 6절 `privacyPageElement`).
 *
 * 운영 약관 라우트의 기본 export(`LegalPage`)를 처리방침 slug 로 불러 i18n 제공자로 감싼다.
 * 부르는 시험이 `next/headers` 를 대체해야 한다. 페이지가 요청 헤더에서 접속 나라를 읽기 때문이다.
 */

import type { JSX } from "react";

import LegalPage from "@/app/[locale]/legal/[slug]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import type { AppLocale } from "@/i18n/config";
import { PRIVACY_SLUG } from "@/i18n/legal/editions";

export async function privacyPageElement(locale: AppLocale): Promise<JSX.Element> {
  const page = await LegalPage({ params: Promise.resolve({ locale, slug: PRIVACY_SLUG }) });
  return withI18nProvider(locale, page);
}
