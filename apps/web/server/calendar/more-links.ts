/** 달력 쪽에서 이어지는 길이다. 그 언어에 쪽이 있는지는 공개 페이지 등록표로 본다. */
import { calendarCopy } from "@/content/calendar";
import { JESA_ENTRY } from "@/content/jesa/entry";
import { lunarCopy } from "@/content/lunar";
import { tojeongCopy } from "@/content/tojeong";
import type { AppLocale } from "@/i18n/config";
import { isJesaLocale } from "@/i18n/jesa-locales";
import { isLunarLocale } from "@/i18n/lunar-locales";
import { isTojeongLocale } from "@/i18n/tojeong-locales";
import { findPublicPage } from "@/server/seo/public-pages";

import { CALENDAR_YEAR } from "./year-calendar";

export function calendarMoreLinks(locale: AppLocale): { key: string; href: string; label: string }[] {
  const { more } = calendarCopy(locale);
  return [
    ...(isLunarLocale(locale) ? [{ key: "lunar", page: "lunar", label: lunarCopy(locale).entry.title }] : []),
    ...(isJesaLocale(locale) ? [{ key: "jesa_sang", page: "jesa_sang", label: JESA_ENTRY[locale].seeCharye }] : []),
    { key: "newyear", page: "newyear", label: more.newyear },
    ...(isTojeongLocale(locale) ? [{ key: "tojeong", page: "newyear_tojeong", label: tojeongCopy(locale).entry }] : []),
    { key: "year", page: `year_info:${CALENDAR_YEAR}`, label: more.year },
  ].flatMap(({ key, page, label }) => {
    const href = findPublicPage(page)?.paths.get(locale);
    return href === undefined ? [] : [{ key, href, label }];
  });
}
