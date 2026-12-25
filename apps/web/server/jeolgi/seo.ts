/** 24절기 쪽의 제목과 설명이다. 해와 날짜가 지금 때를 따라간다. 남은 날수처럼 하루 만에 틀리는 말은 넣지 않는다. */
import type { TermKey } from "@/content/calendar";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import { fmt } from "@/i18n/format";
import type { JeolgiLocale } from "@/i18n/jeolgi-locales";
import { dateText } from "@/lib/birth-year/text";

import { tableYear } from "./terms";

export function jeolgiSeo(locale: JeolgiLocale, now: Date): { title: string; heading: string; description: string } {
  const { year, terms } = tableYear(now.getTime());
  const { title, heading, description } = jeolgiTexts(locale);
  const dayOf = (key: TermKey): string => {
    const date = terms.find((term) => term.key === key)?.date ?? "";
    return dateText(locale, { month: Number(date.slice(5, 7)), day: Number(date.slice(8)) });
  };
  const vars = { year, sohan: dayOf("sohan"), daehan: dayOf("daehan"), ipchun: dayOf("ipchun") };
  return { title: fmt(title, vars), heading: fmt(heading, vars), description: fmt(description, vars) };
}
