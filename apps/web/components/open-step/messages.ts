/**
 * 열어보기 화면의 문구 모음이다 (ADR-0001 6절 `OpenStepMessages`·`OPEN_STEP_MESSAGES_KO`·`getOpenStepMessages`).
 *
 * 문구는 `i18n/open-step.json` 에서 읽는다. `ko/ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 8개 로캘 파일을 함께 고쳐야 해서 따로 뒀다.
 * 환불할 수 없다는 안내가 든 문구라 다른 로캘을 켤 때는 그 나라 말로 옮긴 항목을 사전에 더한다. 사전에 없는 로캘은 한국어 문구로 돌린다.
 */

import { DEFAULT_LOCALE, isEnabledLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import openStepDictionary from "@/i18n/open-step.json";

export interface OpenStepMessages {
  tocHeading: string;
  notice: string;
  anyoneOpensNotice: string;
  openButton: string;
  opening: string;
  errorServer: string;
  errorOffline: string;
}

/** `i18n/open-step.json` 에 저장된 문구다. 사전에 아직 넣지 않은 `anyoneOpensNotice` 가 빠져 있다. */
type StoredOpenStepMessages = Omit<OpenStepMessages, "anyoneOpensNotice">;

/**
 * 사전에 없는 칸을 빈 문자열로 채워 `OpenStepMessages` 를 만든다. 스텁 단계에서만 쓴다.
 * 구현 task 가 사전에 `anyoneOpensNotice` 키를 넣으면서 이 함수와 `StoredOpenStepMessages` 를 지운다.
 * 빈 문자열을 앞에 둔다. 지우는 일을 잊어도 사전에 넣은 문구가 이긴다.
 */
function withStubSlots(stored: StoredOpenStepMessages): OpenStepMessages {
  return { anyoneOpensNotice: "", ...stored };
}

export const OPEN_STEP_MESSAGES_KO: OpenStepMessages = withStubSlots(openStepDictionary.ko);

const DICTIONARY: Readonly<Record<string, OpenStepMessages>> = Object.fromEntries(
  Object.entries(openStepDictionary).map(([locale, stored]) => [locale, withStubSlots(stored)] as const),
);

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getOpenStepMessages(locale: string): OpenStepMessages {
  const messages = Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined;
  return messages ?? OPEN_STEP_MESSAGES_KO;
}

/** 궁합 유료 항목 표시에 쓰는 이름표 넷이다 (ADR-0001 6절 `MatchPaidItemsLabels`). */
export interface MatchPaidItemsLabels {
  score: string;
  strength: string;
  friction: string;
  adviceHeading: string;
}

/**
 * 궁합 유료 항목의 이름표를 돌려준다.
 * 기존 궁합 화면이 쓰던 사전(`ui.match`)의 문구를 그대로 읽는다. 켜지 않은 로캘은 한국어로 돌린다.
 * 점수 틀은 「궁합 점수 {score}점」 꼴이고 점수를 끼울 자리는 `{score}` 하나다.
 */
export function getMatchPaidItemsLabels(locale: string): MatchPaidItemsLabels {
  const ui = getMessages(isEnabledLocale(locale) ? locale : DEFAULT_LOCALE).ui.match;
  return {
    score: `${ui.lockedEyebrow} {score}${ui.points}`,
    strength: ui.strengthsTitle,
    friction: ui.frictionsTitle,
    adviceHeading: ui.adviceTitle,
  };
}
