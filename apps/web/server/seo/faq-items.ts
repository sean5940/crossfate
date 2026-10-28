/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-9 가 채운다.
import type { FaqItem } from "./json-ld";
import type { SiteLocale } from "./locales";
import type { PublicPage } from "./public-pages";

type Env = Readonly<Record<string, string | undefined>>;

export function faqItemsFor(page: PublicPage, locale: SiteLocale): readonly FaqItem[] | null {
  return null;
}

export function listFaqPages(locale: SiteLocale, env?: Env): readonly PublicPage[] {
  return [];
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
  return "";
}
