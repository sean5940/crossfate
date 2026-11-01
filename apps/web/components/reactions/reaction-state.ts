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

export function reactionItemReducer(state: ReactionItemState, event: ReactionItemEvent): ReactionItemState {
  switch (event.type) {
    case "press":
      // 처리 중에 또 누르면 상태를 바꾸지 않는다.
      return state.phase === "loading" ? state : { saved: state.saved, phase: "loading" };
    case "saved":
      return { saved: event.value, phase: "idle" };
    case "cleared":
      return { saved: null, phase: "idle" };
    case "server_failed":
      return { saved: state.saved, phase: "error" };
    case "network_failed":
      return { saved: state.saved, phase: "offline" };
  }
}

/** 저장된 답과 같은 버튼을 다시 누르면 지우고, 그 밖에는 저장한다. */
export function requestFor(state: ReactionItemState, pressed: ReactionValue): "save" | "clear" {
  return pressed === state.saved ? "clear" : "save";
}
