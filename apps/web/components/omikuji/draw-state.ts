/**
 * 뽑기 화면 상태 전이다 (ADR-0035 2.6·6절). 순수 모듈이다.
 */

import type { OmikujiInput } from "../../server/omikuji/grades";

import type { MotionSupport } from "./gauge";

export type DrawPhase = "idle" | "shaking" | "loading" | "error" | "offline" | "exhausted";

export type SensorState = "unknown" | "available" | "unavailable" | "denied";

export interface DrawPageState {
  phase: DrawPhase;
  sensor: SensorState;
  shakeGauge: number;
  holdGauge: number;
  input: OmikujiInput | null;
  requestKey: string | null;
  remaining: number;
  lastResultPath: string | null;
}

export type DrawPageEvent =
  | { type: "sensor_detected"; support: MotionSupport }
  | { type: "permission"; result: "granted" | "denied" }
  | { type: "sensor_silent" }
  | { type: "shake_progress"; gauge: number }
  | { type: "hold_progress"; gauge: number }
  | { type: "hold_released" }
  | { type: "issued"; remaining: number }
  | { type: "exhausted"; lastResultPath: string }
  | { type: "server_failed" }
  | { type: "network_failed" }
  | { type: "retry" };

/** remaining 이 0 이면 exhausted 로 시작한다. */
export function initialDrawPageState(remaining: number, lastResultPath: string | null): DrawPageState {
  return {
    phase: remaining === 0 ? "exhausted" : "idle",
    sensor: "unknown",
    shakeGauge: 0,
    holdGauge: 0,
    input: null,
    requestKey: null,
    remaining,
    lastResultPath,
  };
}

/** 게이지가 100 에 닿으면 loading 으로 가며 입력 방식과 요청 키를 정한다. retry 는 같은 요청 키를 쓴다. */
export function drawPageReducer(
  state: DrawPageState,
  event: DrawPageEvent,
  newRequestKey?: () => string,
): DrawPageState {
  // 게이지를 채우는 조작은 idle·shaking 에서만 받는다. loading 뒤 입력은 버린다.
  const filling = state.phase === "idle" || state.phase === "shaking";
  switch (event.type) {
    case "sensor_detected":
      return { ...state, sensor: event.support };
    case "permission":
      if (event.result === "denied") return { ...state, sensor: "denied" };
      return state.phase === "idle" ? { ...state, phase: "shaking" } : state;
    case "sensor_silent":
      return state.phase === "shaking" ? { ...state, phase: "idle", sensor: "denied", shakeGauge: 0 } : state;
    case "shake_progress":
      if (state.phase !== "shaking") return state;
      return reachLoading({ ...state, shakeGauge: event.gauge }, "shake", newRequestKey);
    case "hold_progress":
      if (!filling) return state;
      return reachLoading({ ...state, holdGauge: event.gauge }, "alt", newRequestKey);
    case "hold_released":
      return filling ? { ...state, holdGauge: 0 } : state;
    case "issued":
      return { ...state, remaining: event.remaining };
    case "exhausted":
      return { ...state, phase: "exhausted", remaining: 0, lastResultPath: event.lastResultPath };
    case "server_failed":
      return state.phase === "loading" ? { ...state, phase: "error" } : state;
    case "network_failed":
      return state.phase === "loading" ? { ...state, phase: "offline" } : state;
    case "retry":
      return state.phase === "error" || state.phase === "offline" ? { ...state, phase: "loading" } : state;
  }
}

/** 게이지가 100 에 닿으면 그 조작을 입력 방식으로 적고 새 요청 키로 loading 에 간다. */
function reachLoading(state: DrawPageState, input: OmikujiInput, newRequestKey: (() => string) | undefined): DrawPageState {
  if (gaugeValue(state) < 100) return state;
  return { ...state, phase: "loading", input, requestKey: newRequestKey?.() ?? null };
}

/** 남은 횟수를 다 써 막힌 순간 지난 결과 링크로 포커스를 옮길지 정한다 (ADR-0052 2.3). 뽑기 요청이 소진 응답을 받았을 때만 옮긴다. */
export function shouldFocusLastResult(prev: DrawPhase, next: DrawPhase): boolean {
  return prev === "loading" && next === "exhausted";
}

/** max(shakeGauge, holdGauge) */
export function gaugeValue(state: DrawPageState): number {
  return Math.max(state.shakeGauge, state.holdGauge);
}
