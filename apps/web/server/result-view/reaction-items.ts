import type { ReadingSentence, ResultReading, SentenceSource } from "./result-reading-source";
import { SUBTYPE_SYSTEM } from "./subtypes";

export const REACTION_ITEMS_MIN = 3;
export const REACTION_ITEMS_MAX = 4;
export const ITEM_KEY_PATTERN: RegExp = /^[a-z0-9_]+:[A-Za-z0-9_-]+:[0-9]{1,3}$/;

export interface ReactionItem {
  itemKey: string;
  text: string;
  source: SentenceSource;
}

export function itemKeyOf(source: SentenceSource): string {
  return `${source.system}:${source.verdict}:${source.slot}`;
}

export function pickReactionItems(features: readonly ReadingSentence[]): readonly ReactionItem[] {
  if (features.length < REACTION_ITEMS_MIN) return [];
  return features.slice(0, REACTION_ITEMS_MAX).map((f) => ({
    itemKey: itemKeyOf(f.source),
    text: f.text,
    source: f.source,
  }));
}

/**
 * 반응 항목을 고른다(ADR-0039 2.6). 지금 규칙(`pickReactionItems`)이 고른 항목에 세부형 문장이 없고
 * 그 뒤 특징 문장에 세부형 문장이 있으면 마지막 항목 하나만 가장 앞선 세부형 문장으로 바꾼다. 항목 수는 그대로다.
 */
export function selectReactionItems(features: readonly ReadingSentence[]): readonly ReactionItem[] {
  const base = pickReactionItems(features);
  if (base.length === 0 || base.some((item) => item.source.system === SUBTYPE_SYSTEM)) return base;
  const swap = features.slice(base.length).find((f) => f.source.system === SUBTYPE_SYSTEM);
  if (swap === undefined) return base;
  return [...base.slice(0, -1), { itemKey: itemKeyOf(swap.source), text: swap.text, source: swap.source }];
}

/**
 * 성격 판정 결과 전체로 반응 항목을 고른다(ADR-0045 2.1).
 * 특징 문장에 세부형 문장이 하나라도 있으면 `selectReactionItems` 그대로다. 없으면 `others` 의 세부형 문장 가운데
 * `slot` 이 가장 작은 것 하나를 마지막 항목 자리에 넣는다. 후보가 없거나 반응 항목이 비면 지금 항목 그대로다.
 * 후보 글(slot 0 제목줄)은 56개 세부형 코드 모두 서술문이라 둘째로 작은 slot 으로 넘기는 규칙은 두지 않는다(impl/TASK-0a.md 확인 3).
 */
export function selectReactionItemsFor(
  personality: Pick<ResultReading["personality"], "features" | "others">,
): readonly ReactionItem[] {
  const base = pickReactionItems(personality.features);
  if (base.length === 0) return base;
  if (personality.features.some((f) => f.source.system === SUBTYPE_SYSTEM)) {
    return selectReactionItems(personality.features);
  }
  let candidate: ReadingSentence | undefined;
  for (const sentence of personality.others) {
    if (sentence.source.system !== SUBTYPE_SYSTEM) continue;
    if (candidate === undefined || sentence.source.slot < candidate.source.slot) candidate = sentence;
  }
  if (candidate === undefined) return base;
  return [
    ...base.slice(0, -1),
    { itemKey: itemKeyOf(candidate.source), text: candidate.text, source: candidate.source },
  ];
}

/**
 * 성격 설명 구획 본문 문장이다. 특징 문장 뒤에 나머지 성격 문장을 지금 순서대로 잇고 반응 항목이 된 문장을 뺀다.
 * 세부형 문장 후보는 나머지 문장에서 올라오므로 `others` 의 세부형 문장도 뺀다. `reactionItems` 가 null(다른 브라우저)이면 전부다.
 */
export function personalityBodySentences(
  personality: ResultReading["personality"],
  reactionItems: readonly ReactionItem[] | null,
): readonly ReadingSentence[] {
  const picked = new Set((reactionItems ?? []).map((item) => item.itemKey));
  return [
    ...personality.features.filter((f) => !picked.has(itemKeyOf(f.source))),
    ...personality.others.filter((o) => o.source.system !== SUBTYPE_SYSTEM || !picked.has(itemKeyOf(o.source))),
  ];
}
