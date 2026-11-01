// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
import type { Clock } from "../time";
import type { CreatorCheck } from "../result-view/creator-check";
import type { ResultReadingSource } from "../result-view/result-reading-source";
import type { ReactionStore, ReactionValue } from "./reaction-store";

export type ReactionRequest =
  | { resultId: string; itemKey: string; op: "save"; value: ReactionValue }
  | { resultId: string; itemKey: string; op: "clear" };

export type ReactionErrorCode =
  | "invalid_input"
  | "unsupported_media_type"
  | "forbidden"
  | "not_found"
  | "unknown_item"
  | "store_failed";

export type ReactionResult =
  | { status: "saved"; itemKey: string; value: ReactionValue; reactedAt: string }
  | { status: "cleared"; itemKey: string }
  | { status: "error"; code: ReactionErrorCode };

export interface ReactionDeps {
  store: ReactionStore;
  clock: Clock;
  creators: CreatorCheck;
  readings: ResultReadingSource;
}

export const RESULT_REACTIONS_ENDPOINT = "/api/result-reactions";

export function parseReactionRequest(_body: unknown): ReactionRequest | null {
  return null;
}

export function handleReactionRequest(_request: Request, _deps?: ReactionDeps): Promise<ReactionResult> {
  return Promise.resolve({ status: "error", code: "invalid_input" });
}

export function httpStatusOfReaction(_result: ReactionResult): 200 | 400 | 403 | 404 | 415 | 500 {
  return 400;
}
