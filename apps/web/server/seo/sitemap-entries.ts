import type { MetadataRoute } from "next";

import { enabledLocales } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { getGuideArticles } from "@/server/guides/guide-source";

import { pageAlternates } from "./alternates";
import { SITE_LOCALES } from "./locales";
import { listPublicPages } from "./public-pages";
import { absoluteUrl } from "./site-origin";

/**
 * 공개 페이지 등록표의 켜진 언어판 주소를 운영 주소로 낸다. 해설 글만 수정일을 단다.
 * 항목마다 그 페이지 head 와 같은 언어별 대체 주소를 단다. head 에 대체 주소가 없는 페이지는 주소만 낸다.
 * 등록표는 한국어·영어만 다루므로 그 밖에 켜진 언어(일본어 등)는 홈 주소만 따로 더한다.
 */
export function buildSitemap(): MetadataRoute.Sitemap {
  const articles = getGuideArticles();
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
      const article = page.kind === "guide" ? articles.find((a) => a.slug === page.slug && a.lang === lang) : undefined;
      entries.push(article === undefined ? { url, alternates } : { url, lastModified: article.dateModified, alternates });
    }
  }
  for (const locale of enabledLocales()) {
    if (!(SITE_LOCALES as readonly string[]).includes(locale)) entries.push({ url: absoluteUrl(publicPath(locale, "")) });
  }
  return entries;
}
