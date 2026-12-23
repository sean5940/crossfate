/**
 * 상자를 3D 장면으로 그릴지 SVG 로 그릴지 정하는 순수 모듈이다 (ADR-0069 2.1·6절).
 * 시각은 입력으로 받는다. three·Rapier 를 부르지 않는다.
 *
 * 받을 수 있는 기기는 모두 상자 장면을 받는다. A/B 배정은 없다.
 * 불러오기 실패·Rapier 초기화 실패·GLB 실패(`load_error`), 시간 한도(`timeout`), 프레임 하한(`low_fps`),
 * 문맥 잃음(`context_lost`)은 모두 같은 처리다: SVG 상자로 바꾸고 `fallback` 을 한 번 낸다.
 */

/** ADR-0069 6절의 판 이름 셋이다. */
export const OMIKUJI_RENDERS = ["webgl", "fallback", "svg_only"] as const;

export type OmikujiRender = (typeof OMIKUJI_RENDERS)[number];

/** 슬롯 `data-render` 값이다. 판을 정하기 전에는 pending 이다. */
export type SlotRender = "pending" | OmikujiRender;

export const RENDER_LIMITS = {
  /** `import('./scene')` 시작부터 첫 프레임까지(Rapier 초기화·GLB 포함) */
  loadTimeoutMs: 6000,
  /** 첫 프레임 뒤 준비 구간 */
  warmupMs: 600,
  warmupFps: 24,
  /** 그린 뒤 프레임을 재는 창 */
  runningWindowMs: 2000,
  runningFps: 20,
} as const;

/**
 * 그린 뒤 두 프레임 사이가 이보다 길면 탭이 숨었다 돌아온 것으로 보고 창을 새로 연다.
 * 숨은 탭은 rAF 가 멈추므로 프레임 하한으로 세지 않는다.
 */
const RESUME_GAP_MS = 1000;

/** 움직임 줄이기·오프라인·WebGL2 없음 가운데 하나라도 맞으면 svg_only 다. 아니면 webgl 이다(ADR-0069 6절). */
export function renderEligibility(env: { webgl2: boolean; reducedMotion: boolean; online: boolean }): "webgl" | "svg_only" {
  return !env.reducedMotion && env.online && env.webgl2 ? "webgl" : "svg_only";
}

/** ADR-0069 6절. 모듈·Rapier·GLB 실패는 모두 `load_error` 다. */
export type FallbackReason = "load_error" | "timeout" | "low_fps" | "context_lost";

/**
 * `renderStep` 의 입력이다.
 * - ineligible: 받을 수 없는 기기다. 장면을 불러오지 않는다.
 * - start: 장면 불러오기를 시작한 시각이다.
 * - frame: 장면이 한 프레임을 그린 시각이다(rAF 시각, ms).
 * - tick: 프레임이 없어도 시간 한도를 보려고 넣는 시각이다.
 * - fail: 불러오기 실패나 문맥 잃음이다.
 * - draw_confirmed: 장면이 준비되기 전에 발급이 확정됐다. SVG 로 이어 간다.
 * - freeze: 결과로 넘어간다. 그 뒤로는 판을 바꾸지 않는다.
 */
export type RenderInput =
  | { type: "ineligible" }
  | { type: "start"; at: number }
  | { type: "frame"; at: number }
  | { type: "tick"; at: number }
  | { type: "fail"; reason: FallbackReason }
  | { type: "draw_confirmed" }
  | { type: "freeze" };

export interface RenderState {
  readonly render: SlotRender;
  readonly startedAt: number | null;
  readonly firstFrameAt: number | null;
  /** 준비 구간이면 첫 프레임부터, 그린 뒤면 창 안의 프레임 시각이다. */
  readonly frames: readonly number[];
  /** 그린 뒤 창을 연 시각이다. */
  readonly runningSince: number | null;
  readonly frozen: boolean;
}

export interface RenderStepResult {
  state: RenderState;
  /** `omikuji_render` 로 보낼 판이다. 없으면 null 이다. */
  emit: OmikujiRender | null;
  /** 물러섰으면 그 원인이다. 이때 `omikuji_fallback` 을 한 번 보낸다. */
  fallback: FallbackReason | null;
}

