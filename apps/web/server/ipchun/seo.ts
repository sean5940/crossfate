/** 입춘 쪽의 제목과 설명이다. 남은 날수처럼 하루 만에 틀리는 말은 넣지 않는다. */
import { IPCHUN_TEXTS } from "@/content/ipchun/seo";
import { fmt } from "@/i18n/format";

import { clockOfTerm, dayText, ipchunTerm, weekdayText } from "./view";

export function ipchunSeo(now: Date): { title: string; heading: string; description: string; sentTitle: string } {
  const { year, term } = ipchunTerm(now.getTime());
  const vars = { year, date: dayText(term.date), weekday: weekdayText(term.date), clock: clockOfTerm(term) };
  const { title, heading, description, sentTitle } = IPCHUN_TEXTS;
  return { title: fmt(title, vars), heading: fmt(heading, vars), description: fmt(description, vars), sentTitle: fmt(sentTitle, vars) };
}
