/**
 * 뽑기 연출 단계의 타입·상수·reducer 이다 (ADR-0047 6절, ADR-0056 2.2·2.3·6절). 순수 모듈이다.
 *
 * 값은 DESIGN.md motion 의 bucket-shake·stick-pull 을 옮긴 것이다. 막대는 18px 나와 200ms 멈춘 뒤
 * 58px 까지 튀어 오르고 52px 자리에 선다. 오른 뒤 160ms 머물고 결과로 간다.
 */

import { PAPER_UNFOLD } from "./paper-unfold";

export type DrawStage = "idle" | "shake" | "pull" | "done";

export type StageMotion = "full" | "reduced";

export const STAGE_MOTION = {
  SHAKE_ANGLE_DEG: 8,
  SHAKE_PERIOD_MS: 280,
  SHAKE_JOLT_PX: 2,
  SHAKE_MIN_CYCLES: 2,
  PULL_PEEK_PX: 18,
  PULL_PEEK_MS: 140,
  PULL_PAUSE_MS: 200,
  PULL_POP_PX: 58,
  PULL_POP_MS: 240,
  PULL_SETTLE_MS: 80,
  PULL_RISE_PX: 52,
  PULL_RISE_MS: 660,
  PULL_HOLD_MS: 160,
  REDUCED_HOLD_MS: 700,
} as const;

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

/** 흔들기 시작에서 잰 경과(ms)에서 흔들림이 끝나는 때까지 남은 ms 다. 흔들림은 적어도 2번 오가고 한 번을 마저 오간 끝에서 선다. */
export function shakeEndDelayMs(elapsedMs: number): number {
  const elapsed = Math.max(0, elapsedMs);
  const { SHAKE_MIN_CYCLES, SHAKE_PERIOD_MS } = STAGE_MOTION;
  return Math.max(SHAKE_MIN_CYCLES, Math.ceil(elapsed / SHAKE_PERIOD_MS)) * SHAKE_PERIOD_MS - elapsed;
}

/** 막대 단계가 이어지는 ms 다. 움직임을 줄이면 올라오는 시간 없이 따로 정한 머묾(700ms)만 있다. */
export function pullDurationMs(motion: StageMotion): number {
  return motion === "reduced" ? STAGE_MOTION.REDUCED_HOLD_MS : STAGE_MOTION.PULL_RISE_MS + STAGE_MOTION.PULL_HOLD_MS;
}

/** 뽑기를 누른 때부터 결과 판이 다 펼쳐질 때까지 넘지 않을 ms 다. 앞 판 연출 합과 같은 값이다. */
export const MOTION_BUDGET_MS = 2380 as const;

/** 구간 길이를 막대 전체 길이에 대한 비율로 옮기고 넷째 자리에서 반올림한다. */
function pullOffset(ms: number): number {
  return Math.round((ms / STAGE_MOTION.PULL_RISE_MS) * 10000) / 10000;
}

const { PULL_PEEK_MS, PULL_PAUSE_MS, PULL_POP_MS, PULL_PEEK_PX, PULL_POP_PX, PULL_RISE_PX } = STAGE_MOTION;

/**
 * 막대가 살짝 나왔다 멈춘 뒤 쑥 뽑혀 조금 넘쳤다가 선 자리로 내려앉는 키프레임이다.
 * 둘째·셋째 키프레임은 위치가 같아 멈춤 구간이 키프레임에 그대로 남는다.
 */
export const STICK_PULL_KEYFRAMES: readonly Keyframe[] = [
  { offset: 0, transform: "translateY(0px)", easing: "ease-out" },
  { offset: pullOffset(PULL_PEEK_MS), transform: `translateY(-${PULL_PEEK_PX}px)`, easing: "linear" },
  { offset: pullOffset(PULL_PEEK_MS + PULL_PAUSE_MS), transform: `translateY(-${PULL_PEEK_PX}px)`, easing: "ease-out" },
  { offset: pullOffset(PULL_PEEK_MS + PULL_PAUSE_MS + PULL_POP_MS), transform: `translateY(-${PULL_POP_PX}px)`, easing: "ease-in-out" },
  { offset: 1, transform: `translateY(-${PULL_RISE_PX}px)` },
];

/** 막대 뽑힘 타이밍이다. 끝난 뒤에도 선 자리에 남는다. */
export const STICK_PULL_TIMING: Readonly<KeyframeAnimationOptions> = { duration: STAGE_MOTION.PULL_RISE_MS, fill: "forwards" };

/** 막대가 선 자리의 인라인 transform 이다. animate 를 부르지 않는 환경과 움직임 줄이기에서 쓴다. */
export const STICK_STAND_TRANSFORM = `translateY(-${STAGE_MOTION.PULL_RISE_PX}px)`;

export type StickPullPhase = "rise" | "pause";

function translateYPx(keyframe: Keyframe): number {
  const transform = typeof keyframe.transform === "string" ? keyframe.transform : "";
  const match = /translateY\(\s*(-?\d+(?:\.\d+)?)px\s*\)/.exec(transform);
  return match?.[1] === undefined ? 0 : Number(match[1]);
}

/**
 * 이웃 키프레임의 위치를 견줘 같으면 `pause`, 위로(더 음수) 가면 `rise` 로 읽는다.
 * 이어진 같은 갈래는 하나로 접고 아래로 내려서는 구간은 버린다.
 */
export function stickPullPhases(keyframes: readonly Keyframe[]): readonly StickPullPhase[] {
  const phases: StickPullPhase[] = [];
  for (let i = 0; i + 1 < keyframes.length; i += 1) {
    const from = translateYPx(keyframes[i] as Keyframe);
    const to = translateYPx(keyframes[i + 1] as Keyframe);
    const phase: StickPullPhase | null = to === from ? "pause" : to < from ? "rise" : null;
    if (phase !== null && phases.at(-1) !== phase) phases.push(phase);
  }
  return phases;
}

/** 응답이 바로 올 때 확정부터 결과 판이 다 펼쳐지기까지 계획한 ms 다. 화면 전환 몫은 들지 않는다. */
export function plannedRevealMs(): number {
  return shakeEndDelayMs(0) + pullDurationMs("full") + PAPER_UNFOLD.TOTAL_MS;
}
