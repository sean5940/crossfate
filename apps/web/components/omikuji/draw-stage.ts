/**
 * 뽑기 연출 단계의 타입·상수·reducer 이다 (ADR-0047 6절). 순수 모듈이다.
 * 타입과 상수는 실제 값이다. reducer 와 지연 함수는 스텁이라 구현 task 가 채운다.
 */

export type DrawStage = "idle" | "shake" | "pull" | "done";

export type StageMotion = "full" | "reduced";

export const STAGE_MOTION = {
  SHAKE_ANGLE_DEG: 8,
  SHAKE_PERIOD_MS: 280,
  SHAKE_JOLT_PX: 2,
  SHAKE_MIN_CYCLES: 4,
  PULL_RISE_PX: 52,
  PULL_RISE_MS: 560,
  PULL_HOLD_MS: 700,
} as const;

export const PULL_EASING = "cubic-bezier(0.2, 0.7, 0.2, 1)";

export interface DrawStageState {
  stage: DrawStage;
  motion: StageMotion;
  responded: boolean;
}

export type DrawStageEvent =
  | { type: "begin"; motion: StageMotion }
  | { type: "response_ok" }
  | { type: "response_failed" }
  | { type: "shake_end" }
  | { type: "pull_end" }
  | { type: "reset" };

export function initialDrawStage(): DrawStageState {
  return { stage: "idle", motion: "full", responded: false };
}

/** 스텁이다. 상태를 그대로 돌려준다. */
export function drawStageReducer(state: DrawStageState, event: DrawStageEvent): DrawStageState {
  void event;
  return state;
}

/** 스텁이다. 0 을 돌려준다. */
export function shakeEndDelayMs(elapsedMs: number): number {
  void elapsedMs;
  return 0;
}

/** 스텁이다. 0 을 돌려준다. */
export function pullDurationMs(motion: StageMotion): number {
  void motion;
  return 0;
}
