/**
 * 열어보기 화면의 문구 모음이다 (ADR-0001 6절 `OpenStepMessages`·`OPEN_STEP_MESSAGES_KO`·`getOpenStepMessages`).
 *
 * 문구는 `i18n/open-step.json` 에서 읽는다. `ko/ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 8개 로캘 파일을 함께 고쳐야 해서 따로 뒀다.
 * 환불할 수 없다는 안내가 든 문구라 다른 로캘을 켤 때는 그 나라 말로 옮긴 항목을 사전에 더한다. 사전에 없는 로캘은 한국어 문구로 돌린다.
 */

import openStepDictionary from "@/i18n/open-step.json";

export interface OpenStepMessages {
  tocHeading: string;
  notice: string;
  openButton: string;
  opening: string;
  errorServer: string;
  errorOffline: string;
}

export const OPEN_STEP_MESSAGES_KO: OpenStepMessages = openStepDictionary.ko;

const DICTIONARY: Readonly<Record<string, OpenStepMessages>> = openStepDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getOpenStepMessages(locale: string): OpenStepMessages {
  const messages = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return messages ?? OPEN_STEP_MESSAGES_KO;
}
