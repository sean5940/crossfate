/**
 * 광고 열기 묶음의 상태와 전이다 (ADR-0037 2.6, ADR-0061 2.2·6절). 순수 모듈이다.
 *
 * 패널이 마운트되면 `preparing` 에서 시작해 광고를 미리 준비한다. 준비되면 `ready`, 못 내면 까닭을 단 `unavailable` 이다.
 * 리듀서는 표에 없는 (상태, 이벤트) 쌍을 무시하고 `retryPlan` 은 버튼이 무엇을 할지 정한다.
 */

import type { RewardedAdOutcome } from "./rewarded-ad";
import type { WaitResult } from "./unlock-client";

/** 광고로 열 수 없는 까닭이다 (ADR-0061 6절). */
export type UnavailableReason = "no_fill" | "unsupported" | "no_consent";

export type RewardUnlockPhase =
  | "preparing"
  | "ready"
  | "watching"
  | "checking"
  | "early_closed"
  | "error"
  | "offline"
  | "unavailable"
  | "granted";

export interface RewardUnlockState {
  phase: RewardUnlockPhase;
  requestId: string | null;
  errorReason: "not_confirmed" | null;
  unavailableReason: UnavailableReason | null;
  /** `reward_ad_unavailable` 을 이 페이지 보기에서 이미 보냈다. */
  unavailableTracked: boolean;
  /** `reward_offer_view` 를 이 페이지 보기에서 이미 보냈다. */
  offerViewTracked: boolean;
  /** 「다시 보기」·확인 실패 뒤 새 광고면 준비되는 대로 바로 띄운다. */
  showWhenPrepared: boolean;
}

export type RewardUnlockEvent =
  | { type: "consent_denied" }
  | { type: "consent_granted" }
  | { type: "request_created"; requestId: string }
  | { type: "already_open" }
  | { type: "prepared" }
  | { type: "prepare_unavailable"; reason: "no_fill" | "unsupported" }
  | { type: "press" }
  | { type: "ad_shown" }
  | { type: "ad_outcome"; outcome: RewardedAdOutcome }
  | { type: "grant_result"; result: WaitResult | "not_granted" }
  | { type: "server_failed" }
  | { type: "network_failed" }
  | { type: "retry" }
  | { type: "rewatch" }
  | { type: "offer_viewed" }
  | { type: "unavailable_tracked" };

export const INITIAL_REWARD_UNLOCK: RewardUnlockState = {
  phase: "preparing",
  requestId: null,
  errorReason: null,
  unavailableReason: null,
  unavailableTracked: false,
  offerViewTracked: false,
  showWhenPrepared: false,
};

function unavailable(state: RewardUnlockState, reason: UnavailableReason): RewardUnlockState {
  return { ...state, phase: "unavailable", unavailableReason: reason, errorReason: null, showWhenPrepared: false };
}

function preparing(state: RewardUnlockState, showWhenPrepared: boolean): RewardUnlockState {
  return { ...state, phase: "preparing", errorReason: null, unavailableReason: null, showWhenPrepared };
}

/** 전이표에 없는 (상태, 이벤트) 쌍은 상태를 그대로 돌려준다. */
export function rewardUnlockReducer(state: RewardUnlockState, event: RewardUnlockEvent): RewardUnlockState {
  const { phase } = state;
  switch (event.type) {
    case "consent_denied":
      if (phase !== "preparing") return state;
      return unavailable(state, "no_consent");
    case "consent_granted":
      if (phase !== "unavailable" || state.unavailableReason !== "no_consent") return state;
      return preparing(state, false);
    case "request_created":
      if (phase !== "preparing") return state;
      return { ...state, requestId: event.requestId };
    case "already_open":
      if (phase !== "preparing") return state;
      return { ...state, phase: "granted", showWhenPrepared: false };
    case "prepared":
      if (phase !== "preparing") return state;
      return { ...state, phase: state.showWhenPrepared ? "watching" : "ready", showWhenPrepared: false };
    case "prepare_unavailable":
      if (phase !== "preparing") return state;
      return unavailable(state, event.reason);
    case "press":
    case "ad_shown":
      if (phase !== "ready") return state;
      return { ...state, phase: "watching" };
    case "ad_outcome":
      if (phase !== "watching") return state;
      if (event.outcome.kind === "unavailable") return unavailable(state, event.outcome.reason);
      return { ...state, phase: "checking" };
    case "grant_result":
      if (phase !== "checking") return state;
      if (event.result === "granted") return { ...state, phase: "granted" };
      if (event.result === "offline") return { ...state, phase: "offline" };
      if (event.result === "not_granted") return { ...state, phase: "early_closed", errorReason: null };
      return { ...state, phase: "error", errorReason: "not_confirmed" };
    case "server_failed":
      if (phase === "preparing") return unavailable(state, "unsupported");
      if (phase !== "watching" && phase !== "checking") return state;
      return { ...state, phase: "error", errorReason: "not_confirmed" };
    case "network_failed":
      if (phase === "preparing") return unavailable(state, "unsupported");
      if (phase !== "watching" && phase !== "checking") return state;
      return { ...state, phase: "offline" };
    case "retry": {
      const plan = retryPlan(state);
      if (plan === "prepare_again") return preparing(state, false);
      if (plan === "check_same_request") return preparing(state, true);
      return state;
    }
    case "rewatch":
      if (phase !== "early_closed") return state;
      return preparing(state, true);
    case "offer_viewed":
      return state.offerViewTracked ? state : { ...state, offerViewTracked: true };
    case "unavailable_tracked":
      return state.unavailableTracked ? state : { ...state, unavailableTracked: true };
  }
}

/**
 * 버튼이 할 일이다. 빈 재고·불가는 새 요청으로 다시 준비한다(`prepare_again`). 중간 이탈은 다시 준비해 바로 띄운다(`rewatch`).
 * 확인 실패·연결 끊김은 같은 요청을 먼저 묻는다(`check_same_request`). 동의 거절에는 「다시 시도」 가 없다.
 */
export function retryPlan(state: RewardUnlockState): "prepare_again" | "rewatch" | "check_same_request" | "none" {
  if (state.phase === "unavailable") {
    return state.unavailableReason === "no_fill" || state.unavailableReason === "unsupported" ? "prepare_again" : "none";
  }
  if (state.phase === "early_closed") return "rewatch";
  if (state.phase === "error" || state.phase === "offline") return "check_same_request";
  return "none";
}
