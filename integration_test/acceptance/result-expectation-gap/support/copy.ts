/**
 * 결과 화면 Key 머리와 문구 값 목록(테스트 계획 1절 원문)을 담은 상수와 견주기 도우미다. 글자 그대로 옮긴 칸이 대부분이지만
 * epic-20261104 가 바꾸는 칸(`LAYOUT_KO` 의 올해의 운세·성격 설명·출생 시각 안내와 `REACTION_KO` 의 맞다·아니다·저장됨·처리하는 중·서버 오류)은
 * ADR-0029 2.9 에 따라 운영 메시지 상수에서 읽는다. 그 칸은 아래 머리 견주기가 자기 자신과 견주는 꼴이 된다.
 *
 * TC 파일은 머리에서 구현의 메시지 상수가 아래 값과 같은지 먼저 확인한다.
 *
 *   expect(diffCopy(LAYOUT_KO, RESULT_LAYOUT_MESSAGES_KO)).toEqual([]);
 *
 * 필드 이름은 구현의 `ResultLayoutMessages`·`ReactionMessages` 필드 이름과 같게 둔다.
 * Key 는 `uxKey("01.paid_slot")` 처럼 머리를 붙여 만든다. 레지스트리 문자열과의 견주기는 TC 가 한다.
 */

import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";

export const UX_KEY_PREFIX = "ux.result_expectation_gap.";

export function uxKey(shortKey: string): string {
  return `${UX_KEY_PREFIX}${shortKey}`;
}

export const LAYOUT_KO = {
  fortuneSummaryTitle: RESULT_LAYOUT_MESSAGES_KO.fortuneSummaryTitle,
  personalityTitle: RESULT_LAYOUT_MESSAGES_KO.personalityTitle,
  loading: "결과를 불러오고 있어요",
  birthTimeNotice: RESULT_LAYOUT_MESSAGES_KO.birthTimeNotice,
} as const;

export const LAYOUT_EN = {
  fortuneSummaryTitle: "Your year ahead",
  personalityTitle: "Personality",
  loading: "Loading your result",
  birthTimeNotice: "You left out your birth time, so readings that depend on the hour are not included.",
} as const;

export const REACTION_KO = {
  heading: "이 특징이 나와 맞나요?",
  yes: REACTION_MESSAGES_KO.yes,
  no: REACTION_MESSAGES_KO.no,
  saved: REACTION_MESSAGES_KO.saved,
  clearHint: "같은 답을 다시 누르면 저장한 답을 지워요",
  processing: REACTION_MESSAGES_KO.processing,
  errorServer: REACTION_MESSAGES_KO.errorServer,
  errorOffline: "인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.",
} as const;

/** 영어 판은 선택지 둘만 정해져 있다. */
export const REACTION_EN_PARTIAL = {
  yes: "That's me",
  no: "Not me",
} as const;

/** `REACTION_PRIVACY_MESSAGES.ko`. fields·purpose·retention 은 이 접두로 시작해야 한다. */
export const PRIVACY_KO = {
  heading: "결과 반응 기록",
  fieldsPrefix: "모으는 항목:",
  purposePrefix: "쓰는 목적:",
  retentionPrefix: "보관 기간:",
} as const;

/** 기대 값 기준 키 순서로 다른 항목을 `<키>: 기대 "<a>" 실제 "<b>"` 로 낸다. 실제에 키가 없으면 실제 칸은 `(없음)` 이다. 같으면 빈 배열이다. */
export function diffCopy(expected: Readonly<Record<string, string>>, actual: Readonly<Record<string, unknown>>): string[] {
  return Object.entries(expected).flatMap(([key, want]) => {
    const got = actual[key];
    if (got === want) return [];
    const shown = got === undefined ? "(없음)" : `"${String(got)}"`;
    return [`${key}: 기대 "${want}" 실제 ${shown}`];
  });
}
