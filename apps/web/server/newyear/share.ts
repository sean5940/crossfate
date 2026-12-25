/** 공유 토큰과 공유 주소다(ADR-0077 6절). 토큰에는 괘 키와 띠만 담고 생년월일을 담지 않는다. */
import { ALL_GUA_KEYS } from "@crossfate/engines";

import { fillCopy, newyearCopy } from "@/components/newyear/newyear-copy";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { getSiteOrigin } from "@/server/seo/site-origin";

import { DDI_SLUGS, ddiSlugOf, NEWYEAR_TARGET_YEAR, type DdiSlug } from "./constants";

export type ShareToken = { guaKey: string | null; slug: DdiSlug };

/** `811-goat` 꼴이다. 괘가 없으면 `goat` 만 낸다. */
export function shareTokenOf(guaKey: string | null, branch: number): string {
  const slug = ddiSlugOf(branch);
  return guaKey === null ? slug : `${guaKey}-${slug}`;
}

/** 괘 키나 slug 를 모르면 null 이다. */
export function parseShareToken(token: string): ShareToken | null {
  const dash = token.indexOf("-");
  const guaKey = dash === -1 ? null : token.slice(0, dash);
  const slug = DDI_SLUGS.find((known) => known === token.slice(dash + 1));
  if (slug === undefined || (guaKey !== null && !ALL_GUA_KEYS.includes(guaKey))) return null;
  return { guaKey, slug };
}

export function newyearSharePath(locale: NewyearLocale, token: string): string {
  return publicPath(locale, `/newyear/r/${token}`);
}

/** 쿼리 없는 전체 주소다. */
export function newyearShareUrl(locale: NewyearLocale, token: string): string {
  return `${getSiteOrigin()}${newyearSharePath(locale, token)}`;
}

export function newyearOgImageUrl(locale: NewyearLocale, token: string): string {
  return `${newyearShareUrl(locale, token)}/opengraph-image`;
}

export function newyearShareTitle(locale: NewyearLocale, ddiName: string): string {
  return fillCopy(newyearCopy(locale).share.resultTitle, { year: String(NEWYEAR_TARGET_YEAR), name: ddiName });
}