export function initialRenderState(): RenderState {
  return { render: "pending", startedAt: null, firstFrameAt: null, frames: [], runningSince: null, frozen: false };
}

/** (n−1) / (마지막 − 처음) × 1000 이다. 두 개 미만이면 0 이다. */
export function meanFps(frameTimesMs: readonly number[]): number {
  const first = frameTimesMs[0];
  const last = frameTimesMs[frameTimesMs.length - 1];
  if (frameTimesMs.length < 2 || first === undefined || last === undefined || last <= first) return 0;
  return ((frameTimesMs.length - 1) / (last - first)) * 1000;
}

function fallBack(state: RenderState, reason: FallbackReason): RenderStepResult {
  return { state: { ...state, render: "fallback", frames: [] }, emit: "fallback", fallback: reason };
}

function stay(state: RenderState): RenderStepResult {
  return { state, emit: null, fallback: null };
}

function pendingStep(state: RenderState, input: RenderInput): RenderStepResult {
  if (input.type === "ineligible") {
    // 정지 그림 판은 받을 수 없는 기기에서도 `fallback` 으로 잰다. 물러선 것이 아니라 `omikuji_fallback` 은 내지 않는다.
    return state.startedAt === null ? { state: { ...state, render: "fallback" }, emit: "fallback", fallback: null } : stay(state);
  }
  if (input.type === "start") return state.startedAt === null ? stay({ ...state, startedAt: input.at }) : stay(state);
  if (state.startedAt === null) return stay(state);
  if (input.type === "fail") return fallBack(state, input.reason);
  if (input.type === "draw_confirmed") return fallBack(state, "timeout");

  const at = input.type === "frame" || input.type === "tick" ? input.at : null;
  if (at === null) return stay(state);
  if (state.firstFrameAt === null) {
    if (at - state.startedAt > RENDER_LIMITS.loadTimeoutMs) return fallBack(state, "timeout");
    if (input.type === "tick") return stay(state);
    return stay({ ...state, firstFrameAt: at, frames: [at] });
  }

  const frames = input.type === "frame" ? [...state.frames, at] : state.frames;
  if (at - state.firstFrameAt < RENDER_LIMITS.warmupMs) return stay({ ...state, frames });
  // 준비 구간이 끝났다. 프레임이 멈췄으면 마지막 프레임 대신 지금 시각까지로 잰다.
  const measured = input.type === "tick" ? [...frames, at] : frames;
  const fps = input.type === "tick" ? (frames.length / (at - state.firstFrameAt)) * 1000 : meanFps(measured);
  if (fps < RENDER_LIMITS.warmupFps - 1e-9) return fallBack(state, "low_fps");
  return { state: { ...state, render: "webgl", frames: [at], runningSince: at }, emit: "webgl", fallback: null };
}

function runningStep(state: RenderState, input: RenderInput): RenderStepResult {
  if (input.type === "fail") return fallBack(state, input.reason);
  if (input.type !== "frame") return stay(state);
  const at = input.at;
  const last = state.frames[state.frames.length - 1];
  if (last !== undefined && at - last > RESUME_GAP_MS) return stay({ ...state, frames: [at], runningSince: at });
  const from = at - RENDER_LIMITS.runningWindowMs;
  const frames = [...state.frames.filter((t) => t >= from), at];
  const since = state.runningSince ?? at;
  if (at - since < RENDER_LIMITS.runningWindowMs) return stay({ ...state, frames });
  // 창 안 프레임 간격 수를 창 길이로 나눈 값이다. 하한 그대로는 느리지 않다.
  const fps = ((frames.length - 1) / RENDER_LIMITS.runningWindowMs) * 1000;
  if (fps < RENDER_LIMITS.runningFps - 1e-9) return fallBack(state, "low_fps");
  return stay({ ...state, frames });
}

/** 판 상태를 한 걸음 옮긴다. fallback·svg_only 는 끝 상태라 어떤 입력에도 그대로다. */
export function renderStep(state: RenderState, input: RenderInput): RenderStepResult {
  if (state.frozen) return stay(state);
  if (input.type === "freeze") return stay({ ...state, frozen: true });
  if (state.render === "pending") return pendingStep(state, input);
  if (state.render === "webgl") return runningStep(state, input);
  return stay(state);
}
