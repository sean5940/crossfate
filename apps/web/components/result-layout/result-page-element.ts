/**
 * 결과 화면 시험 진입점이다 (ADR-0016 6절 `resultPageElement`).
 *
 * 실제 결과 라우트의 기본 export 를 같은 인자로 불러 그린 페이지 전체를 i18n 제공자로 감싸서 돌려준다.
 * 라우트 파일은 import 만 하고 고치지 않는다. 시험이 저장소·소유 쿠키·요청 헤더 모듈을 대체해야 한다.
 */

import type { Locale as AppLocale } from "@crossfate/narrate";
import type { JSX } from "react";

import ResultPage from "@/app/[locale]/result/[id]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";

export async function resultPageElement(locale: AppLocale, resultId: string): Promise<JSX.Element> {
  const page = await ResultPage({ params: Promise.resolve({ locale, id: resultId }) });
  return withI18nProvider(locale, page);
}
