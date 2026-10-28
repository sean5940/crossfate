import type { MetadataRoute } from "next";

import { getGuideArticles } from "@/server/guides/guide-source";

import { listPublicPages } from "./public-pages";
import { absoluteUrl } from "./site-origin";

/** 공개 페이지 등록표의 켜진 언어판 주소를 운영 주소로 낸다. 해설 글만 수정일을 단다. */
export function buildSitemap(): MetadataRoute.Sitemap {
  const articles = getGuideArticles();
  const entries: MetadataRoute.Sitemap = [];
  for (const page of listPublicPages()) {
    for (const [lang, path] of page.paths) {
      const url = absoluteUrl(path);
      const article = page.kind === "guide" ? articles.find((a) => a.slug === page.slug && a.lang === lang) : undefined;
      entries.push(article === undefined ? { url } : { url, lastModified: article.dateModified });
    }
  }
  return entries;
}
