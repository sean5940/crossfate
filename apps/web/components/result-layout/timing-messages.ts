/**
 * 시기 블록 아래 luck-deep 진입 문구(ADR-0027 6절).
 *
 * 문구는 `i18n/result-timing.json` 에서 읽는다. `ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 로캘 파일 9개를 함께 고쳐야 해서
 * `result-layout.json` 처럼 따로 뒀다. 사전에 없는 로캘은 한국어 문구로 돌린다.
 */
import type { Locale as AppLocale } from "@crossfate/narrate";

import type { AppLocale as SaleLocale } from "@/i18n/config";
import resultTimingDictionary from "@/i18n/result-timing.json";
import { formatOfferAmount, type SaleOffer } from "@/server/global-launch/sale-offer";

export interface TimingMessages {
  entryLabel: string;
}

export const TIMING_MESSAGES_KO: TimingMessages = resultTimingDictionary.ko;
export const TIMING_MESSAGES_EN: TimingMessages = resultTimingDictionary.en;

const DICTIONARY: Readonly<Record<string, TimingMessages>> = resultTimingDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getTimingMessages(locale: AppLocale): TimingMessages {
  const messages = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return messages ?? TIMING_MESSAGES_KO;
}

/**
 * 틀의 `{price}` 를 기존 가격 표기로 채운다. 틀에 `{price}` 가 없으면 그대로 낸다.
 * 금액 글이 null 이면 빈 괄호가 남지 않도록 괄호째 뺀다.
 */
export function luckDeepEntryLabel(locale: AppLocale, priceLabel: string | null): string {
  const template = getTimingMessages(locale).entryLabel;
  if (!template.includes("{price}")) return template;
  if (priceLabel === null) return template.replace(/\s*\(\{price\}\)/, "");
  return template.replace("{price}", () => priceLabel);
}

/**
 * 진입 글의 `{price}` 자리에 넣을 금액 글. 같은 요청의 판매 제안 통화·금액을
 * 결제 화면 가격 칸과 같은 가격 표기로 낸다(괄호·가격 줄 꼬리 없음, ADR-0027 2.4).
 */
export function luckDeepEntryPriceLabel(offer: Extract<SaleOffer, { kind: "sell" }>, locale: SaleLocale): string {
  return formatOfferAmount(offer, locale);
}
