/**
 * 시기 블록 아래 luck-deep 진입 문구. 구현 전 스텁이라 문구가 비어 있다(ADR-0027 6절).
 * 문구 사전은 `i18n/result-layout.json` 같은 로캘 키 JSON 모양으로 구현 task 가 둔다.
 */
import type { Locale as AppLocale } from "@crossfate/narrate";

import type { SaleOffer } from "@/server/global-launch/sale-offer";

export interface TimingMessages {
  entryLabel: string;
}

export const TIMING_MESSAGES_KO: TimingMessages = { entryLabel: "" };
export const TIMING_MESSAGES_EN: TimingMessages = { entryLabel: "" };

export function getTimingMessages(locale: AppLocale): TimingMessages {
  void locale;
  return { entryLabel: "" };
}

/** 틀의 `{price}` 를 기존 가격 표기로 채운다. 틀에 `{price}` 가 없으면 그대로 낸다. */
export function luckDeepEntryLabel(locale: AppLocale, priceLabel: string | null): string {
  void locale;
  void priceLabel;
  return "";
}

/**
 * 진입 글의 `{price}` 자리에 넣을 금액 글. 같은 요청의 판매 제안 통화·금액을
 * 결제 화면 가격 칸과 같은 가격 표기로 낸다(괄호·가격 줄 꼬리 없음, ADR-0027 2.4).
 * 구현 전 스텁이라 빈 글을 낸다.
 */
export function luckDeepEntryPriceLabel(offer: Extract<SaleOffer, { kind: "sell" }>, locale: AppLocale): string {
  void offer;
  void locale;
  return "";
}
