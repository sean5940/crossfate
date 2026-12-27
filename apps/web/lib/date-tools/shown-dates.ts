/**
 * 해를 넣고 해를 적는 화면(음력 변환, 사주 계산 방법)의 날짜 글이다.
 * 다른 날짜 화면과 함께 쓰는 태국어 날짜 틀은 서기(ค.ศ.)라 여기서만 불기(พ.ศ.)로 바꿔 적는다.
 */
import { dateWords, type DateWords } from "@/components/date-tools/messages";
import type { DateCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { shownYear } from "@/server/newyear/shown-year";

export const shownEra = (locale: AppLocale, text: string): string =>
  locale === "th" ? text.replace(/ค\.ศ\. (\d{4})/g, (_, year: string) => `พ.ศ. ${shownYear(locale, Number(year))}`) : text;

/** `dateWords` 와 같고 해가 든 글만 그 언어가 세는 해로 적는다. */
export function shownDateWords(locale: AppLocale, date: DateCopy, key: string): DateWords {
  const words = dateWords(date, key);
  return { ...words, yearMonth: shownEra(locale, words.yearMonth), fullWeekday: shownEra(locale, words.fullWeekday) };
}
