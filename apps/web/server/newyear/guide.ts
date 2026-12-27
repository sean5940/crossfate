/** 신년 첫 쪽의 예시 결과와 「무엇을 보고 셈하나요」·「자주 묻는 것」 이다. 서버에서만 부른다. */
import { samjaeSignsIn, yearTurn } from "@crossfate/engines/birth-year";

import { fillCopy } from "@/components/newyear/newyear-copy";
import { isBirthYearLocale } from "@/i18n/birth-year-locales";
import guideByLocale from "@/i18n/newyear-guide.json";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { isTojeongLocale } from "@/i18n/tojeong-locales";
import { SAMJAE_PATH } from "@/lib/birth-year/years";
import { hreflangOf } from "@/server/seo/locales";

import { NEWYEAR_INPUT_YEAR_RANGE, NEWYEAR_TARGET_YEAR } from "./constants";
import { newyearDdiName } from "./ddi-names";
import { dateFormat } from "./ddi-story";
import { newyearDdiHubPath, newyearFamilyPath, tojeongPath } from "./paths";
import { shownYear } from "./shown-year";
import { loadNewyearReadings } from "./texts";
import { buildNewyearView, type NewyearView } from "./view";

export interface Faq {
  q: string;
  a: string;
}

interface BasisCopy {
  name: string;
  text: string;
  link?: string;
}

interface GuideCopy {
  sample: { title: string; note: string };
  basis: { title: string; tojeong: BasisCopy; ddi: BasisCopy; samjae: BasisCopy & { sign: string } };
  faq: { title: string; items: readonly Faq[] };
}

const COPY: Readonly<Record<NewyearLocale, GuideCopy>> = guideByLocale;

/** 예시로 셈하는 지어낸 생일이다(양력). */
export const SAMPLE_BIRTH = { year: 1992, month: 10, day: 5 } as const;

/** 예시에 싣는 달 수다. */
const SAMPLE_MONTHS = 2;

function dateText(locale: NewyearLocale, { year, month, day }: { year: number; month: number; day: number }, withYear: boolean): string {
  return dateFormat(locale, {
    ...(withYear ? { year: "numeric" } : {}),
    month: "long",
    day: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** 앞의 문장 `count` 개다. 태국어는 문장 끝 부호가 없어 자르지 않는다. */
export function firstSentences(text: string, count: number): string {
  const sentences = text.match(/[^.?!\u3002\uff1f\uff01]+[.?!\u3002\uff1f\uff01]+/g);
  return sentences === null ? text : sentences.slice(0, count).join("").trim();
}

export interface NewyearSample {
  title: string;
  note: string;
  overview: string;
  months: readonly string[];
  view: NewyearView;
}

/** 결과 화면과 같은 길로 셈한 예시다. 글을 따로 적어 두지 않는다. */
export async function newyearSample(locale: NewyearLocale): Promise<NewyearSample> {
  await loadNewyearReadings(locale);
  const { year, month, day } = SAMPLE_BIRTH;
  const result = buildNewyearView(locale, {
    mode: "date",
    calendar: "solar",
    year: String(year),
    month: String(month),
    day: String(day),
    leap: false,
  });
  if (!result.ok || result.view.tojeong === null) throw new Error("신년 예시 결과를 만들지 못했다");
  const { overview, months } = result.view.tojeong;
  const { title, note } = COPY[locale].sample;
  return {
    title,
    note: fillCopy(note, { date: dateText(locale, SAMPLE_BIRTH, true), target: String(shownYear(locale, NEWYEAR_TARGET_YEAR)) }),
    overview: firstSentences(overview, 2),
    months: months.slice(0, SAMPLE_MONTHS),
    view: result.view,
  };
}

export interface NewyearGuide {
  basis: {
    title: string;
    items: readonly { key: "tojeong" | "ddi" | "samjae"; name: string; text: string; link: { href: string; label: string } | null }[];
  };
  faq: { title: string; items: readonly Faq[] };
}

function signList(locale: NewyearLocale, template: string): string {
  const names = samjaeSignsIn(NEWYEAR_TARGET_YEAR).branches.map((branch) => fillCopy(template, { name: newyearDdiName(locale, branch) }));
  // 한국어 목록은 「및」 을 넣지 않고 쉼표로만 잇는다.
  return locale === "ko" ? names.join(", ") : new Intl.ListFormat(hreflangOf(locale), { type: "conjunction" }).format(names);
}

export function newyearGuide(locale: NewyearLocale): NewyearGuide {
  const { basis, faq } = COPY[locale];
  const { newYear, ipchun } = yearTurn(NEWYEAR_TARGET_YEAR);
  const values = {
    signs: signList(locale, basis.samjae.sign),
    ipchun: dateText(locale, ipchun.date, false),
    seol: dateText(locale, newYear, false),
    target: String(shownYear(locale, NEWYEAR_TARGET_YEAR)),
    from: String(shownYear(locale, NEWYEAR_INPUT_YEAR_RANGE.min)),
    to: String(shownYear(locale, NEWYEAR_INPUT_YEAR_RANGE.max)),
  };
  const hrefs = {
    tojeong: isTojeongLocale(locale) ? tojeongPath(locale) : null,
    ddi: newyearDdiHubPath(locale),
    // 삼재 쪽이 없는 언어는 가족 띠·삼재 화면으로 보낸다.
    samjae: isBirthYearLocale(locale) ? publicPath(locale, SAMJAE_PATH) : newyearFamilyPath(locale),
  };
  return {
    basis: {
      title: basis.title,
      items: (["tojeong", "ddi", "samjae"] as const).map((key) => {
        const { name, text, link } = basis[key];
        const href = hrefs[key];
        return { key, name, text: fillCopy(text, values), link: href === null || link === undefined ? null : { href, label: link } };
      }),
    },
    faq: { title: faq.title, items: faq.items.map(({ q, a }) => ({ q: fillCopy(q, values), a: fillCopy(a, values) })) },
  };
}
