/**
 * 공개 경로 도우미. 구현의 publicPath 를 쓰지 않는 독립 값이다.
 */

import { getGuideArticles } from "../../../../apps/web/server/guides/guide-source";
import type { GuideArticle } from "../../../../apps/web/server/guides/guide-types";

import { COMPARE_SLUGS, LEGAL_PATHS, N_CMP, N_SYS, PROD_ORIGIN, SYSTEM_SLUGS, TYPE_SLUGS } from "./constants";
import { pp } from "./paths";

export { pp };

/** 언어 l 의 공개 페이지 수다. 글 출처의 그 언어 글 수만 구현에서 읽는다. */
export function expectedCount(l: string, articles: readonly GuideArticle[] = getGuideArticles()): number {
  const base = 1 + N_SYS + N_CMP + 32 + (LEGAL_PATHS[l] ?? []).length;
  if (l !== "ko" && l !== "en") return base;
  return base + 1 + articles.filter((a) => a.lang === l).length;
}

/** 글 출처만 구현에서 읽는다. 기대 주소는 여기서 계산한다. */
export function expectedPublicUrls(
  locales: readonly string[] = ["ko", "en"],
  articles: readonly GuideArticle[] = getGuideArticles(),
): string[] {
  const urls: string[] = [];
  for (const l of locales) {
    const paths: string[] = [pp(l, "")];
    for (const slug of SYSTEM_SLUGS) paths.push(pp(l, `/system/${slug}`));
    for (const slug of COMPARE_SLUGS) paths.push(pp(l, `/compare/${slug}`));
    const slugs = l === "ko" || l === "en" ? TYPE_SLUGS[l] : [];
    for (const slug of slugs) paths.push(pp(l, `/type/${slug}`));
    for (const p of LEGAL_PATHS[l] ?? []) paths.push(pp(l, p));
    if (l === "ko" || l === "en") {
      paths.push(pp(l, "/guides"));
      for (const a of articles) if (a.lang === l) paths.push(pp(l, `/guides/${a.slug}`));
    }
    for (const p of paths) urls.push(PROD_ORIGIN + p);
  }
  return urls;
}
