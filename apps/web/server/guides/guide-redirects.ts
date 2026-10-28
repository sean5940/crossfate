/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-4 가 채운다. next.config 가 읽는 모듈이라 상대 import 만 쓴다.
import type { SupportedLocale } from "../../i18n/config";
import type { GuideArticle } from "./guide-types";

export interface GuideRedirectRule {
  source: string;
  destination: string;
  permanent: true;
}

export function buildGuideRedirects(input: {
  articles: readonly GuideArticle[];
  enabled: readonly SupportedLocale[];
}): readonly GuideRedirectRule[] {
  return [];
}

export function guideRedirectsForConfig(env?: Readonly<Record<string, string | undefined>>): readonly GuideRedirectRule[] {
  return [];
}

export function guideRedirectFor(
  publicPathname: string,
  env?: Readonly<Record<string, string | undefined>>,
): { status: 308; location: string } | null {
  return null;
}
