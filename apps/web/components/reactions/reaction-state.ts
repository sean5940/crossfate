// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0017 6절).
import type { ReactionValue } from "@/server/reactions/reaction-store";

export type ReactionPhase = "idle" | "loading" | "error" | "offline";

export interface ReactionItemState {
  saved: ReactionValue | null;
  phase: ReactionPhase;
}

export type ReactionItemEvent =
  | { type: "press"; value: ReactionValue }
  | { type: "saved"; value: ReactionValue }
  | { type: "cleared" }
  | { type: "server_failed" }
  | { type: "network_failed" };

export function reactionItemReducer(state: ReactionItemState, _event: ReactionItemEvent): ReactionItemState {
  return state;
}

export function requestFor(_state: ReactionItemState, _pressed: ReactionValue): "save" | "clear" {
  return "save";
}
