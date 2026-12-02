// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  INITIAL_REWARD_UNLOCK,
  retryPlan,
  rewardUnlockReducer,
  type RewardUnlockEvent,
  type RewardUnlockPhase,
  type RewardUnlockState,
} from "../unlock-state";

function stateOf(phase: RewardUnlockPhase, rest: Partial<RewardUnlockState> = {}): RewardUnlockState {
  return { ...INITIAL_REWARD_UNLOCK, phase, ...rest };
}

function run(state: RewardUnlockState, ...events: RewardUnlockEvent[]): RewardUnlockState {
  return events.reduce(rewardUnlockReducer, state);
}

describe("광고 열기 상태 전이 (ADR-0061 2.2)", () => {
  it("reward unlock reducer redo transitions", () => {
    // 첫 상태는 준비 중이고 표시 셋은 모두 거짓이다.
    expect(INITIAL_REWARD_UNLOCK).toEqual({
      phase: "preparing",
      requestId: null,
      errorReason: null,
      unavailableReason: null,
      unavailableTracked: false,
      offerViewTracked: false,
      showWhenPrepared: false,
    });

    // 준비 중 → 요청 ID → 준비 완료.
    const ready = run(INITIAL_REWARD_UNLOCK, { type: "request_created", requestId: "r1" }, { type: "prepared" });
    expect(ready).toMatchObject({ phase: "ready", requestId: "r1" });

    // 동의 거절은 준비 중에서만 no_consent 안내로 간다.
    const noConsent = rewardUnlockReducer(INITIAL_REWARD_UNLOCK, { type: "consent_denied" });
    expect(noConsent).toMatchObject({ phase: "unavailable", unavailableReason: "no_consent" });
    expect(rewardUnlockReducer(ready, { type: "consent_denied" })).toBe(ready);

    // consent_granted 는 no_consent 안내에서만 준비로 돌아간다.
    expect(rewardUnlockReducer(noConsent, { type: "consent_granted" })).toMatchObject({ phase: "preparing", unavailableReason: null });
    const noFill = rewardUnlockReducer(INITIAL_REWARD_UNLOCK, { type: "prepare_unavailable", reason: "no_fill" });
    expect(rewardUnlockReducer(noFill, { type: "consent_granted" })).toBe(noFill);
    expect(rewardUnlockReducer(ready, { type: "consent_granted" })).toBe(ready);

    // 준비 결과가 비면 까닭을 담는다.
    expect(noFill).toMatchObject({ phase: "unavailable", unavailableReason: "no_fill" });
    expect(rewardUnlockReducer(INITIAL_REWARD_UNLOCK, { type: "prepare_unavailable", reason: "unsupported" })).toMatchObject({
      phase: "unavailable",
      unavailableReason: "unsupported",
    });

    // 준비 중 요청 API 실패는 unsupported 안내다.
    for (const type of ["network_failed", "server_failed"] as const) {
      expect(rewardUnlockReducer(INITIAL_REWARD_UNLOCK, { type })).toMatchObject({ phase: "unavailable", unavailableReason: "unsupported" });
    }

    // 준비 중에 이미 열려 있으면 열림이다.
    expect(rewardUnlockReducer(INITIAL_REWARD_UNLOCK, { type: "already_open" }).phase).toBe("granted");

    // ready 밖의 press 는 상태를 바꾸지 않는다.
    for (const state of [INITIAL_REWARD_UNLOCK, noFill, stateOf("checking"), stateOf("early_closed")]) {
      expect(rewardUnlockReducer(state, { type: "press" })).toBe(state);
    }
    const watching = rewardUnlockReducer(ready, { type: "press" });
    expect(watching.phase).toBe("watching");

    // 시청 결과.
    expect(rewardUnlockReducer(watching, { type: "ad_outcome", outcome: { kind: "closed_after_grant" } }).phase).toBe("checking");
    expect(rewardUnlockReducer(watching, { type: "ad_outcome", outcome: { kind: "closed_early" } }).phase).toBe("checking");
    expect(rewardUnlockReducer(watching, { type: "ad_outcome", outcome: { kind: "unavailable", reason: "no_fill" } })).toMatchObject({
      phase: "unavailable",
      unavailableReason: "no_fill",
    });
    expect(rewardUnlockReducer(ready, { type: "ad_outcome", outcome: { kind: "closed_early" } })).toBe(ready);

    // 확인 결과. 보상 전 닫힘 뒤 not_granted 는 중간 이탈이다.
    const checking = stateOf("checking", { requestId: "r1" });
    expect(rewardUnlockReducer(checking, { type: "grant_result", result: "granted" }).phase).toBe("granted");
    expect(rewardUnlockReducer(checking, { type: "grant_result", result: "offline" }).phase).toBe("offline");
    expect(rewardUnlockReducer(checking, { type: "grant_result", result: "not_confirmed" })).toMatchObject({
      phase: "error",
      errorReason: "not_confirmed",
    });
    const early = rewardUnlockReducer(checking, { type: "grant_result", result: "not_granted" });
    expect(early).toMatchObject({ phase: "early_closed", errorReason: null });
    expect(rewardUnlockReducer(ready, { type: "grant_result", result: "granted" })).toBe(ready);

    // 시청·확인 중 서버 실패와 연결 끊김은 ADR-0037 그대로다.
    expect(rewardUnlockReducer(checking, { type: "server_failed" })).toMatchObject({ phase: "error", errorReason: "not_confirmed" });
    expect(rewardUnlockReducer(checking, { type: "network_failed" }).phase).toBe("offline");
    const granted = stateOf("granted");
    expect(rewardUnlockReducer(granted, { type: "network_failed" })).toBe(granted);

    // 다시 보기는 중간 이탈에서만 바로 띄울 준비로 간다.
    expect(rewardUnlockReducer(early, { type: "rewatch" })).toMatchObject({ phase: "preparing", showWhenPrepared: true });
    expect(rewardUnlockReducer(noFill, { type: "rewatch" })).toBe(noFill);
    const rewatching = run(early, { type: "rewatch" }, { type: "request_created", requestId: "r2" }, { type: "prepared" });
    expect(rewatching).toMatchObject({ phase: "watching", requestId: "r2", showWhenPrepared: false });

    // 다시 시도: 빈 재고·불가는 준비만, 확인 실패·연결 끊김은 바로 띄울 준비다. no_consent 에는 다시 시도가 없다.
    expect(rewardUnlockReducer(noFill, { type: "retry" })).toMatchObject({ phase: "preparing", unavailableReason: null, showWhenPrepared: false });
    expect(rewardUnlockReducer(stateOf("error", { errorReason: "not_confirmed", requestId: "r1" }), { type: "retry" })).toMatchObject({
      phase: "preparing",
      errorReason: null,
      showWhenPrepared: true,
    });
    expect(rewardUnlockReducer(stateOf("offline", { requestId: "r1" }), { type: "retry" })).toMatchObject({ phase: "preparing", showWhenPrepared: true });
    expect(rewardUnlockReducer(noConsent, { type: "retry" })).toBe(noConsent);

    // 표시 둘은 상태와 상관없이 켜지고 다시 시도·다시 보기에도 남는다.
    const tracked = run(noFill, { type: "unavailable_tracked" }, { type: "offer_viewed" }, { type: "retry" });
    expect(tracked).toMatchObject({ unavailableTracked: true, offerViewTracked: true, phase: "preparing" });

    // retryPlan.
    expect(retryPlan(noFill)).toBe("prepare_again");
    expect(retryPlan(rewardUnlockReducer(INITIAL_REWARD_UNLOCK, { type: "prepare_unavailable", reason: "unsupported" }))).toBe("prepare_again");
    expect(retryPlan(early)).toBe("rewatch");
    expect(retryPlan(stateOf("error", { errorReason: "not_confirmed", requestId: "r1" }))).toBe("check_same_request");
    expect(retryPlan(stateOf("offline", { requestId: "r1" }))).toBe("check_same_request");
    expect(retryPlan(noConsent)).toBe("none");
    for (const phase of ["preparing", "ready", "watching", "checking", "granted"] as const) {
      expect(retryPlan(stateOf(phase)), phase).toBe("none");
    }
  });
});
