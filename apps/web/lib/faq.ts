/**
 * 랜딩에 싣는 자주 묻는 질문.
 *
 * 화면에 보여주는 것과 검색엔진에 주는 구조화 데이터가 같은 출처에서
 * 나와야 한다. 둘을 따로 관리하면 한쪽만 고치는 일이 생긴다.
 * 문답은 언어별 i18n/<언어>/faq.json 에 있다.
 */

import type { Locale } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";

export interface FaqItem {
  q: string;
  a: string;
}

export function getFaq(locale: Locale): FaqItem[] {
  return getMessages(locale).faq;
}

/** 검색엔진에 주는 구조화 데이터. */
export function faqJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: getFaq(locale).map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
