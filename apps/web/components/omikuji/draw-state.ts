/**
 * 뽑기 화면 상태 전이다 (ADR-0035 6절). 순수 모듈이다.
 *
 * 함수 셋은 TASK-2 가 채운다. 지금은 타입이 허용하는 중립값을 돌려준다.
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
    phase: "idle",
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
  void event;
  void newRequestKey;
  return state;
}

/** max(shakeGauge, holdGauge) */
export function gaugeValue(state: DrawPageState): number {
  void state;
  return 0;
}
