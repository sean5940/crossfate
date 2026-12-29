import type { MetadataRoute } from "next";

import { enabledLocales } from "@/i18n/config";
import { isNewyearCardLocale } from "@/i18n/newyear-card-locales";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { shelfPicture } from "@/lib/newyear/card-shelf";
import { getGuideArticles } from "@/server/guides/guide-source";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { ddiHubUpdated, DDI_STORY_UPDATED } from "@/server/newyear/ddi-story";
import { compareDepth } from "@/server/systems/compare-depth";
import { systemDepth } from "@/server/systems/system-depth";

import { pageAlternates } from "./alternates";
import { SITE_LOCALES, type SiteLocale } from "./locales";
import { listPublicPages, type PublicPage } from "./public-pages";
import { absoluteUrl } from "./site-origin";

/** 화면에 고친 날을 적는 쪽(해설 글, 체계 해설, 비교, 띠별 운세)만 수정일이 있다. */
export function lastModifiedOf(page: PublicPage, lang: SiteLocale): string | undefined {
  switch (page.kind) {
    case "guide":
      return getGuideArticles().find((a) => a.slug === page.slug && a.lang === lang)?.dateModified;
    case "system":
      return systemDepth(lang, page.slug ?? "")?.dateModified;
    case "compare":
      return compareDepth(lang, page.slug ?? "")?.dateModified;
    case "newyear_ddi_index":
      return isNewyearLocale(lang) ? ddiHubUpdated(lang) : undefined;
    case "newyear_ddi":
      return isNewyearLocale(lang) ? DDI_STORY_UPDATED[lang] : undefined;
    default:
      return undefined;
  }
}

/** 저장해서 보내는 연하장 그림이 있는 쪽이다. 카드는 그림으로 찾는 사람이 많아 이미지 검색에도 알린다. */
function imagesOf(page: PublicPage, lang: SiteLocale): string[] | undefined {
  return page.kind === "newyear_card" && isNewyearCardLocale(lang) ? DDI_SLUGS.map((slug) => absoluteUrl(shelfPicture(lang, slug))) : undefined;
}

/**
 * 공개 페이지 등록표의 켜진 언어판 주소를 운영 주소로 낸다.
 * 항목마다 그 페이지 head 와 같은 언어별 대체 주소를 단다. head 에 대체 주소가 없는 페이지는 주소만 낸다.
 * 등록표는 한국어·영어만 다루므로 그 밖에 켜진 언어(일본어 등)는 홈 주소만 따로 더한다.
 */
export function buildSitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const page of listPublicPages()) {
    for (const [lang, path] of page.paths) {
      const url = absoluteUrl(path);
      const languages = { ...pageAlternates(page, lang).languages };
      if (Object.keys(languages).length === 0) {
        entries.push({ url });
        continue;
      }
      const alternates = { languages };
      const lastModified = lastModifiedOf(page, lang);
      const images = imagesOf(page, lang);
      entries.push({ url, ...(lastModified === undefined ? {} : { lastModified }), alternates, ...(images === undefined ? {} : { images }) });
    }
  }
  for (const locale of enabledLocales()) {
    if (!(SITE_LOCALES as readonly string[]).includes(locale)) entries.push({ url: absoluteUrl(publicPath(locale, "")) });
  }
  return entries;
}
