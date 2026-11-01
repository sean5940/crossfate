// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { ReadingSentence, SentenceSource } from "./result-reading-source";

export const REACTION_ITEMS_MIN = 3;
export const REACTION_ITEMS_MAX = 4;
export const ITEM_KEY_PATTERN: RegExp = /^[a-z0-9_]+:[A-Za-z0-9_-]+:[0-9]{1,3}$/;

export interface ReactionItem {
  itemKey: string;
  text: string;
  source: SentenceSource;
}

export function itemKeyOf(_source: SentenceSource): string {
  return "";
}

export function pickReactionItems(_features: readonly ReadingSentence[]): readonly ReactionItem[] {
  return [];
}
