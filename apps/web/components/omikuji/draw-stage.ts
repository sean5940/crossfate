/**
 * 뽑기 연출 단계의 타입·상수·reducer 이다 (ADR-0047 6절). 순수 모듈이다.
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

/**
 * 연출 단계 전이다. 타이머가 `shake_end`·`pull_end` 를 보낸다.
 * `begin` 은 서 있거나(idle) 끝난(done) 단계에서만 받고, `done` 은 `begin` 말고는 받지 않는다.
 */
export function drawStageReducer(state: DrawStageState, event: DrawStageEvent): DrawStageState {
  switch (event.type) {
    case "begin":
      return state.stage === "idle" || state.stage === "done" ? { stage: "shake", motion: event.motion, responded: false } : state;
    case "response_ok":
      if (state.stage === "idle") return { ...state, stage: "pull" };
      if (state.stage !== "shake") return state;
      return state.motion === "reduced" ? { ...state, stage: "pull" } : { ...state, responded: true };
    case "response_failed":
      return state.stage === "shake" || state.stage === "pull" ? { ...state, stage: "idle", responded: false } : state;
    case "shake_end":
      return state.stage === "shake" && state.responded ? { ...state, stage: "pull" } : state;
    case "pull_end":
      return state.stage === "pull" ? { ...state, stage: "done" } : state;
    case "reset":
      return initialDrawStage();
  }
}

/**
 * 결과 효과음·진동을 지금 내야 하는지 낸다 (ADR-0050 6절).
 * 스텁이다. 구현 task 가 `next.stage === 'done' && prev.stage !== 'done' && !alreadyFired` 로 채운다.
 */
export function resultEffectsDue(prev: DrawStageState, next: DrawStageState, alreadyFired: boolean): boolean {
  void prev;
  void next;
  void alreadyFired;
  return false;
}

/** 흔들기 시작에서 잰 경과(ms)에서 흔들림이 끝나는 때까지 남은 ms 다. 흔들림은 적어도 4번 오가고 한 번을 마저 오간 끝에서 선다. */
export function shakeEndDelayMs(elapsedMs: number): number {
  const elapsed = Math.max(0, elapsedMs);
  const { SHAKE_MIN_CYCLES, SHAKE_PERIOD_MS } = STAGE_MOTION;
  return Math.max(SHAKE_MIN_CYCLES, Math.ceil(elapsed / SHAKE_PERIOD_MS)) * SHAKE_PERIOD_MS - elapsed;
}

/** 막대 단계가 이어지는 ms 다. 움직임을 줄이면 올라오는 시간 없이 머무는 시간만 있다. */
export function pullDurationMs(motion: StageMotion): number {
  return motion === "reduced" ? STAGE_MOTION.PULL_HOLD_MS : STAGE_MOTION.PULL_RISE_MS + STAGE_MOTION.PULL_HOLD_MS;
}
