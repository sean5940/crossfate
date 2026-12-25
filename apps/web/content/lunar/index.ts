/** `/lunar` 의 언어별 글이다. 언어를 다 싣고 있으므로 서버에서만 부르고 브라우저에는 한 언어의 `tool` 만 넘긴다. */
import type { LunarLocale } from "@/i18n/lunar-locales";
import { screenMessages } from "@/lib/i18n/stretch";

import en from "./copy/en.json";
import ja from "./copy/ja.json";
import ko from "./copy/ko.json";

export type LunarCopy = typeof ko;
export type LunarToolCopy = LunarCopy["tool"];

export interface LunarFaqItem {
  q: string;
  a: string;
  source?: { title: string; url: string };
}

const COPY: Readonly<Record<LunarLocale, LunarCopy>> = screenMessages({ ko, en, ja });

export function lunarCopy(locale: LunarLocale): LunarCopy {
  return COPY[locale];
}

export function lunarFaq(locale: LunarLocale): readonly LunarFaqItem[] {
  return COPY[locale].faq.items;
}
