// 해설 글 주소와 언어판 이동 판정. next.config 가 읽는 모듈이라 상대 import 만 쓴다.
import type { SupportedLocale } from "../../i18n/config";
import { publicPath } from "../../i18n/public-path";
import { isGuideLang, type GuideArticle, type GuideLang } from "./guide-types";

export function guidePath(lang: GuideLang, slug: string): string {
  return publicPath(lang, `/guides/${slug}`);
}

export function guideIndexPath(lang: GuideLang): string {
  return publicPath(lang, "/guides");
}

export function birthInputPath(lang: SupportedLocale): string {
  return publicPath(lang, "/birth");
}

/** slug 마다 글이 있는 언어 집합이다. */
export type GuideAvailability = ReadonlyMap<string, ReadonlySet<GuideLang>>;

export function guideAvailability(articles: readonly GuideArticle[]): GuideAvailability {
  const map = new Map<string, Set<GuideLang>>();
  for (const a of articles) {
    const langs = map.get(a.slug) ?? new Set<GuideLang>();
    langs.add(a.lang);
    map.set(a.slug, langs);
  }
  return map;
}

export function findGuide(articles: readonly GuideArticle[], lang: GuideLang, slug: string): GuideArticle | null {
  return articles.find((a) => a.lang === lang && a.slug === slug) ?? null;
}

export function guidesOf(articles: readonly GuideArticle[], lang: GuideLang): readonly GuideArticle[] {
  return articles.filter((a) => a.lang === lang);
}

/** 홈에 목록 링크를 낼 언어다. 한국어·영어 중 그 언어 글이 한 편 이상일 때만 그 언어를 돌려준다. */
export function guideIndexLinkLang(locale: string, articles: readonly GuideArticle[]): GuideLang | null {
  if (!isGuideLang(locale)) return null;
  return guidesOf(articles, locale).length > 0 ? locale : null;
}

export type GuideLocation = { kind: "render" } | { kind: "redirect"; to: string } | { kind: "not_found" };

function hasList(availability: GuideAvailability, lang: GuideLang): boolean {
  for (const langs of availability.values()) if (langs.has(lang)) return true;
  return false;
}

function redirectTo(to: string | null): GuideLocation {
  return to === null ? { kind: "not_found" } : { kind: "redirect", to };
}

export function resolveGuideLocation(
  locale: string,
  slug: string | null,
  availability: GuideAvailability,
  enabled: readonly SupportedLocale[],
): GuideLocation {
  if (!(enabled as readonly string[]).includes(locale)) return { kind: "not_found" };
  const guideLangs = (["ko", "en"] as const).filter((l) => enabled.includes(l));
  const has = (lang: GuideLang) => (slug === null ? hasList(availability, lang) : (availability.get(slug)?.has(lang) ?? false));
  const target = (lang: GuideLang) => (slug === null ? guideIndexPath(lang) : guidePath(lang, slug));

  if (isGuideLang(locale)) {
    if (has(locale)) return { kind: "render" };
    const other = guideLangs.find((l) => l !== locale && has(l));
    return redirectTo(other === undefined ? null : target(other));
  }
  // 켜진 그 밖의 언어는 영어판을 먼저 보고 없으면 한국어판으로 보낸다.
  const found = (["en", "ko"] as const).find((l) => guideLangs.includes(l) && has(l));
  return redirectTo(found === undefined ? null : target(found));
}
