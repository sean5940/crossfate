import { typeNames } from "@crossfate/narrate";

import { OMIKUJI_DRAW_COPY_KO } from "@/components/omikuji/copy";
import { frameCopy } from "@/components/ui/frame-copy";
import { dateToolCopy, type DateToolCopy } from "@/content/date-tools";
import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { isAppLocale, type AppLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { fmt } from "@/i18n/format";
import { findCompare, compareNames } from "@/lib/compareGuide";
import { DATE_TOOL_ENTRIES, type DateTool } from "@/lib/date-tools/entries";
import { sonnalMonthOf } from "@/lib/date-tools/sonnal";
import { findLegal } from "@/lib/legal";
import { findGuide } from "@/lib/systemGuide";
import { sonnalCalendar, sonnalDates, sonnalMonthName } from "@/server/date-tools/sonnal";
import { getGuideArticles } from "@/server/guides/guide-source";
import { isGuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { newyearCopy, newyearFamilyCopy } from "@/components/newyear/newyear-copy";
import { DDI_SLUGS, NEWYEAR_TARGET_YEAR, type DdiSlug } from "@/server/newyear/constants";
import { newyearTexts, type NewyearLocale } from "@/server/newyear/texts";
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

/** 만세력·오늘의 일진·택일의 글이다. h1 은 이름만, 탭 제목은 검색에서 뜻이 통하는 `documentTitle` 에 서비스 이름을 붙인다. */
function dateToolText(page: PublicPage, locale: SiteLocale): DateToolCopy["tools"][DateTool] {
  const found = DATE_TOOL_ENTRIES.find(({ tool }) => page.key === `date_tool:${tool}`);
  if (!isAppLocale(locale) || !found) throw missing(page, locale);
  return dateToolCopy(locale).tools[found.tool];
}

/** 검색 결과에 나가는 설명이다. 화면 h1 아래 부제와는 다른 글이다. */
export function dateToolPageDescription(tool: DateTool, locale: AppLocale): string {
  return dateToolCopy(locale).tools[tool].description;
}

function withBrand(title: string, locale: SiteLocale): string {
  return isAppLocale(locale) ? `${title} · ${frameCopy(locale).brand}` : title;
}

/** 손 없는 날 쪽의 h1 글이다. 달 목록은 등록표 slug 가 비어 있다. */
function sonnalHeading(page: PublicPage, locale: SiteLocale): string {
  if (!isAppLocale(locale)) throw missing(page, locale);
  const copy = dateToolCopy(locale);
  if (page.slug === null) return copy.sonnal.indexTitle;
  const month = sonnalMonthOf(page.slug);
  if (month === null) throw missing(page, locale);
  return fmt(copy.sonnal.monthTitle, { yearMonth: sonnalMonthName(copy, month) });
}

/** 달 쪽의 설명에는 그달의 날짜를 넣어 검색 결과에서 바로 보이게 한다. */
export function sonnalPageDescription(slug: string | null, locale: AppLocale): string {
  const copy = dateToolCopy(locale);
  const month = slug === null ? null : sonnalMonthOf(slug);
  if (month === null) return copy.sonnal.indexDescription;
  return fmt(copy.sonnal.monthDescription, {
    yearMonth: sonnalMonthName(copy, month),
    dates: sonnalDates(copy, sonnalCalendar(month)),
  });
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
    case "date_tool":
      return withBrand(dateToolText(page, locale).documentTitle, locale);
    case "newyear":
      if (locale !== "ko" && locale !== "en") throw missing(page, locale);
      return newyearEntryPageTitle(locale);
    case "newyear_family":
      if (locale !== "ko" && locale !== "en") throw missing(page, locale);
      return newyearFamilyPageTitle(locale);
    case "sonnal":
      return withBrand(sonnalHeading(page, locale), locale);
    case "newyear_ddi":
      if (locale !== "ko" && locale !== "en") throw missing(page, locale);
      return newyearDdiPageTitle(ddiSlugOfPage(page, locale), locale);
    default:
      throw new Error(`${page.kind} 의 제목은 해설 글 문구 파일 몫입니다`);
  }
}

function ddiSlugOfPage(page: PublicPage, locale: SiteLocale): DdiSlug {
  const slug = DDI_SLUGS.find((s) => s === page.slug);
  if (slug === undefined) throw missing(page, locale);
  return slug;
}

/** 한국어는 「쥐띠」, 영어는 「Rat (Jwi)」 꼴이다. */
function ddiLabel(slug: DdiSlug, locale: NewyearLocale): string {
  const name = newyearTexts(locale).ddiName(DDI_SLUGS.indexOf(slug));
  return locale === "ko" ? `${name}띠` : name;
}

/** 신년 운세 입구의 title 이다(ADR-0085). */
export function newyearEntryPageTitle(locale: NewyearLocale): string {
  return locale === "ko"
    ? `${NEWYEAR_TARGET_YEAR} 신년 운세 무료 · 토정비결과 띠별 삼재 · 교차운세`
    : `Free ${NEWYEAR_TARGET_YEAR} Korean New Year Fortune | Crossfate`;
}

export function newyearEntryPageDescription(locale: NewyearLocale): string {
  return locale === "ko"
    ? `생년월일이나 태어난 해만 넣으면 ${NEWYEAR_TARGET_YEAR} 정미년 토정비결 총평과 열두 달 운세, 내 띠와 삼재를 무료로 봐요.`
    : `Enter a birth date or just a birth year for a free ${NEWYEAR_TARGET_YEAR} Korean New Year fortune: the year ahead, all twelve months, your zodiac sign and samjae.`;
}

/** 가족 띠·삼재 화면의 title 이다. */
export function newyearFamilyPageTitle(locale: NewyearLocale): string {
  return locale === "ko"
    ? `${NEWYEAR_TARGET_YEAR} 가족 띠와 삼재 한눈에 보기 · 교차운세`
    : `Family Zodiac Signs and Samjae in ${NEWYEAR_TARGET_YEAR} | Crossfate`;
}

export function newyearFamilyPageDescription(locale: NewyearLocale): string {
  return locale === "ko"
    ? `가족이 태어난 해만 넣으면 사람마다 띠와 ${NEWYEAR_TARGET_YEAR} 삼재 여부, 한 줄 띠 운세를 표 하나로 봐요. 여덟 명까지 무료예요.`
    : `Enter the birth years of two to eight people to see each Korean zodiac sign, whether ${NEWYEAR_TARGET_YEAR} is a samjae year for it, and one line about the year. Free.`;
}

/** 띠 공개 쪽의 title 이다(ADR-0077 6절). */
export function newyearDdiPageTitle(slug: DdiSlug, locale: NewyearLocale): string {
  const label = ddiLabel(slug, locale);
  return locale === "ko"
    ? `${NEWYEAR_TARGET_YEAR} ${label} 운세와 삼재 · 교차운세`
    : `${NEWYEAR_TARGET_YEAR} ${label} New Year Fortune and Samjae | Crossfate`;
}

export function newyearDdiPageDescription(slug: DdiSlug, locale: NewyearLocale): string {
  const label = ddiLabel(slug, locale);
  return locale === "ko"
    ? `${NEWYEAR_TARGET_YEAR} 정미년 ${label}의 한 해 운세와 삼재 여부, ${label}에 드는 해를 무료로 확인하세요.`
    : `Free ${NEWYEAR_TARGET_YEAR} Korean New Year fortune for the ${label}: the year ahead, whether it is a samjae year, and the birth years of this sign.`;
}

export function newyearDdiPageHeading(slug: DdiSlug, locale: NewyearLocale): string {
  const label = ddiLabel(slug, locale);
  return locale === "ko" ? `${NEWYEAR_TARGET_YEAR} ${label} 운세` : `${NEWYEAR_TARGET_YEAR} ${label} Fortune`;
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
    case "date_tool":
      return dateToolText(page, locale).name;
    case "newyear":
      if (locale !== "ko" && locale !== "en") throw missing(page, locale);
      return newyearCopy(locale).title;
    case "newyear_family":
      if (locale !== "ko" && locale !== "en") throw missing(page, locale);
      return newyearFamilyCopy(locale).title;
    case "sonnal":
      return sonnalHeading(page, locale);
    case "newyear_ddi":
      if (locale !== "ko" && locale !== "en") throw missing(page, locale);
      return newyearDdiPageHeading(ddiSlugOfPage(page, locale), locale);
    default:
      throw new Error(`${page.kind} 의 제목은 해설 글 문구 파일 몫입니다`);
  }
}
