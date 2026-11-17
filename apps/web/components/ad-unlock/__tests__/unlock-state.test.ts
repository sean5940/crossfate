// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  INITIAL_REWARD_UNLOCK,
  retryPlan,
  rewardUnlockReducer,
  type RewardUnlockPhase,
  type RewardUnlockState,
} from "../unlock-state";

function stateOf(phase: RewardUnlockPhase, rest: Partial<RewardUnlockState> = {}): RewardUnlockState {
  return { ...INITIAL_REWARD_UNLOCK, phase, ...rest };
}

describe("광고 열기 상태 전이", () => {
  it("첫 화면에서 버튼을 누르면 시작 중으로 바뀌고 이전 요청 ID 와 실패 이유가 비워진다", () => {
    const before = stateOf("idle", { requestId: "old", errorReason: "not_finished", unavailableReason: "no_fill" });

    const after = rewardUnlockReducer(before, { type: "press" });

    expect(after).toMatchObject({ phase: "starting", requestId: null, errorReason: null, unavailableReason: null });
  });

  it("이미 시작 중이거나 확인 중일 때 버튼을 또 눌러도 상태가 그대로다", () => {
    const starting = stateOf("starting");
    const checking = stateOf("checking", { requestId: "r1" });

    expect(rewardUnlockReducer(starting, { type: "press" })).toBe(starting);
    expect(rewardUnlockReducer(checking, { type: "press" })).toBe(checking);
  });

  it("시작 중에 요청 ID 를 받으면 그 ID 를 담고 시작 중을 유지한다", () => {
    const after = rewardUnlockReducer(stateOf("starting"), { type: "request_created", requestId: "r1" });

    expect(after).toMatchObject({ phase: "starting", requestId: "r1" });
  });

  it("시작 중에 이미 열려 있다는 응답을 받으면 열림으로 바뀐다", () => {
    expect(rewardUnlockReducer(stateOf("starting"), { type: "already_open" }).phase).toBe("granted");
  });

  it("시작 중에 광고가 뜨면 시청 중으로 바뀌고 시청 중이 아닐 때 뜬 신호는 무시한다", () => {
    expect(rewardUnlockReducer(stateOf("starting"), { type: "ad_shown" }).phase).toBe("watching");
    const idle = stateOf("idle");
    expect(rewardUnlockReducer(idle, { type: "ad_shown" })).toBe(idle);
  });

  it.each([
    ["끝까지 보고 닫으면", { kind: "closed_after_grant" }],
    ["끝까지 보지 않고 닫아도", { kind: "closed_early" }],
  ] as const)("시작 중에 광고를 %s 확인 중으로 바뀐다", (_label, outcome) => {
    const after = rewardUnlockReducer(stateOf("starting", { requestId: "r1" }), { type: "ad_outcome", outcome });

    expect(after).toMatchObject({ phase: "checking", requestId: "r1", unavailableTracked: false });
  });

  it("시청 중에 광고가 없다는 결과를 받으면 이유를 담고 이미 이벤트를 보냈다고 표시한다", () => {
    const after = rewardUnlockReducer(stateOf("watching"), {
      type: "ad_outcome",
      outcome: { kind: "unavailable", reason: "no_fill" },
    });

    expect(after).toMatchObject({ phase: "unavailable", unavailableReason: "no_fill", unavailableTracked: true });
  });

  it("확인 중이 아닐 때 광고 결과가 들어와도 상태가 그대로다", () => {
    const idle = stateOf("idle");

    expect(rewardUnlockReducer(idle, { type: "ad_outcome", outcome: { kind: "closed_after_grant" } })).toBe(idle);
  });

  it.each([
    ["granted", { phase: "granted", errorReason: null }],
    ["not_confirmed", { phase: "error", errorReason: "not_confirmed" }],
    ["not_finished", { phase: "error", errorReason: "not_finished" }],
    ["offline", { phase: "offline", errorReason: null }],
  ] as const)("확인 중에 확인 결과 %s 를 받으면 그에 맞는 상태로 바뀐다", (result, expected) => {
    const after = rewardUnlockReducer(stateOf("checking", { requestId: "r1" }), { type: "grant_result", result });

    expect(after).toMatchObject({ ...expected, requestId: "r1" });
  });

  it("확인 중이 아닐 때 확인 결과가 들어오면 상태가 그대로다", () => {
    const starting = stateOf("starting");

    expect(rewardUnlockReducer(starting, { type: "grant_result", result: "granted" })).toBe(starting);
  });

  it("확인 중에 서버 오류가 나면 확인 실패로 바뀌고 요청 ID 는 남는다", () => {
    const after = rewardUnlockReducer(stateOf("checking", { requestId: "r1" }), { type: "server_failed" });

    expect(after).toMatchObject({ phase: "error", errorReason: "not_confirmed", requestId: "r1" });
  });

  it("시작 중에 네트워크가 끊기면 연결 끊김으로 바뀌고 요청 ID 는 비어 있다", () => {
    const after = rewardUnlockReducer(stateOf("starting"), { type: "network_failed" });

    expect(after).toMatchObject({ phase: "offline", requestId: null });
  });

  it("열림 상태에서 서버 오류나 네트워크 끊김이 들어와도 상태가 그대로다", () => {
    const granted = stateOf("granted", { requestId: "r1" });

    expect(rewardUnlockReducer(granted, { type: "server_failed" })).toBe(granted);
    expect(rewardUnlockReducer(granted, { type: "network_failed" })).toBe(granted);
  });

  it("실패 뒤 다시 시도하면 시작 중으로 바뀌고 이유는 비워지지만 요청 ID 와 이벤트 표시는 남는다", () => {
    const failed = stateOf("unavailable", { requestId: "r1", unavailableReason: "unsupported", unavailableTracked: true });

    const after = rewardUnlockReducer(failed, { type: "retry" });

    expect(after).toEqual({ phase: "starting", requestId: "r1", errorReason: null, unavailableReason: null, unavailableTracked: true });
  });

  it("실패 상태가 아닐 때 다시 시도가 들어오면 상태가 그대로다", () => {
    const checking = stateOf("checking", { requestId: "r1" });

    expect(rewardUnlockReducer(checking, { type: "retry" })).toBe(checking);
  });
});

describe("다시 시도 계획", () => {
  it("요청 ID 가 있는 연결 끊김은 같은 요청을 다시 확인한다", () => {
    expect(retryPlan(stateOf("offline", { requestId: "r1" }))).toBe("check_same_request");
  });

  it("요청 ID 가 있는 확인 실패는 같은 요청을 다시 확인한다", () => {
    expect(retryPlan(stateOf("error", { requestId: "r1", errorReason: "not_confirmed" }))).toBe("check_same_request");
  });

  it("요청을 발급받기 전에 연결이 끊겼으면 새 광고를 요청한다", () => {
    expect(retryPlan(stateOf("offline", { requestId: null }))).toBe("new_ad");
    expect(retryPlan(stateOf("error", { requestId: null, errorReason: "not_confirmed" }))).toBe("new_ad");
  });

  it("끝까지 보지 않은 실패는 요청 ID 가 있어도 새 광고를 요청한다", () => {
    expect(retryPlan(stateOf("error", { requestId: "r1", errorReason: "not_finished" }))).toBe("new_ad");
  });

  it("광고가 없던 실패는 요청 ID 가 있어도 새 광고를 요청한다", () => {
    expect(retryPlan(stateOf("unavailable", { requestId: "r1", unavailableReason: "no_fill" }))).toBe("new_ad");
  });
});
