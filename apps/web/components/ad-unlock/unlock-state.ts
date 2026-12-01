/**
 * 광고 열기 묶음의 상태와 전이다 (ADR-0037 2.6·6절). 순수 모듈이다.
 *
 * 리듀서는 표에 없는 (상태, 이벤트) 쌍을 무시하고 `retryPlan` 은 다시 시도가 무엇을 할지 정한다.
 */

import type { RewardedAdOutcome } from "./rewarded-ad";
import type { WaitResult } from "./unlock-client";

/** 광고로 열 수 없는 까닭이다 (ADR-0061 6절). 리듀서는 TASK-1 에서 이 타입으로 옮긴다. */
export type UnavailableReason = "no_fill" | "unsupported" | "no_consent";

export type RewardUnlockPhase = "idle" | "starting" | "watching" | "checking" | "error" | "offline" | "unavailable" | "granted";

export interface RewardUnlockState {
  phase: RewardUnlockPhase;
  requestId: string | null;
  errorReason: "not_confirmed" | "not_finished" | null;
  unavailableReason: "no_fill" | "unsupported" | null;
  unavailableTracked: boolean;
}

export type RewardUnlockEvent =
  | { type: "press" }
  | { type: "request_created"; requestId: string }
  | { type: "already_open" }
  | { type: "ad_shown" }
  | { type: "ad_outcome"; outcome: RewardedAdOutcome }
  | { type: "grant_result"; result: WaitResult | "not_finished" }
  | { type: "server_failed" }
  | { type: "network_failed" }
  | { type: "retry" };

export const INITIAL_REWARD_UNLOCK: RewardUnlockState = {
  phase: "idle",
  requestId: null,
  errorReason: null,
  unavailableReason: null,
  unavailableTracked: false,
};

const IN_FLIGHT: readonly RewardUnlockPhase[] = ["starting", "watching", "checking"];

/** 전이표에 없는 (상태, 이벤트) 쌍은 상태를 그대로 돌려준다. */
export function rewardUnlockReducer(state: RewardUnlockState, event: RewardUnlockEvent): RewardUnlockState {
  const { phase } = state;
  switch (event.type) {
    case "press":
      if (phase !== "idle") return state;
      return { ...state, phase: "starting", requestId: null, errorReason: null, unavailableReason: null };
    case "request_created":
      if (phase !== "starting") return state;
      return { ...state, requestId: event.requestId };
    case "already_open":
      if (phase !== "starting") return state;
      return { ...state, phase: "granted" };
    case "ad_shown":
      if (phase !== "starting") return state;
      return { ...state, phase: "watching" };
    case "ad_outcome":
      if (phase !== "starting" && phase !== "watching") return state;
      if (event.outcome.kind === "unavailable") {
        return { ...state, phase: "unavailable", unavailableReason: event.outcome.reason, unavailableTracked: true };
      }
      return { ...state, phase: "checking" };
    case "grant_result":
      if (phase !== "checking") return state;
      if (event.result === "granted") return { ...state, phase: "granted" };
      if (event.result === "offline") return { ...state, phase: "offline" };
      return { ...state, phase: "error", errorReason: event.result === "not_finished" ? "not_finished" : "not_confirmed" };
    case "server_failed":
      if (!IN_FLIGHT.includes(phase)) return state;
      return { ...state, phase: "error", errorReason: "not_confirmed" };
    case "network_failed":
      if (!IN_FLIGHT.includes(phase)) return state;
      return { ...state, phase: "offline" };
    case "retry":
      if (phase !== "error" && phase !== "offline" && phase !== "unavailable") return state;
      return { ...state, phase: "starting", errorReason: null, unavailableReason: null };
  }
}

/** 요청이 이미 발급됐고 확인만 못 받은 실패면 같은 요청을 다시 묻고, 그 밖에는 새 광고를 요청한다. */
export function retryPlan(state: RewardUnlockState): "check_same_request" | "new_ad" {
  const unconfirmed = state.phase === "offline" || (state.phase === "error" && state.errorReason === "not_confirmed");
  return unconfirmed && state.requestId !== null ? "check_same_request" : "new_ad";
}
