/**
 * 공개 경로 도우미. 구현의 publicPath 를 쓰지 않는 독립 값이다.
 */

import { getGuideArticles } from "../../../../apps/web/server/guides/guide-source";
import type { GuideArticle } from "../../../../apps/web/server/guides/guide-types";

import { COMPARE_PATHS, LEGAL_PATHS, PROD_ORIGIN, SYSTEM_PATHS, TYPE_SLUGS } from "./constants";

export function pp(l: string, rest: string): string {
  if (l === "ko") return rest === "" ? "/" : rest;
  return `/${l}${rest}`;
}

/** 글 출처만 구현에서 읽는다. 기대 주소는 여기서 계산한다. */
export function expectedPublicUrls(
  locales: readonly string[] = ["ko", "en"],
  articles: readonly GuideArticle[] = getGuideArticles(),
): string[] {
  const urls: string[] = [];
  for (const l of locales) {
    const paths: string[] = [pp(l, "")];
    for (const p of SYSTEM_PATHS) paths.push(pp(l, p));
    for (const p of COMPARE_PATHS) paths.push(pp(l, p));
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
