import { describe, expect, it } from "vitest";

import { reactionItemReducer, requestFor, type ReactionItemState } from "../reaction-state";

const idleNone: ReactionItemState = { saved: null, phase: "idle" };
const idleYes: ReactionItemState = { saved: "yes", phase: "idle" };
const loadingYes: ReactionItemState = { saved: "yes", phase: "loading" };

describe("반응 항목 상태 전이", () => {
  it("처리 중에 버튼을 또 누르면 상태가 그대로다", () => {
    expect(reactionItemReducer(loadingYes, { type: "press", value: "no" })).toBe(loadingYes);
  });

  it("저장된 답이 있는 항목의 버튼을 누르면 저장된 답을 둔 채 처리 중이 된다", () => {
    expect(reactionItemReducer(idleYes, { type: "press", value: "no" })).toEqual({ saved: "yes", phase: "loading" });
  });

  it("저장에 성공하면 새 답이 저장되고 처리 중이 끝난다", () => {
    expect(reactionItemReducer(loadingYes, { type: "saved", value: "no" })).toEqual({ saved: "no", phase: "idle" });
  });

  it("지우기에 성공하면 저장된 답이 비고 처리 중이 끝난다", () => {
    expect(reactionItemReducer(loadingYes, { type: "cleared" })).toEqual({ saved: null, phase: "idle" });
  });

  it("서버가 실패하면 저장된 답을 둔 채 오류가 된다", () => {
    expect(reactionItemReducer(loadingYes, { type: "server_failed" })).toEqual({ saved: "yes", phase: "error" });
  });

  it("네트워크가 실패하면 저장된 답을 둔 채 오프라인이 된다", () => {
    expect(reactionItemReducer(loadingYes, { type: "network_failed" })).toEqual({ saved: "yes", phase: "offline" });
  });
});

describe("누른 버튼에 맞는 요청 종류", () => {
  it("저장된 답과 같은 버튼을 누르면 지우기 요청이다", () => {
    expect(requestFor(idleYes, "yes")).toBe("clear");
  });

  it("저장된 답과 다른 버튼을 누르면 저장 요청이다", () => {
    expect(requestFor(idleYes, "no")).toBe("save");
  });

  it("저장된 답이 없을 때 버튼을 누르면 저장 요청이다", () => {
    expect(requestFor(idleNone, "yes")).toBe("save");
  });
});
