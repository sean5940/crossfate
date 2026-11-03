/**
 * 메인 페이지 시험 진입점이다 (ADR-0023 6절 `homePageElement`).
 *
 * `page.tsx` 는 Next 가 정한 export 만 둘 수 있어서 진입점을 이 파일에 둔다.
 * 운영 메인 페이지의 기본 export(`Home`)를 `params` Promise 로 await 한 뒤 i18n 제공자로 감싼다.
 * 루트 레이아웃은 감싸지 않는다. `refundPolicyPageElement` 와 같은 규칙이다.
 * 부르는 시험이 `next/server`(`connection()`)와 `server-only` 를 vi.mock 으로 대체해야 한다.
 * 결과 수는 `@/server/home/reading-count-source` 대체나 실제 저장소로 준다.
 */

import type { JSX } from "react";

import Home from "@/app/[locale]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import type { AppLocale } from "@/i18n/config";

export async function homePageElement(locale: AppLocale): Promise<JSX.Element> {
  const page = await Home({ params: Promise.resolve({ locale }) });
  return withI18nProvider(locale, page);
}
