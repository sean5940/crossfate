import { typeNames } from "@crossfate/narrate";

import { omikujiCopy } from "@/components/omikuji/copy-by-locale";
import { frameCopy } from "@/components/ui/frame-copy";
import { bellCopy } from "@/content/bell";
import { calendarCopy } from "@/content/calendar";
import { dateToolCopy, type DateToolCopy } from "@/content/date-tools";
import { SINSAL_INDEX } from "@/content/sinsal/index-page";
import { SINSAL_PAGES } from "@/content/sinsal/pages";
import { tojeongCopy } from "@/content/tojeong";
import { DAEBOREUM_COPY } from "@/content/daeboreum";
import { SEOLLAL_COPY } from "@/content/seollal";
import { YUT_COPY } from "@/content/yut";
import { DAEBOREUM_ENTRY } from "@/content/daeboreum/entry";
import { ganjiTexts } from "@/content/ganji/seo";
import { SEOLLAL_ENTRY } from "@/content/seollal/entry";
import { YUT_ENTRY } from "@/content/yut/entry";
import { HWANGAP_COPY } from "@/content/hwangap";
import { IPCHUN_TEXTS } from "@/content/ipchun/seo";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import { jesaPageTexts } from "@/content/jesa/page-texts";
import type { JesaPageKind, JesaTexts } from "@/content/jesa/seo";
import { koreanNameCopy, koreanNameHowCopy } from "@/content/korean-name";
import { greetingsCopy } from "@/content/newyear-greetings";
import { methodCopy } from "@/content/method";
import { lunarCopy } from "@/content/lunar";
import { pairCopy } from "@/content/pair-match";
import { nameMatchCopy } from "@/content/name-match";
import { isTypePageLocale } from "@/content/type-pages/locales";
import { whatToCallCopy } from "@/content/what-to-call";
import { carefulYearCopy } from "@/content/careful-year";
import { zodiacMatchUi } from "@/content/zodiac-match";
import { zodiacCopy } from "@/content/zodiac";
import { isBellLocale } from "@/i18n/bell-locales";
import { isAbroadYearLocale, isBirthYearLocale } from "@/i18n/birth-year-locales";
import { isAppLocale, type AppLocale } from "@/i18n/config";
import { isDaeboreumLocale } from "@/i18n/daeboreum-locales";
import { isGanjiLocale } from "@/i18n/ganji-locales";
import { isSeollalLocale } from "@/i18n/seollal-locales";
import { isYutLocale } from "@/i18n/yut-locales";
import { isHwangapLocale } from "@/i18n/hwangap-locales";
import { isJeolgiLocale } from "@/i18n/jeolgi-locales";
import { isKoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { isWhatToCallLocale } from "@/i18n/what-to-call-locales";
import { isLunarLocale } from "@/i18n/lunar-locales";
import { isMatchPageLocale } from "@/i18n/match-page-locales";
import { getMessages } from "@/i18n/messages";
import { isMethodLocale } from "@/i18n/method-locales";
import { isNameMatchLocale } from "@/i18n/name-match-locales";
import { fmt } from "@/i18n/format";
import { isSinsalLocale } from "@/i18n/sinsal-locales";
import { isCarefulYearLocale } from "@/i18n/careful-year-locales";
import { isZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { isZodiacLocale } from "@/i18n/zodiac-locales";
import { isTojeongLocale } from "@/i18n/tojeong-locales";
import { compareHeading, compareMetaTitle, findCompare } from "@/lib/compareGuide";
import { DATE_TOOL_ENTRIES, type DateTool } from "@/lib/date-tools/entries";
import { sonnalMonthOf } from "@/lib/date-tools/sonnal";
import { findLegal } from "@/lib/legal";
import { isCardSlug } from "@/lib/sinsal/cards";
import { findGuide, systemHeading, systemMetaTitle } from "@/lib/systemGuide";
import { sonnalCalendar, sonnalDates, sonnalMonthName } from "@/server/date-tools/sonnal";
import { sonnalCalendars, sonnalYearCounts } from "@/server/date-tools/sonnal-year";
import { abroadYearSeo } from "@/server/birth-year/abroad-view";
import { birthYearPack } from "@/server/birth-year/packs";
import { birthYearSeo } from "@/server/birth-year/view";
import { getGuideArticles } from "@/server/guides/guide-source";
import { isGuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { fillCopy, newyearCopy, newyearFamilyCopy } from "@/components/newyear/newyear-copy";
import cardCopy from "@/i18n/newyear-card.json";
import { isNewyearCardLocale } from "@/i18n/newyear-card-locales";
import { isNewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import { isNewyearLocale, type NewyearLocale } from "@/i18n/newyear-locales";
import { DDI_SLUGS, ddiBirthYears, NEWYEAR_TARGET_YEAR, type DdiSlug } from "@/server/newyear/constants";
import { ipchunSeo } from "@/server/ipchun/seo";
import { jeolgiSeo } from "@/server/jeolgi/seo";
import { newyearDdiName } from "@/server/newyear/ddi-names";
import { ddiStoryCopy } from "@/server/newyear/ddi-story";
import { greetingTime } from "@/server/newyear/greeting-season";
import { clashOf, localClash } from "@/server/newyear/local-clash";
import { newyearSeoCopy, type NewyearSeoCopy } from "@/server/newyear/seo-copy";
import { shownYear } from "@/server/newyear/shown-year";
import { isOmikujiLocale } from "@/server/omikuji/paths";
import { typePageTitle } from "@/server/type-pages/type-page-content";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";
import { hwangapClock } from "@/server/hwangap/view";
import { carefulYearSeo } from "@/server/careful-year/view";
import { signHeadText } from "@/server/zodiac-match/names";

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

function jesaTextsOf(kind: JesaPageKind, page: PublicPage, locale: SiteLocale): JesaTexts {
  const texts = jesaPageTexts(kind, locale);
  if (!texts) throw missing(page, locale);
  return texts;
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
  if (month === null) return fmt(copy.sonnal.indexDescription, sonnalYearCounts(sonnalCalendars()));
  return fmt(copy.sonnal.monthDescription, {
    yearMonth: sonnalMonthName(copy, month),
    dates: sonnalDates(copy, sonnalCalendar(month)),
  });
}

/** 나이표·해 소개·삼재·해별 나이 쪽의 글이다. 제목의 해가 지금 때를 따라간다. */
function birthYearSeoOf(page: PublicPage, locale: SiteLocale, now: Date): ReturnType<typeof birthYearSeo> {
  if (page.kind === "year_info" && isAbroadYearLocale(locale) && page.paths.has(locale)) return abroadYearSeo(locale);
  if (!isBirthYearLocale(locale)) throw missing(page, locale);
  if (page.kind === "year_info") return birthYearSeo(locale, { kind: "year", year: Number(page.slug) }, now);
  if (page.kind === "age_year") return birthYearSeo(locale, { kind: "age_year", year: Number(page.slug) }, now);
  return birthYearSeo(locale, { kind: page.kind === "age" ? "age" : "samjae" }, now);
}

/** 신살 찾기와 뜻 쪽의 글이다. */
function sinsalText(page: PublicPage, locale: SiteLocale): { name: string; title: string } {
  const slug = page.slug ?? "";
  if (!isSinsalLocale(locale)) throw missing(page, locale);
  return isCardSlug(slug) ? SINSAL_PAGES[slug] : SINSAL_INDEX;
}

/** 띠 궁합 허브와 띠마다의 쪽 글이다. */
function zodiacMatchText(page: PublicPage, locale: SiteLocale): { title: string; heading: string } {
  if (!isZodiacMatchLocale(locale)) throw missing(page, locale);
  if (page.slug !== null) return signHeadText(locale, ddiSlugOfPage(page, locale));
  const { seo, title } = zodiacMatchUi(locale);
  return { title: seo.hubTitle, heading: title };
}

/** 빌드 때 한 번 만드는 목록(llms.txt)에 쓰는 이름이다. 새해가 되면 틀리는 해를 넣지 않는다. */
export function publicPageListName(page: PublicPage, locale: SiteLocale): string {
  if (page.kind === "newyear_greetings" || page.kind === "hwangap" || page.kind === "daeboreum" || page.kind === "seollal" || page.kind === "yut") return publicPageHeading(page, locale);
  if (page.kind === "jeolgi" && isJeolgiLocale(locale)) return jeolgiTexts(locale).listName;
  if (page.kind === "ipchun") return IPCHUN_TEXTS.listName;
  if (page.kind === "careful_year" && isCarefulYearLocale(locale)) return carefulYearCopy(locale).name;
  if (isBirthYearLocale(locale)) {
    const { age, samjae } = birthYearPack(locale).copy;
    if (page.kind === "age") return age.title;
    if (page.kind === "samjae") return samjae.name;
    if (page.kind === "age_year") return publicPageHeading(page, locale);
  }
  return publicPageTitle(page, locale);
}

/** 각 페이지의 generateMetadata 가 내는 title 과 같은 값. */
export function publicPageTitle(page: PublicPage, locale: SiteLocale, now: Date = new Date()): string {
  const { ui } = getMessages(locale);
  switch (page.kind) {
    case "home":
      return ui.home.metaTitle;
    case "system": {
      const guide = findGuide(locale, page.slug ?? "");
      if (!guide) throw missing(page, locale);
      return systemMetaTitle(locale, guide);
    }
    case "compare": {
      const guide = findCompare(locale, page.slug ?? "");
      if (!guide) throw missing(page, locale);
      return compareMetaTitle(locale, guide);
    }
    case "type": {
      const type = typeNames(locale)[typeKeyOf(page)];
      if (!type) throw missing(page, locale);
      // 유형 페이지의 generateMetadata 와 같은 식이다(impl TASK-1 D2).
      if (isTypePageLocale(locale)) return `${typePageTitle(typeKeyOf(page), locale)}${ui.meta.titleSuffix}`;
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
      if (!isTypePageLocale(locale)) throw missing(page, locale);
      return TYPE_PAGE_PACKS[locale].ui.hubTitle;
    case "omikuji":
      if (!isOmikujiLocale(locale)) throw missing(page, locale);
      return omikujiCopy(locale).draw.documentTitle;
    case "date_tool":
      return withBrand(dateToolText(page, locale).documentTitle, locale);
    case "newyear":
      if (!isNewyearLocale(locale)) throw missing(page, locale);
      return newyearEntryPageTitle(locale);
    case "newyear_tojeong":
      if (!isTojeongLocale(locale)) throw missing(page, locale);
      return withBrand(tojeongCopy(locale).seo.title, locale);
    case "newyear_family":
      if (!isNewyearLocale(locale)) throw missing(page, locale);
      return newyearFamilyPageTitle(locale);
    case "sonnal":
      return withBrand(sonnalHeading(page, locale), locale);
    case "bell":
      if (!isBellLocale(locale)) throw missing(page, locale);
      return withBrand(bellCopy(locale).seo.title, locale);
    case "calendar":
      if (!isAppLocale(locale)) throw missing(page, locale);
      return withBrand(calendarCopy(locale).seo.title, locale);
    case "age":
    case "year_info":
    case "samjae":
    case "age_year":
      return birthYearSeoOf(page, locale, now).title;
    case "newyear_card":
      if (!isNewyearCardLocale(locale)) throw missing(page, locale);
      return withBrand(cardCopy[locale].seoTitle, locale);
    case "newyear_greetings": {
      if (!isNewyearGreetingsLocale(locale)) throw missing(page, locale);
      const { seo } = greetingsCopy(locale);
      const { season, year } = greetingTime(now);
      return withBrand(season === "off" && "offTitle" in seo ? seo.offTitle : fillCopy(seo.title, { year: String(year) }), locale);
    }
    case "newyear_ddi_index":
      if (!isNewyearLocale(locale)) throw missing(page, locale);
      return newyearDdiHubPageTitle(locale);
    case "zodiac":
      if (!isZodiacLocale(locale)) throw missing(page, locale);
      return withBrand(zodiacCopy(locale).seo.title, locale);
    case "careful_year":
      if (!isCarefulYearLocale(locale)) throw missing(page, locale);
      return withBrand(carefulYearSeo(locale, now).title, locale);
    case "korean_name":
      if (!isKoreanNameIndexedLocale(locale)) throw missing(page, locale);
      return withBrand(koreanNameCopy(locale).seo.title, locale);
    case "korean_name_how":
      if (!isKoreanNameIndexedLocale(locale)) throw missing(page, locale);
      return withBrand(koreanNameHowCopy(locale).seo.title, locale);
    case "what_to_call":
      if (!isWhatToCallLocale(locale)) throw missing(page, locale);
      return withBrand(whatToCallCopy(locale).seo.title, locale);
    case "method":
      if (!isMethodLocale(locale)) throw missing(page, locale);
      return withBrand(methodCopy(locale).seo.title, locale);
    case "lunar":
      if (!isLunarLocale(locale)) throw missing(page, locale);
      return withBrand(lunarCopy(locale).seo.title, locale);
    case "pair_match":
      if (!isMatchPageLocale(locale)) throw missing(page, locale);
      return withBrand(pairCopy(locale).seo.title, locale);
    case "sinsal_index":
    case "sinsal":
      return withBrand(sinsalText(page, locale).title, locale);
    case "zodiac_match_index":
    case "zodiac_match":
      return withBrand(zodiacMatchText(page, locale).title, locale);
    case "name_match":
      if (!isNameMatchLocale(locale)) throw missing(page, locale);
      return withBrand(nameMatchCopy(locale).seo.title, locale);
    case "hwangap":
      if (!isHwangapLocale(locale)) throw missing(page, locale);
      return withBrand(fmt(HWANGAP_COPY.seo.title, { year: hwangapClock(now).titleYear }), locale);
    case "daeboreum":
      if (!isDaeboreumLocale(locale)) throw missing(page, locale);
      return withBrand(DAEBOREUM_COPY.seo.title, locale);
    case "seollal":
      if (!isSeollalLocale(locale)) throw missing(page, locale);
      return withBrand(SEOLLAL_COPY.seo.title, locale);
    case "yut":
      if (!isYutLocale(locale)) throw missing(page, locale);
      return withBrand(YUT_COPY.seo.title, locale);
    case "jesa_sang":
    case "jesa_jibang":
    case "jesa":
    case "jesa_49jae":
      return withBrand(jesaTextsOf(page.kind, page, locale).title, locale);
    case "jeolgi":
      if (!isJeolgiLocale(locale)) throw missing(page, locale);
      return withBrand(jeolgiSeo(locale, now).title, locale);
    case "ipchun":
      if (!isJeolgiLocale(locale)) throw missing(page, locale);
      return withBrand(ipchunSeo(now).title, locale);
    case "ganji":
      if (!isGanjiLocale(locale)) throw missing(page, locale);
      return withBrand(ganjiTexts(locale).title, locale);
    case "newyear_ddi":
      if (!isNewyearLocale(locale)) throw missing(page, locale);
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

/** 태어난 해들을 잇는 글자다. 적지 않은 언어는 가운뎃점이다. */
const YEAR_JOINERS: Readonly<Partial<Record<NewyearLocale, string>>> = { th: ", ", "zh-hant": "\u3001" };

/** 신년 화면 검색 글의 틀을 채운다. 띠 이름은 한국어 「쥐띠」, 영어 「Rat (Jwi)」 처럼 화면과 같은 꼴이다. */
function newyearSeo(key: Exclude<keyof NewyearSeoCopy, "ddiClear">, locale: NewyearLocale, slug?: DdiSlug): string {
  const seo = newyearSeoCopy(locale);
  const values: Record<string, string> = { year: String(shownYear(locale, NEWYEAR_TARGET_YEAR)), ce: String(NEWYEAR_TARGET_YEAR) };
  if (slug !== undefined) {
    const branch = DDI_SLUGS.indexOf(slug);
    values.name = fillCopy(newyearCopy(locale).result.ddiName, { name: newyearDdiName(locale, branch) });
    const years = ddiBirthYears(branch).map((year) => shownYear(locale, year));
    values.years = years.join(YEAR_JOINERS[locale] ?? "·");
    values.from = String(years[0]);
    values.to = String(years.at(-1));
    const clash = localClash(locale);
    values.clash = (clash === null ? null : clashOf(clash, slug)?.name) ?? seo.ddiClear ?? "";
  }
  return fillCopy(seo[key], values);
}

/** 신년 운세 입구의 title 이다(ADR-0085). */
export function newyearEntryPageTitle(locale: NewyearLocale): string {
  return newyearSeo("entryTitle", locale);
}

export function newyearEntryPageDescription(locale: NewyearLocale): string {
  return newyearSeo("entryDescription", locale);
}

/** 가족 띠·삼재 화면의 title 이다. */
export function newyearFamilyPageTitle(locale: NewyearLocale): string {
  return newyearSeo("familyTitle", locale);
}

export function newyearFamilyPageDescription(locale: NewyearLocale): string {
  return newyearSeo("familyDescription", locale);
}

/** 띠별 운세 모음의 title 이다. */
export function newyearDdiHubPageTitle(locale: NewyearLocale): string {
  return ddiStoryCopy(locale).hub.seoTitle;
}

export function newyearDdiHubPageDescription(locale: NewyearLocale): string {
  return ddiStoryCopy(locale).hub.seoDescription;
}

/** 띠 공개 쪽의 title 이다(ADR-0077 6절). */
export function newyearDdiPageTitle(slug: DdiSlug, locale: NewyearLocale): string {
  return newyearSeo("ddiTitle", locale, slug);
}

export function newyearDdiPageDescription(slug: DdiSlug, locale: NewyearLocale): string {
  return newyearSeo("ddiDescription", locale, slug);
}

export function newyearDdiPageHeading(slug: DdiSlug, locale: NewyearLocale): string {
  return newyearSeo("ddiHeading", locale, slug);
}

/** 각 페이지 h1 의 글. */
export function publicPageHeading(page: PublicPage, locale: SiteLocale, now: Date = new Date()): string {
  const { ui } = getMessages(locale);
  switch (page.kind) {
    case "home":
      return ui.home.title;
    case "system": {
      const guide = findGuide(locale, page.slug ?? "");
      if (!guide) throw missing(page, locale);
      return systemHeading(locale, guide);
    }
    case "compare": {
      const guide = findCompare(locale, page.slug ?? "");
      if (!guide) throw missing(page, locale);
      return Object.values(compareHeading(locale, guide)).join("");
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
      if (!isTypePageLocale(locale)) throw missing(page, locale);
      return TYPE_PAGE_PACKS[locale].ui.hubTitle;
    case "omikuji":
      if (!isOmikujiLocale(locale)) throw missing(page, locale);
      return omikujiCopy(locale).draw.title;
    case "date_tool":
      return dateToolText(page, locale).name;
    case "newyear":
      if (!isNewyearLocale(locale)) throw missing(page, locale);
      return newyearCopy(locale).title;
    case "newyear_tojeong":
      if (!isTojeongLocale(locale)) throw missing(page, locale);
      return tojeongCopy(locale).heading;
    case "newyear_family":
      if (!isNewyearLocale(locale)) throw missing(page, locale);
      return newyearFamilyCopy(locale).title;
    case "sonnal":
      return sonnalHeading(page, locale);
    case "bell":
      if (!isBellLocale(locale)) throw missing(page, locale);
      return bellCopy(locale).play.heading;
    case "calendar":
      if (!isAppLocale(locale)) throw missing(page, locale);
      return calendarCopy(locale).heading;
    case "age":
    case "year_info":
    case "samjae":
    case "age_year":
      return birthYearSeoOf(page, locale, now).heading;
    case "newyear_card":
      if (!isNewyearCardLocale(locale)) throw missing(page, locale);
      return cardCopy[locale].title;
    case "newyear_greetings":
      if (!isNewyearGreetingsLocale(locale)) throw missing(page, locale);
      return greetingsCopy(locale).heading;
    case "newyear_ddi_index":
      if (!isNewyearLocale(locale)) throw missing(page, locale);
      return ddiStoryCopy(locale).hub.title;
    case "zodiac":
      if (!isZodiacLocale(locale)) throw missing(page, locale);
      return zodiacCopy(locale).order.title;
    case "careful_year":
      if (!isCarefulYearLocale(locale)) throw missing(page, locale);
      return carefulYearSeo(locale, now).heading;
    case "korean_name":
      if (!isKoreanNameIndexedLocale(locale)) throw missing(page, locale);
      return koreanNameCopy(locale).page.title;
    case "korean_name_how":
      if (!isKoreanNameIndexedLocale(locale)) throw missing(page, locale);
      return koreanNameHowCopy(locale).title;
    case "what_to_call":
      if (!isWhatToCallLocale(locale)) throw missing(page, locale);
      return whatToCallCopy(locale).heading;
    case "method":
      if (!isMethodLocale(locale)) throw missing(page, locale);
      return methodCopy(locale).heading;
    case "lunar":
      if (!isLunarLocale(locale)) throw missing(page, locale);
      return lunarCopy(locale).heading;
    case "pair_match":
      if (!isMatchPageLocale(locale)) throw missing(page, locale);
      return pairCopy(locale).heading;
    case "sinsal_index":
    case "sinsal":
      return sinsalText(page, locale).name;
    case "zodiac_match_index":
    case "zodiac_match":
      return zodiacMatchText(page, locale).heading;
    case "name_match":
      if (!isNameMatchLocale(locale)) throw missing(page, locale);
      return nameMatchCopy(locale).title;
    case "hwangap":
      if (!isHwangapLocale(locale)) throw missing(page, locale);
      return HWANGAP_COPY.heading;
    case "daeboreum":
      if (!isDaeboreumLocale(locale)) throw missing(page, locale);
      return DAEBOREUM_ENTRY.name;
    case "seollal":
      if (!isSeollalLocale(locale)) throw missing(page, locale);
      return SEOLLAL_ENTRY.name;
    case "yut":
      if (!isYutLocale(locale)) throw missing(page, locale);
      return YUT_ENTRY.name;
    case "jesa_sang":
    case "jesa_jibang":
    case "jesa":
    case "jesa_49jae":
      return jesaTextsOf(page.kind, page, locale).heading;
    case "jeolgi":
      if (!isJeolgiLocale(locale)) throw missing(page, locale);
      return jeolgiTexts(locale).name;
    case "ipchun":
      if (!isJeolgiLocale(locale)) throw missing(page, locale);
      return IPCHUN_TEXTS.name;
    case "ganji":
      if (!isGanjiLocale(locale)) throw missing(page, locale);
      return ganjiTexts(locale).heading;
    case "newyear_ddi":
      if (!isNewyearLocale(locale)) throw missing(page, locale);
      return newyearDdiPageHeading(ddiSlugOfPage(page, locale), locale);
    default:
      throw new Error(`${page.kind} 의 제목은 해설 글 문구 파일 몫입니다`);
  }
}
