/**
 * 결과 화면 새 문구 모음이다 (ADR-0016 6절 `ResultLayoutMessages`·`RESULT_LAYOUT_MESSAGES_*`·`getResultLayoutMessages`).
 *
 * 문구는 `i18n/result-layout.json` 에서 읽는다. `ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 로캘 파일 9개를 함께 고쳐야 해서 따로 뒀다.
 * 불러오는 중 표시가 클라이언트 컴포넌트라 `i18n/messages` 는 import 하지 않는다. 전 로캘 사전이 브라우저 번들로 가기 때문이다.
 * 사전에 없는 로캘은 한국어 문구로 돌린다.
 * 서비스 이름(`getResultServiceName`)만은 ADR-0054 2.3 이 기존 번역 키를 읽으라고 해서 ko·en `ui.json` 두 파일을 import 한다.
 * 전 로캘 사전(9개)이 아니라 켜진 두 판뿐이다. 클라이언트 번들에 실리는지는 빌드에서 확인한다(TASK-0a 구현 기록 「남은 위험」).
 */
import type { Locale as AppLocale } from "@crossfate/narrate";

import enUi from "@/i18n/en/ui.json";
import koUi from "@/i18n/ko/ui.json";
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

/**
 * 서비스 이름 줄에 보일 이름이다(ADR-0054 2.3). 새 값을 짓지 않고 사이트 이름 문구 `ui.meta.brand` 를 읽는다.
 * 켜진 언어 판(ko·en)은 그 판의 값이고 그 밖의 로캘은 다른 문구처럼 한국어 값을 돌려준다. 빈 문자열이나 null 을 내지 않는다.
 */
export function getResultServiceName(locale: AppLocale): string {
  return locale === "en" ? enUi.meta.brand : koUi.meta.brand;
}

/** `useParams()` 의 `locale` 값으로 서비스 이름을 고른다. 문자열이 아니면 한국어 이름이다. */
export function getResultServiceNameForParam(value: unknown): string {
  return getResultServiceName(typeof value === "string" ? (value as AppLocale) : "ko");
}

/** `useParams()` 의 `locale` 처럼 문자열이 아닐 수도 있는 값을 받는다. 문자열이 아니면 한국어 문구다. */
export function getResultLayoutMessagesForParam(value: unknown): ResultLayoutMessages {
  return typeof value === "string" ? getResultLayoutMessages(value as AppLocale) : RESULT_LAYOUT_MESSAGES_KO;
}
