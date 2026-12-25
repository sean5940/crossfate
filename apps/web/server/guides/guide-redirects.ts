// 해설 글 언어판 영구 이동 규칙. next.config 가 읽는 모듈이라 상대 import 만 쓴다(`@/` 별칭·워크스페이스 값·server-only 금지).
import { enabledLocales, type SupportedLocale } from "../../i18n/config";
import { publicPath } from "../../i18n/public-path";
import { isIndexingReleased } from "../seo/release";
import { guideAvailability, resolveGuideLocation } from "./guide-routing";
import { getGuideArticles } from "./guide-source";
import type { GuideArticle } from "./guide-types";
import { mergedGuideRedirects } from "./merged-guides";

export interface GuideRedirectRule {
  source: string;
  destination: string;
  permanent: true;
}

/**
 * 켜진 언어마다 글 경로와 목록 경로를 판정해 이동이 필요한 것만 규칙으로 만든다.
 * source 는 공개 경로라 한국어는 접두어가 없다.
 */
export function buildGuideRedirects(input: {
  articles: readonly GuideArticle[];
  enabled: readonly SupportedLocale[];
}): readonly GuideRedirectRule[] {
  const availability = guideAvailability(input.articles);
  const slugs: (string | null)[] = [...availability.keys(), null];
  const rules: GuideRedirectRule[] = [];
  for (const locale of input.enabled) {
    for (const slug of slugs) {
      const result = resolveGuideLocation(locale, slug, availability, input.enabled);
      if (result.kind !== "redirect") continue;
      const source = publicPath(locale, slug === null ? "/guides" : `/guides/${slug}`);
      rules.push({ source, destination: result.to, permanent: true });
    }
  }
  return rules;
}

export function guideRedirectsForConfig(env?: Readonly<Record<string, string | undefined>>): readonly GuideRedirectRule[] {
  if (!isIndexingReleased()) return [];
  const enabled = enabledLocales(env);
  return [...mergedGuideRedirects(enabled), ...buildGuideRedirects({ articles: getGuideArticles(), enabled })];
}

/** 요청 경로(공개 경로, 쿼리 없음)에 걸리는 이동이 있으면 돌려준다. 끝 빗금은 한 번 떼고 찾는다. */
export function guideRedirectFor(
  publicPathname: string,
  env?: Readonly<Record<string, string | undefined>>,
): { status: 308; location: string } | null {
  const path = publicPathname.length > 1 && publicPathname.endsWith("/") ? publicPathname.slice(0, -1) : publicPathname;
  const rule = guideRedirectsForConfig(env).find((r) => r.source === path);
  return rule ? { status: 308, location: rule.destination } : null;
}
