import { compareDescription, findCompare } from "@/lib/compareGuide";
import { findGuide, systemDescription } from "@/lib/systemGuide";
import { getMessages } from "@/i18n/messages";
import { getGuideArticles } from "@/server/guides/guide-source";
import { DDI_SLUGS, type DdiSlug } from "@/server/newyear/constants";

import { RSS_PATH } from "./alternates";
import { homeDescription, newyearDdiHubPageDescription, newyearDdiPageDescription, publicPageListName } from "./page-seo";
import { listPublicPages, type PublicPage } from "./public-pages";
import { absoluteUrl } from "./site-origin";
import { lastModifiedOf } from "./sitemap-entries";

export const RSS_CONTENT_TYPE = "application/rss+xml; charset=utf-8";

/** 네이버 서치어드바이저에 내는 파일이라 한국어판만 싣는다. */
const LANG = "ko";

const ENTITIES: Readonly<Record<string, string>> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };
const xml = (text: string): string => text.replace(/[&<>"']/g, (char) => ENTITIES[char] ?? char);

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** `2026-12-25` 를 그날 한국 0시로 적는다. RSS 2.0 은 RFC 822 꼴의 날짜를 쓴다. */
export function rssDate(day: string): string {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  const weekday = DAYS[new Date(Date.UTC(year, month - 1, date)).getUTCDay()];
  return `${weekday}, ${String(date).padStart(2, "0")} ${MONTHS[month - 1]} ${year} 00:00:00 +0900`;
}

/** 그 쪽의 `<meta name="description">` 과 같은 글이다. 고친 날이 있는 종류만 온다. */
function summaryOf(page: PublicPage): string {
  const slug = page.slug ?? "";
  switch (page.kind) {
    case "guide": {
      const article = getGuideArticles().find((a) => a.slug === slug && a.lang === LANG);
      if (article !== undefined) return article.summary;
      break;
    }
    case "system": {
      const guide = findGuide(LANG, slug);
      if (guide) return systemDescription(LANG, guide);
      break;
    }
    case "compare": {
      const guide = findCompare(LANG, slug);
      if (guide) return compareDescription(LANG, guide);
      break;
    }
    case "newyear_ddi_index":
      return newyearDdiHubPageDescription(LANG);
    case "newyear_ddi":
      if ((DDI_SLUGS as readonly string[]).includes(slug)) return newyearDdiPageDescription(slug as DdiSlug, LANG);
      break;
  }
  throw new Error(`${page.key} 의 RSS 설명을 찾을 수 없습니다`);
}

/**
 * 고친 날을 아는 한국어 쪽을 새로 고친 차례로 낸다. 등록표에서만 만들고 날짜는 사이트맵과 같다(ADR-0009).
 * 고친 날이 없는 쪽을 싣지 않는 까닭은 바뀌지 않은 쪽을 새 글로 알리지 않으려는 것이다.
 */
export function buildRss(): string {
  const items = listPublicPages()
    .flatMap((page) => {
      const path = page.paths.get(LANG);
      const updated = lastModifiedOf(page, LANG);
      return path === undefined || updated === undefined ? [] : [{ url: absoluteUrl(path), updated, title: publicPageListName(page, LANG), summary: summaryOf(page) }];
    })
    .sort((a, b) => b.updated.localeCompare(a.updated));
  const newest = items[0]?.updated;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${xml(getMessages(LANG).ui.home.metaTitle)}</title>`,
    `<link>${xml(absoluteUrl("/"))}</link>`,
    `<atom:link href="${xml(absoluteUrl(RSS_PATH))}" rel="self" type="application/rss+xml"/>`,
    `<description>${xml(homeDescription(LANG))}</description>`,
    `<language>${LANG}</language>`,
    ...(newest === undefined ? [] : [`<lastBuildDate>${rssDate(newest)}</lastBuildDate>`]),
    ...items.map(
      ({ url, updated, title, summary }) =>
        `<item><title>${xml(title)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><pubDate>${rssDate(updated)}</pubDate><description>${xml(summary)}</description></item>`,
    ),
    "</channel>",
    "</rss>",
    "",
  ].join("\n");
}
