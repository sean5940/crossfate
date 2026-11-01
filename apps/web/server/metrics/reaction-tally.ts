// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0018 6절).
import type { ReactionRecord } from "../reactions/reaction-store";
import type { Period } from "./period";

export interface ReactionTallyRow {
  itemKey: string;
  yes: number;
  no: number;
  yesRatePercent: number;
}

export interface ReactionTallyResult {
  period: Period;
  rows: ReactionTallyRow[];
}

export function tallyReactions(_records: readonly ReactionRecord[], period: Period): ReactionTallyResult {
  return { period, rows: [] };
}

export function formatReactionTally(_result: ReactionTallyResult): string[] {
  return [];
}
