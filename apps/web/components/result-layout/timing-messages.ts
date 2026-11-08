/**
 * 시기 블록 아래 luck-deep 진입 문구(ADR-0027 2.4, UX-e2-e3-54-23-01 3절).
 *
 * 문구는 `i18n/result-timing.json` 에서 읽는다. `result-layout.json` 과 같은 까닭으로 `ui.json` 밖에 둔다.
 * 사전에 없는 로캘은 한국어 문구로 돌린다. 그 로캘은 판매가 닫혀 진입이 그려지지 않는다.
 */
import type { Locale as AppLocale } from "@crossfate/narrate";

import timingDictionary from "@/i18n/result-timing.json";

export interface TimingMessages {
  /** `{price}` 자리에 결제 화면과 같은 가격 표기가 들어간다. 영어 문구에는 그 자리가 없다. */
  entryLabel: string;
}

export const TIMING_MESSAGES_KO: TimingMessages = timingDictionary.ko;
export const TIMING_MESSAGES_EN: TimingMessages = timingDictionary.en;

const DICTIONARY: Readonly<Record<string, TimingMessages>> = timingDictionary;

export function getTimingMessages(locale: AppLocale): TimingMessages {
  const messages = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return messages ?? TIMING_MESSAGES_KO;
}

/**
 * 틀의 `{price}` 를 기존 가격 표기로 채운다. 틀에 `{price}` 가 없으면 그대로 낸다.
 * 상품표 가격 표기 끝의 괄호 덧말(`1,000원 (부가세 포함)` 의 `(부가세 포함)`)은 진입 문구가 이미 괄호 안이라 떼고 금액만 넣는다.
 * 가격 표기가 없으면 빈 괄호를 남기지 않도록 그 자리를 감싼 괄호째 뺀다.
 */
export function luckDeepEntryLabel(locale: AppLocale, priceLabel: string | null): string {
  const template = getTimingMessages(locale).entryLabel;
  if (!template.includes("{price}")) return template;
  const price = priceLabel?.replace(/\s*\([^()]*\)\s*$/, "").trim() ?? "";
  if (price === "") return template.replace(/\s*\(\{price\}\)/, "").replace("{price}", "").trim();
  return template.replace("{price}", price);
}
