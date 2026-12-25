/**
 * 이번 주·올해·그룹 풀이의 한국어 밖 문장이다. 한국어 문장은 `weekly-dictionary.ts`·`year-dictionary.ts`·`group-deep-content.ts` 상수가 정본이다.
 * 어느 문장을 고를지는 한국어와 같은 번호 계산을 쓴다. 그래서 같은 사람은 어느 언어로 보아도 같은 뜻의 문장을 받는다.
 */
import { isFortuneCalendarLocale, type FortuneCalendarForeignLocale } from "@/i18n/fortune-calendar-locales";
import en from "@/i18n/en/fortune-calendar-lines.json";
import ja from "@/i18n/ja/fortune-calendar-lines.json";
import th from "@/i18n/th/fortune-calendar-lines.json";
import vi from "@/i18n/vi/fortune-calendar-lines.json";
import zhHant from "@/i18n/zh-hant/fortune-calendar-lines.json";

/** `join` 은 문장과 문장 사이에 넣는 글자다. 일본어와 번체처럼 띄어 쓰지 않는 글은 붙여 쓴다. 태국어는 문장 사이를 띄운다. */
export type FortuneLines = typeof en & { join: "" | " " };

const LINES: Readonly<Record<FortuneCalendarForeignLocale, FortuneLines>> = {
  en: { ...en, join: " " },
  ja: { ...ja, join: "" },
  "zh-hant": { ...zhHant, join: "" },
  th: { ...th, join: " " },
  vi: { ...vi, join: " " },
};

/** 한국어면 null 이고 부르는 쪽이 한국어 사전을 쓴다. 문장이 없는 언어면 던진다. 한국어 글이 다른 언어 화면에 새지 않게 한다. */
export function fortuneLines(locale: string): FortuneLines | null {
  if (!isFortuneCalendarLocale(locale)) throw new Error(`운세 문장이 없는 언어다: ${locale}`);
  return locale === "ko" ? null : LINES[locale];
}
