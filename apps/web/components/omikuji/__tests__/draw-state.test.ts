// @vitest-environment node
import { describe, expect, it } from "vitest";

import { drawPageReducer, gaugeValue, initialDrawPageState, type DrawPageEvent, type DrawPageState } from "../draw-state";

let issuedKeys = 0;

/** 부를 때마다 앞과 다른 요청 키를 낸다. */
const newKey = () => `request-key-${String((issuedKeys += 1)).padStart(6, "0")}`;

/** 이벤트를 차례로 넣는다. */
function run(state: DrawPageState, events: readonly DrawPageEvent[]): DrawPageState {
  return events.reduce((next, event) => drawPageReducer(next, event, newKey), state);
}

const fresh = () => initialDrawPageState(3, null);
const shaking = () => run(fresh(), [{ type: "sensor_detected", support: "available" }, { type: "permission", result: "granted" }]);
const loadingByHold = () => run(fresh(), [{ type: "hold_progress", gauge: 100 }]);

describe("initialDrawPageState", () => {
  it("남은 횟수 0 으로 열면 exhausted 이고 1 이면 idle 이다", () => {
    expect([initialDrawPageState(0, "/omikuji/result/2026-12-01/3").phase, initialDrawPageState(1, null).phase]).toEqual(["exhausted", "idle"]);
  });
});

describe("drawPageReducer", () => {
  it("권한을 허용하면 흔드는 중이 되고 거부하면 센서 거부로 idle 에 머문다", () => {
    const denied = run(fresh(), [{ type: "sensor_detected", support: "available" }, { type: "permission", result: "denied" }]);

    expect([shaking().phase, denied.phase, denied.sensor]).toEqual(["shaking", "idle", "denied"]);
  });

  it("흔드는 중 게이지가 99 면 그대로이고 100 에 닿으면 shake 입력과 새 요청 키로 loading 이 된다", () => {
    const almost = run(shaking(), [{ type: "shake_progress", gauge: 99 }]);
    const full = run(almost, [{ type: "shake_progress", gauge: 100 }]);

    expect([almost.phase, almost.requestKey]).toEqual(["shaking", null]);
    expect([full.phase, full.input, full.requestKey !== null]).toEqual(["loading", "shake", true]);
  });

  it("흔들기 시작 전에 들어온 흔들기 진행은 게이지를 바꾸지 않는다", () => {
    expect(gaugeValue(run(fresh(), [{ type: "shake_progress", gauge: 100 }]))).toBe(0);
  });

  it("누르고 있기로 100 에 닿으면 alt 입력으로 loading 이 된다", () => {
    const state = loadingByHold();

    expect([state.phase, state.input, state.requestKey !== null]).toEqual(["loading", "alt", true]);
  });

  it("다 차기 전에 떼면 누르고 있기 몫이 0 으로 돌아간다", () => {
    expect(gaugeValue(run(fresh(), [{ type: "hold_progress", gauge: 60 }, { type: "hold_released" }]))).toBe(0);
  });

  it("loading 뒤에 들어온 흔들기·누르고 있기·떼기는 상태를 바꾸지 않는다", () => {
    const loading = loadingByHold();
    const after = run(loading, [{ type: "hold_released" }, { type: "hold_progress", gauge: 100 }, { type: "shake_progress", gauge: 100 }]);

    expect(after).toEqual(loading);
  });

  it("흔드는 중 센서 값이 끊기면 센서 거부로 idle 이 된다", () => {
    const state = run(shaking(), [{ type: "shake_progress", gauge: 40 }, { type: "sensor_silent" }]);

    expect([state.phase, state.sensor, gaugeValue(state)]).toEqual(["idle", "denied", 0]);
  });

  it("요청이 서버 오류면 error, 연결 실패면 offline 이고 남은 횟수와 게이지는 그대로다", () => {
    const failed = run(loadingByHold(), [{ type: "server_failed" }]);
    const offline = run(loadingByHold(), [{ type: "network_failed" }]);

    expect([failed.phase, failed.remaining, gaugeValue(failed)]).toEqual(["error", 3, 100]);
    expect([offline.phase, offline.remaining, gaugeValue(offline)]).toEqual(["offline", 3, 100]);
  });

  it("다시 시도는 실패한 요청과 같은 요청 키로 loading 이 된다", () => {
    const loading = loadingByHold();
    const retried = run(loading, [{ type: "network_failed" }, { type: "retry" }]);

    expect([retried.phase, retried.requestKey]).toEqual(["loading", loading.requestKey]);
  });

  it("발급 응답은 남은 횟수만 고치고 이동하는 동안 loading 을 유지한다", () => {
    const state = run(loadingByHold(), [{ type: "issued", remaining: 2 }]);

    expect([state.phase, state.remaining]).toEqual(["loading", 2]);
  });

  it("소진 응답은 남은 0 과 마지막 결과 경로로 exhausted 가 된다", () => {
    const state = run(loadingByHold(), [{ type: "exhausted", lastResultPath: "/omikuji/result/2026-12-01/3" }]);

    expect([state.phase, state.remaining, state.lastResultPath]).toEqual(["exhausted", 0, "/omikuji/result/2026-12-01/3"]);
  });
});
