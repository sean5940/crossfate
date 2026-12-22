import { typeNames } from "@crossfate/narrate";

import { OMIKUJI_DRAW_COPY_KO } from "@/components/omikuji/copy";
import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { getMessages } from "@/i18n/messages";
import { fmt } from "@/i18n/format";
import { findCompare, compareNames } from "@/lib/compareGuide";
import { findLegal } from "@/lib/legal";
import { findGuide } from "@/lib/systemGuide";
import { getGuideArticles } from "@/server/guides/guide-source";
import { isGuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { typePageTitle } from "@/server/type-pages/type-page-content";

import type { SiteLocale } from "./locales";
import type { PublicPage } from "./public-pages";

export function homeDescription(locale: SiteLocale): string {
  return getMessages(locale).ui.home.metaDescription;
}

function typeKeyOf(page: PublicPage): string {
  return page.key.slice("type:".length);
}

function missing(page: PublicPage, locale: SiteLocale): Error {
  return new Error(`${page.key} 의 ${locale} 판을 찾지 못했습니다`);
}

/** 각 페이지의 generateMetadata 가 내는 title 과 같은 값. */
export function publicPageTitle(page: PublicPage, locale: SiteLocale): string {
  const { ui } = getMessages(locale);
  switch (page.kind) {
    case "home":
      return ui.home.metaTitle;
    case "system": {
      const guide = findGuide(locale, page.slug ?? "");
      if (!guide) throw missing(page, locale);
      return fmt(ui.systemPage.metaTitle, { name: guide.name });
    }
    case "compare": {
      const guide = findCompare(locale, page.slug ?? "");
      if (!guide) throw missing(page, locale);
      return fmt(ui.comparePage.metaTitle, compareNames(locale, guide));
    }
    case "type": {
      const type = typeNames(locale)[typeKeyOf(page)];
      if (!type) throw missing(page, locale);
      // 한국어 유형 페이지의 generateMetadata 와 같은 식이다(impl TASK-1 D2).
      if (locale === "ko") return `${typePageTitle(typeKeyOf(page))}${ui.meta.titleSuffix}`;
      return fmt(ui.typePage.metaTitle, { name: type.name });
    }
    case "legal": {
      const doc = findLegal(locale, page.slug ?? "");
      if (!doc) throw missing(page, locale);
      return `${doc.title}${ui.meta.titleSuffix}`;
    }
    case "guide_index":
      if (!isGuideLang(locale)) throw missing(page, locale);
      return GUIDE_UI_COPY[locale].indexTitle;
    case "guide": {
      const article = getGuideArticles().find((a) => a.lang === locale && a.slug === page.slug);
      if (!article) throw missing(page, locale);
      return article.title;
    }
    case "type_index":
      if (locale !== "ko") throw missing(page, locale);
      return TYPE_PAGE_UI_COPY_KO.hubTitle;
    case "omikuji":
      if (locale !== "ko") throw missing(page, locale);
      return OMIKUJI_DRAW_COPY_KO.documentTitle;
    default:
      throw new Error(`${page.kind} 의 제목은 해설 글 문구 파일 몫입니다`);
  }
}

/** 각 페이지 h1 의 글. */
export function publicPageHeading(page: PublicPage, locale: SiteLocale): string {
  const { ui } = getMessages(locale);
  switch (page.kind) {
    case "home":
      return ui.home.title;
    case "system": {
      const guide = findGuide(locale, page.slug ?? "");
      if (!guide) throw missing(page, locale);
      return fmt(ui.systemPage.title, { name: guide.name });
    }
    case "compare": {
      const guide = findCompare(locale, page.slug ?? "");
      if (!guide) throw missing(page, locale);
      return `${fmt(ui.comparePage.titlePair, compareNames(locale, guide))}${ui.comparePage.titleQuestion}`;
    }
    case "type": {
      const type = typeNames(locale)[typeKeyOf(page)];
      if (!type) throw missing(page, locale);
      return type.name;
    }
    case "legal": {
      const doc = findLegal(locale, page.slug ?? "");
      if (!doc) throw missing(page, locale);
      return doc.title;
    }
    case "type_index":
      if (locale !== "ko") throw missing(page, locale);
      return TYPE_PAGE_UI_COPY_KO.hubTitle;
    case "omikuji":
      if (locale !== "ko") throw missing(page, locale);
      return OMIKUJI_DRAW_COPY_KO.title;
    default:
      throw new Error(`${page.kind} 의 제목은 해설 글 문구 파일 몫입니다`);
  }
}
