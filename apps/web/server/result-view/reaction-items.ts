import type { ReadingSentence, SentenceSource } from "./result-reading-source";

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
