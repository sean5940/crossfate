/**
 * 광고 열기 묶음의 상태와 전이다 (ADR-0037 2.6·6절). 순수 모듈이다.
 *
 * `INITIAL_REWARD_UNLOCK` 은 실제 값이고 리듀서·`retryPlan` 은 스텁이다. TASK-2 가 채운다.
 */

import type { RewardedAdOutcome } from "./rewarded-ad";
import type { WaitResult } from "./unlock-client";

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

/** 스텁이다. 상태를 그대로 돌려준다. */
export function rewardUnlockReducer(state: RewardUnlockState, event: RewardUnlockEvent): RewardUnlockState {
  void event;
  return state;
}

/** 스텁이다. 늘 `new_ad` 다. */
export function retryPlan(state: RewardUnlockState): "check_same_request" | "new_ad" {
  void state;
  return "new_ad";
}
