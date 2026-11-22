import "server-only";

import { selectReactionItemsFor, type ReactionItem } from "./reaction-items";
import type { ResultReading, ResultReadingSource } from "./result-reading-source";

/**
 * 반응 항목 키를 정하는 읽기의 언어다(ADR-0049). 요청 언어와 상관없이 한국어 읽기로 키를 낸다.
 */
export const REACTION_KEY_LOCALE = "ko" as const;

/**
 * 결과의 반응 항목 키 목록이다. 스텁이라 늘 null 을 낸다. 실제 구현은 TASK-1 이 채운다.
 */
export function reactionKeysOfResult(
  _source: ResultReadingSource,
  _resultId: string,
): Promise<readonly string[] | null> {
  return Promise.resolve(null);
}

/**
 * 화면에 그릴 반응 항목이다. 스텁이라 그 언어 읽기의 성격 판정으로 지금 규칙을 그대로 적용한다. 실제 구현은 TASK-1 이 채운다.
 */
export function reactionItemsForLocale(
  _canonical: ResultReading,
  localized: ResultReading,
): readonly ReactionItem[] {
  return selectReactionItemsFor(localized.personality);
}
