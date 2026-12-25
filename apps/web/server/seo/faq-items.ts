import { isTypePageLocale } from "@/content/type-pages/locales";
import { getFaq } from "@/lib/faq";
import { typeFaqItems, typeKeyForSlug } from "@/server/type-pages/type-page-content";

import type { FaqItem } from "./json-ld";
import type { SiteLocale } from "./locales";
import { listPublicPages, type PublicPage } from "./public-pages";

type Env = Readonly<Record<string, string | undefined>>;

function stripMarkup(text: string): string {
  return text.replace(/<[^>]*>/g, "");
}

/** 유형 페이지의 FAQ. 문답이 없는 언어이거나 유형을 못 찾거나 문답이 없으면 null 이다. */
function typeFaqItemsFor(page: PublicPage, locale: SiteLocale): readonly FaqItem[] | null {
  if (!isTypePageLocale(locale) || page.paths.get(locale) === undefined || page.slug === null) return null;
  const typeKey = typeKeyForSlug(page.slug);
  if (typeKey === null) return null;
  const items = typeFaqItems(typeKey, locale);
  return items.length === 0 ? null : items;
}

/** FAQ 를 보이는 페이지(홈과 유형 페이지)의 목록. 그 밖의 페이지와 그 언어판이 없는 홈은 null 이다. */
export function faqItemsFor(page: PublicPage, locale: SiteLocale): readonly FaqItem[] | null {
  if (page.kind === "type") return typeFaqItemsFor(page, locale);
  if (page.kind !== "home") return null;
  if (page.paths.get(locale) === undefined) return null;
  const faq = getFaq(locale);
  if (faq.length === 0) return null;
  return faq.map(({ q, a }) => ({ question: q, answer: stripMarkup(a) }));
}

export function listFaqPages(locale: SiteLocale, env?: Env): readonly PublicPage[] {
  return listPublicPages(env).filter((p) => p.paths.has(locale) && faqItemsFor(p, locale) !== null);
}

/** 기존 FAQ 컴포넌트가 다는 표지. 값은 빈 문자열이 아니라 속성 이름이다. */
export const FAQ_DOM_ATTRS: {
  readonly list: "data-faq-list";
  readonly item: "data-faq-item";
  readonly question: "data-faq-question";
  readonly answer: "data-faq-answer";
} = {
  list: "data-faq-list",
  item: "data-faq-item",
  question: "data-faq-question",
  answer: "data-faq-answer",
};

export function normalizeFaqText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
