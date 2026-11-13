// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
// 부르는 시험이 server-only·next/headers·next/navigation 과 `@/lib/db`(fixtures.ts 의 대역 값)를 vi.mock 으로 바꾼다.
import type { JSX } from "react";

import MatchPage from "@/app/[locale]/match/[id]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import type { AppLocale } from "@/i18n/config";
import { creatorCookieHeader } from "@/server/result-view/creator-check";

import { setFixtureCookieHeader } from "./fixtures";

/**
 * 궁합 route 의 기본 export 를 그대로 불러 페이지 전체를 i18n 제공자로 감싼다.
 * creatorResultIds 의 소유 쿠키를 요청 쿠키로 둔다. 비우면 쿠키 없는 요청이다.
 */
export async function lockedMatchPageElement(
  locale: AppLocale,
  matchId: string,
  opts?: { creatorResultIds?: readonly string[] },
): Promise<JSX.Element> {
  setFixtureCookieHeader(await creatorCookieHeader(opts?.creatorResultIds ?? []));
  const page = await MatchPage({ params: Promise.resolve({ locale, id: matchId }) });
  return withI18nProvider(locale, page);
}
