// 페이지가 부르는 JSON-LD 블록 함수. 표지와 등록표를 먼저 따지고, 켜졌을 때만 빌더(운영 주소)를 부른다.
import { pageAlternates } from "./alternates";
import {
  breadcrumbJsonLd,
  faqPageJsonLd,
  organizationJsonLd,
  websiteJsonLd,
  webPageJsonLd,
  type FaqItem,
} from "./json-ld";
import type { SiteLocale } from "./locales";
import { homeDescription, publicPageHeading } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { isIndexingReleased } from "./release";
import { absoluteUrl } from "./site-origin";

/** 홈에 다는 블록. 표지가 꺼졌거나 홈에 그 언어 경로가 없으면 하나도 내지 않는다. */
export function homeJsonLdBlocks(locale: SiteLocale, faqItems: readonly FaqItem[]): readonly string[] {
  if (!isIndexingReleased()) return [];
  if (findPublicPage("home")?.paths.get(locale) === undefined) return [];
  const faq = faqPageJsonLd({ locale, items: faqItems });
  return [
    websiteJsonLd({ locale, description: homeDescription(locale) }),
    organizationJsonLd(),
    ...(faq === null ? [] : [faq]),
  ];
}

/** 홈 밖 페이지의 FAQPage 블록. 홈과 같은 가드를 따른다. 달 수 없거나 질문이 없으면 null 이다. */
export function faqJsonLdBlock(page: PublicPage | null, locale: SiteLocale, items: readonly FaqItem[]): string | null {
  if (!isIndexingReleased()) return null;
  if (page === null || page.paths.get(locale) === undefined) return null;
  return faqPageJsonLd({ locale, items });
}

/** 유형·체계 해설·비교 페이지의 WebPage 블록. 달 수 없는 경우는 null 이다. */
export function webPageJsonLdBlock(
  page: PublicPage | null,
  locale: SiteLocale,
  description: string,
  /** 제목이 지금 때를 따라가는 쪽은 자기 제목을 준다. */
  name?: string,
  /** 화면에 적은 고친 날(`YYYY-MM-DD`)이다. */
  dateModified?: string,
): string | null {
  if (!isIndexingReleased()) return null;
  if (page === null || page.paths.get(locale) === undefined) return null;
  return webPageJsonLd({
    locale,
    name: name ?? publicPageHeading(page, locale),
    canonical: pageAlternates(page, locale).canonical,
    description,
    dateModified,
  });
}

/** 첫 화면에서 그 쪽으로 오는 길이다. `via` 는 사이에 거치는 목록 쪽이다. 가드는 다른 블록과 같다. */
export function breadcrumbJsonLdBlock(
  page: PublicPage,
  locale: SiteLocale,
  homeName: string,
  name: string,
  via?: { page: PublicPage | null; name: string },
): string | null {
  const home = findPublicPage("home")?.paths.get(locale);
  if (!isIndexingReleased() || home === undefined || page.paths.get(locale) === undefined) return null;
  const viaPath = via?.page?.paths.get(locale);
  return breadcrumbJsonLd([
    { name: homeName, url: absoluteUrl(home) },
    ...(viaPath === undefined ? [] : [{ name: via?.name ?? "", url: absoluteUrl(viaPath) }]),
    { name, url: pageAlternates(page, locale).canonical },
  ]);
}
