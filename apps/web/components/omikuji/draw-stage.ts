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
 * 결과 효과음·진동과 남은 횟수 갱신을 지금 내야 하는지 낸다 (ADR-0050 2.2·6절).
 * 단계가 막 `done` 으로 넘어온 순간에만 참이다. 이 요청 키로 이미 냈으면 다시 넘어와도 거짓이다.
 */
export function resultEffectsDue(prev: DrawStageState, next: DrawStageState, alreadyFired: boolean): boolean {
  return next.stage === "done" && prev.stage !== "done" && !alreadyFired;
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

/*
 * 아래는 ADR-0056 6절이 더하는 이름이다. `MOTION_BUDGET_MS` 만 실제 값이고 나머지는 스텁이다.
 * 인수 시험이 import 오류가 아니라 단언으로 red 가 되게 꼴만 둔다. 몸체와 `STAGE_MOTION` 새 값은 뒤 task 가 채운다.
 */

/** 뽑기를 누른 때부터 결과 판이 다 펼쳐질 때까지 넘지 않을 ms 다. 앞 판 연출 합과 같은 값이다. */
export const MOTION_BUDGET_MS = 2380 as const;

/** 막대가 살짝 나왔다 멈춘 뒤 쑥 뽑히는 키프레임이다. 스텁이라 빈 목록이다. */
export const STICK_PULL_KEYFRAMES: readonly Keyframe[] = [];

/** 막대 뽑힘 타이밍이다. 스텁이라 길이 0 이다. */
export const STICK_PULL_TIMING: Readonly<KeyframeAnimationOptions> = { duration: 0 };

export type StickPullPhase = "rise" | "pause";

/** 키프레임을 오름·멈춤 갈래로 접는다. 스텁이라 빈 목록이다. */
export function stickPullPhases(keyframes: readonly Keyframe[]): readonly StickPullPhase[] {
  void keyframes;
  return [];
}

/** 응답이 바로 올 때 결과 판이 다 펼쳐지기까지 계획한 ms 다. 스텁이라 0 이다. */
export function plannedRevealMs(): number {
  return 0;
}
