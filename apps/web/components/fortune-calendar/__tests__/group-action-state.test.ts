import { describe, expect, it } from "vitest";

import { classifyGroupResponse, groupActionReducer, type GroupActionEvent, type GroupActionState } from "../group-action-state";

describe("버튼을 누를 때 상태 전이", () => {
  it.each(["idle", "error", "offline"] as const)("%s 에서 만들기를 누르면 바로 처리 중이 된다", (phase) => {
    const state: GroupActionState = phase === "idle" ? { phase } : { phase, action: "create" };
    expect(groupActionReducer(state, { type: "press", action: "create" })).toEqual({ phase: "loading", action: "create" });
  });

  it.each(["idle", "error", "offline"] as const)("%s 에서 나가기를 누르면 확인 창부터 열린다", (phase) => {
    const state: GroupActionState = phase === "idle" ? { phase } : { phase, action: "leave" };
    expect(groupActionReducer(state, { type: "press", action: "leave" })).toEqual({ phase: "confirm", action: "leave" });
  });

  it("처리 중에 같은 버튼을 다시 눌러도 상태가 그대로다", () => {
    const loading: GroupActionState = { phase: "loading", action: "join" };
    expect(groupActionReducer(loading, { type: "press", action: "join" })).toBe(loading);
  });
});

describe("확인 창 전이", () => {
  it("확인 창에서 확인을 누르면 같은 동작이 처리 중이 된다", () => {
    expect(groupActionReducer({ phase: "confirm", action: "delete" }, { type: "confirm" })).toEqual({ phase: "loading", action: "delete" });
  });

  it("확인 창에서 취소하면 처음 상태로 돌아간다", () => {
    expect(groupActionReducer({ phase: "confirm", action: "leave" }, { type: "cancel" })).toEqual({ phase: "idle" });
  });
});

describe("처리 중에 응답이 오면 상태 전이", () => {
  const loading: GroupActionState = { phase: "loading", action: "join" };
  const cases: Array<[GroupActionEvent["type"], GroupActionState]> = [
    ["succeeded", { phase: "done", action: "join" }],
    ["full", { phase: "full" }],
    ["no_group", { phase: "no_group" }],
    ["server_failed", { phase: "error", action: "join" }],
    ["network_failed", { phase: "offline", action: "join" }],
  ];
  it.each(cases)("%s 이벤트가 오면 알맞은 끝 상태로 간다", (type, expected) => {
    expect(groupActionReducer(loading, { type } as GroupActionEvent)).toEqual(expected);
  });
});

describe("끝 상태와 맞지 않는 이벤트", () => {
  it.each<GroupActionState>([{ phase: "full" }, { phase: "no_group" }, { phase: "done", action: "create" }])(
    "$phase 에서는 어떤 이벤트가 와도 상태가 그대로다",
    (state) => {
      expect(groupActionReducer(state, { type: "press", action: "create" })).toBe(state);
      expect(groupActionReducer(state, { type: "succeeded" })).toBe(state);
    },
  );

  it("처음 상태에서 응답 이벤트가 오면 상태가 그대로다", () => {
    const idle: GroupActionState = { phase: "idle" };
    expect(groupActionReducer(idle, { type: "succeeded" })).toBe(idle);
  });
});

describe("응답을 이벤트로 가르기", () => {
  const ok = ["created"];
  it("200 이고 본문 status 가 허용 목록 안이면 성공이다", async () => {
    const result = await classifyGroupResponse(Response.json({ status: "created", groupId: "g" }, { status: 200 }), ok);
    expect(result.event).toEqual({ type: "succeeded" });
    expect(result.json).toEqual({ status: "created", groupId: "g" });
  });

  it("200 이어도 본문 status 가 허용 목록 밖이면 서버 실패다", async () => {
    expect((await classifyGroupResponse(Response.json({ status: "other" }), ok)).event).toEqual({ type: "server_failed" });
  });

  it("500 이면 서버 실패다", async () => {
    expect((await classifyGroupResponse(Response.json({ status: "created" }, { status: 500 }), ok)).event).toEqual({ type: "server_failed" });
  });

  it("409 이면 가득 참이다", async () => {
    expect((await classifyGroupResponse(Response.json({}, { status: 409 }), ok)).event).toEqual({ type: "full" });
  });

  it("404 이면 그룹 없음이다", async () => {
    expect((await classifyGroupResponse(Response.json({}, { status: 404 }), ok)).event).toEqual({ type: "no_group" });
  });

  it("본문이 JSON 이 아닌 200 이면 서버 실패이고 json 은 null 이다", async () => {
    const result = await classifyGroupResponse(new Response("not json", { status: 200 }), ok);
    expect(result.event).toEqual({ type: "server_failed" });
    expect(result.json).toBeNull();
  });
});
