import { describe, expect, it } from "vitest";

import { periodOpenReducer, type PeriodOpenState } from "../period-open-state";

type Body = { text: string };

const BODY: Body = { text: "본문" };

describe("기간 상세 열어보기 상태 전이", () => {
  it.each<PeriodOpenState<Body>>([{ phase: "idle" }, { phase: "error" }, { phase: "offline" }])(
    "$phase 상태에서 버튼을 누르면 loading 이 된다",
    (state) => {
      expect(periodOpenReducer(state, { type: "press" })).toEqual({ phase: "loading" });
    },
  );

  it("loading 중에 버튼을 또 누르면 같은 상태가 그대로 돌아온다", () => {
    const state: PeriodOpenState<Body> = { phase: "loading" };

    expect(periodOpenReducer(state, { type: "press" })).toBe(state);
  });

  it("loading 중에 성공 응답이 오면 받은 본문을 담아 opened 가 된다", () => {
    expect(periodOpenReducer<Body>({ phase: "loading" }, { type: "succeeded", body: BODY })).toEqual({
      phase: "opened",
      body: BODY,
    });
  });

  it("loading 중에 서버 오류가 오면 error 가 되고 연결이 끊기면 offline 이 된다", () => {
    expect(periodOpenReducer<Body>({ phase: "loading" }, { type: "server_failed" })).toEqual({ phase: "error" });
    expect(periodOpenReducer<Body>({ phase: "loading" }, { type: "network_failed" })).toEqual({ phase: "offline" });
  });

  it("요청을 보내지 않은 idle 상태에 늦게 온 성공 응답은 무시한다", () => {
    const state: PeriodOpenState<Body> = { phase: "idle" };

    expect(periodOpenReducer(state, { type: "succeeded", body: BODY })).toBe(state);
  });

  it("요청을 보내지 않은 idle 상태에 늦게 온 실패 응답도 무시한다", () => {
    const state: PeriodOpenState<Body> = { phase: "idle" };

    expect(periodOpenReducer(state, { type: "server_failed" })).toBe(state);
    expect(periodOpenReducer(state, { type: "network_failed" })).toBe(state);
  });

  it("이미 열린 상태에서 버튼을 누르면 같은 상태가 그대로 돌아온다", () => {
    const state: PeriodOpenState<Body> = { phase: "opened", body: BODY };

    expect(periodOpenReducer(state, { type: "press" })).toBe(state);
  });
});
