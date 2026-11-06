/**
 * 결과 화면 새 문구 모음이다 (ADR-0016 6절 `ResultLayoutMessages`·`RESULT_LAYOUT_MESSAGES_*`·`getResultLayoutMessages`).
 *
 * 문구는 `i18n/result-layout.json` 에서 읽는다. `ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 로캘 파일 9개를 함께 고쳐야 해서 따로 뒀다.
 * 불러오는 중 표시가 클라이언트 컴포넌트라 `i18n/messages` 는 import 하지 않는다. 전 로캘 사전이 브라우저 번들로 가기 때문이다.
 * 사전에 없는 로캘은 한국어 문구로 돌린다.
 */
import type { Locale as AppLocale } from "@crossfate/narrate";

import resultLayoutDictionary from "@/i18n/result-layout.json";

export interface ResultLayoutMessages {
  fortuneSummaryTitle: string;
  personalityTitle: string;
  loading: string;
  birthTimeNotice: string;
}

export const RESULT_LAYOUT_MESSAGES_KO: ResultLayoutMessages = resultLayoutDictionary.ko;

export const RESULT_LAYOUT_MESSAGES_EN: ResultLayoutMessages = resultLayoutDictionary.en;

const DICTIONARY: Readonly<Record<string, ResultLayoutMessages>> = resultLayoutDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getResultLayoutMessages(locale: AppLocale): ResultLayoutMessages {
  const messages = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return messages ?? RESULT_LAYOUT_MESSAGES_KO;
}

/** `useParams()` 의 `locale` 처럼 문자열이 아닐 수도 있는 값을 받는다. 문자열이 아니면 한국어 문구다. */
export function getResultLayoutMessagesForParam(value: unknown): ResultLayoutMessages {
  return typeof value === "string" ? getResultLayoutMessages(value as AppLocale) : RESULT_LAYOUT_MESSAGES_KO;
}
