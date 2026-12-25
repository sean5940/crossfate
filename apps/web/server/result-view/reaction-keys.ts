// 결과 화면 조립(`assemble.ts`)이 이 모듈을 불러온다. 그래서 서버 전용 표지(`server-only`)를 달지 않는다.
// 이 모듈은 순수 함수만 불러온다. 결과 읽기는 인자로 받은 원천이 한다.
import { FIXED_READING_REFERENCE_TIME } from "../reading-reference-time";
import { itemKeyOf, selectReactionItemsFor, type ReactionItem } from "./reaction-items";
import type { ResultReading, ResultReadingSource } from "./result-reading-source";
import { reactionItemKeysOf } from "./timing-item";

/**
 * 반응 항목 키를 정하는 읽기의 언어다(ADR-0049). 요청 언어와 상관없이 한국어 읽기로 키를 낸다.
 */
export const REACTION_KEY_LOCALE = "ko" as const;

/**
 * 결과의 반응 항목 키 목록이다(성격 특징 항목과 시기 항목). 결과가 없으면 null 이다.
 * 늘 한국어 읽기로 키를 정한다. 읽기 시각은 올해 운세 요약 한 줄에만 쓰여 키와 상관없어 고정 기준 시각을 넘긴다.
 */
export async function reactionKeysOfResult(
  source: ResultReadingSource,
  resultId: string,
): Promise<readonly string[] | null> {
  const reading = await source.reading(resultId, REACTION_KEY_LOCALE, FIXED_READING_REFERENCE_TIME);
  return reading === null ? null : reactionItemKeysOf(reading);
}

/**
 * 화면에 그릴 반응 항목이다. 항목과 키는 정본 읽기(`canonical`)로 고르고 글은 화면 언어 읽기(`localized`)에서
 * 같은 키의 문장을 쓴다. 화면 언어 읽기에 같은 키가 없으면(세부형 문장은 자료가 있는 언어에만 있다) 그 항목을 뺀다.
 * 정본 글을 대신 쓰면 다른 언어 화면에 한국어가 섞인다.
 */
export function reactionItemsForLocale(
  canonical: ResultReading,
  localized: ResultReading,
): readonly ReactionItem[] {
  const texts = new Map<string, string>();
  for (const sentence of [...localized.personality.features, ...localized.personality.others]) {
    const key = itemKeyOf(sentence.source);
    if (!texts.has(key)) texts.set(key, sentence.text);
  }
  return selectReactionItemsFor(canonical.personality).flatMap((item) => {
    const text = texts.get(item.itemKey) ?? (localized.locale === canonical.locale ? item.text : undefined);
    return text === undefined ? [] : [{ ...item, text }];
  });
}
