/**
 * 결과 페이지 시험 진입점이다 (ADR-0023 6절 `resultPageWithStartElement`).
 *
 * 운영 결과 페이지의 기본 export 를 `params` 와 `searchParams`(`start`) Promise 로 await 한 뒤 i18n 제공자로 감싼다.
 * 부르는 시험이 `next/headers`·`next/navigation`·`next/cache`·`next/og`·`next/server`·`server-only`·`@/app/actions` 를
 * vi.mock 으로 대체하고 `@/lib/db` 의 `store()` 에 결과를 넣어 두어야 한다.
 * 그룹 만들기 자리는 소유 쿠키에 결과 id 가 있어야 그려지므로 `next/headers` 대체가 그 쿠키를 줘야 한다.
 */

import type { JSX } from "react";

import ResultPage from "@/app/[locale]/result/[id]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import type { AppLocale } from "@/i18n/config";

export async function resultPageWithStartElement(
  locale: AppLocale,
  resultId: string,
  start?: string,
): Promise<JSX.Element> {
  const page = await ResultPage({
    params: Promise.resolve({ locale, id: resultId }),
    searchParams: Promise.resolve(start === undefined ? {} : { start }),
  });
  return withI18nProvider(locale, page);
}
