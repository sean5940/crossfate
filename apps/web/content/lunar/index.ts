/** `/lunar` 의 언어별 글이다. 언어를 다 싣고 있으므로 서버에서만 부르고 브라우저에는 한 언어의 `tool` 만 넘긴다. */
import type { LunarLocale } from "@/i18n/lunar-locales";
import { screenMessages } from "@/lib/i18n/stretch";

import en from "./copy/en.json";
import ja from "./copy/ja.json";
import ko from "./copy/ko.json";
import th from "./copy/th.json";
import zhHant from "./copy/zh-hant.json";

type KoTool = (typeof ko)["tool"];

type KoConvert = KoTool["convert"];

/**
 * 몇 언어에만 있는 칸이다.
 * `taiwan` 은 번체에 있다. 대만 달력의 답이 한국과 다를 때 변환 답 아래에 적는다.
 * `shortYear` 는 다른 햇수도 쓰는 번체와 태국어에 있다. 해를 덜 넣고 칸을 벗어났을 때 적는다.
 * `single` 은 번체에 있다. 전화 달력에서 대만의 음력으로 읽히지 않게 하루짜리 일정의 제목에 한국이라고 적는다.
 */
export type LunarToolCopy = Omit<KoTool, "convert" | "event"> & {
  convert: Omit<KoConvert, "errors"> & { errors: KoConvert["errors"] & { shortYear?: string }; taiwan?: string };
  event: KoTool["event"] & { single?: string };
};
export type LunarCopy = Omit<typeof ko, "tool"> & { tool: LunarToolCopy };

export interface LunarFaqItem {
  q: string;
  a: string;
  source?: { title: string; url: string };
}

const COPY: Readonly<Record<LunarLocale, LunarCopy>> = screenMessages({ ko, en, ja, "zh-hant": zhHant, th });

export function lunarCopy(locale: LunarLocale): LunarCopy {
  return COPY[locale];
}

export function lunarFaq(locale: LunarLocale): readonly LunarFaqItem[] {
  return COPY[locale].faq.items;
}
