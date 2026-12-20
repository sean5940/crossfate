/**
 * 산통을 3D 장면(three)으로 그릴지 SVG 로 그릴지 정하는 순수 모듈이다 (ADR-0057 2.2·2.3·6절, ADR-0069 6절).
 * 저장소·난수·시각은 인자로 받는다. three 를 부르지 않는다.
 *
 * ADR-0069 의 새 이름(`OMIKUJI_RENDERS` 세 값·`RENDER_LIMITS` 의 camelCase 키·`FallbackReason`)을 먼저 둔다.
 * 지금 화면(원통 장면·A/B 배정)은 `LEGACY_OMIKUJI_RENDERS` 네 값과 대문자 한도 키를 그대로 쓴다.
 * 옛 이름을 걷는 일은 TASK-2 가 한다.
 */

import type { DrawStage } from "./draw-stage";

/** ADR-0069 6절의 판 이름 셋이다. A/B 대조군(`svg_control`)이 없다. */
export const OMIKUJI_RENDERS = ["webgl", "fallback", "svg_only"] as const;

export type OmikujiRender = (typeof OMIKUJI_RENDERS)[number];

/** 지금 화면과 분석 이벤트가 쓰는 ADR-0057 의 판 이름 넷이다. TASK-2 가 걷는다. */
export const LEGACY_OMIKUJI_RENDERS = ["webgl", "fallback", "svg_control", "svg_only"] as const;

export type LegacyOmikujiRender = (typeof LEGACY_OMIKUJI_RENDERS)[number];

/** 슬롯 `data-render` 값이다. 판을 정하기 전에는 pending 이다. */
export type SlotRender = "pending" | LegacyOmikujiRender;

export type RenderArm = "webgl" | "svg_control";

/** 배정을 남기는 sessionStorage 키다. 쿠키·localStorage 에는 남기지 않는다. */
export const RENDER_ARM_KEY = "omikuji:render-arm" as const;

export const RENDER_LIMITS = {
  /** ADR-0069 6절: 상자 장면 불러오기 한도 */
  loadTimeoutMs: 6000,
  warmupMs: 600,
  warmupFps: 24,
  runningWindowMs: 2000,
  runningFps: 20,
  /** 아래는 지금 원통 장면이 쓰는 ADR-0057 값이다. TASK-2 가 걷는다. */
  /** 배정부터 scene_ready 까지 */
  LOAD_TIMEOUT_MS: 4000,
  /** 넘겨받기 전 준비 구간 */
  WARMUP_MS: 600,
  WARMUP_MIN_FPS: 24,
  /** 넘겨받은 뒤 움직이는 동안 */
  RUNNING_WINDOW_MS: 2000,
  RUNNING_MIN_FPS: 20,
  MAX_PIXEL_RATIO: 2,
  /** DESIGN.md motion.bucket-3d-handover */
  HANDOVER_MS: 200,
} as const;

/** 움직임 줄이기·오프라인·WebGL2 없음 가운데 하나라도 맞으면 svg_only 다. 아니면 webgl 이다(ADR-0069 6절). */
export function renderEligibility(env: { webgl2: boolean; reducedMotion: boolean; online: boolean }): "webgl" | "svg_only" {
  return !env.reducedMotion && env.online && env.webgl2 ? "webgl" : "svg_only";
}

function isRenderArm(value: unknown): value is RenderArm {
  return value === "webgl" || value === "svg_control";
}

/**
 * 저장된 값이 RenderArm 이면 그대로 낸다. 없거나 틀리면 `random() < 0.5 ? 'webgl' : 'svg_control'` 을 적고 낸다.
 * 읽기·쓰기 예외면 null(→ svg_only)이다.
 */
export function pickRenderArm(storage: Storage | null | undefined, random: () => number): RenderArm | null {
  if (storage === null || storage === undefined) return null;
  try {
    const stored = storage.getItem(RENDER_ARM_KEY);
    if (isRenderArm(stored)) return stored;
    const arm: RenderArm = random() < 0.5 ? "webgl" : "svg_control";
    storage.setItem(RENDER_ARM_KEY, arm);
    return arm;
  } catch {
    return null;
  }
}

/** ADR-0069 6절. ADR-0057 의 "slow" 는 "low_fps" 로 이름을 바꿨다. */
export type FallbackReason = "load_error" | "timeout" | "low_fps" | "context_lost";

export type RenderEvent =
  | { type: "svg_only" }
  | { type: "assigned"; arm: RenderArm }
  | { type: "scene_ready"; canHandover: boolean }
  | { type: "handover_allowed" }
  | { type: "fail"; reason: FallbackReason }
  | { type: "draw_confirmed" }
  | { type: "leave" }
  | { type: "freeze" };

/** ADR-0069 6절 `renderStep` 의 입력 이름이다. 지금은 `RenderEvent` 와 같다. */
export type RenderInput = RenderEvent;

export interface RenderState {
  readonly render: SlotRender;
  readonly arm: RenderArm | null;
  readonly sceneReady: boolean;
  readonly frozen: boolean;
}

export function initialRenderState(): RenderState {
  return { render: "pending", arm: null, sceneReady: false, frozen: false };
}

/** 2.3 표 그대로다. 표에 없는 조합은 상태 그대로·emit null·stopLoading false 다. */
export function renderStep(state: RenderState, event: RenderEvent): { state: RenderState; emit: LegacyOmikujiRender | null; stopLoading: boolean } {
  const stay = { state, emit: null, stopLoading: false };
  if (state.frozen) return stay;
  if (event.type === "freeze") {
    return state.render === "pending" || state.render === "webgl" ? { state: { ...state, frozen: true }, emit: null, stopLoading: false } : stay;
  }
  if (state.render === "pending" && state.arm === null) {
    if (event.type === "svg_only") return { state: { ...state, render: "svg_only" }, emit: "svg_only", stopLoading: false };
    if (event.type === "assigned") {
      if (event.arm === "svg_control") return { state: { ...state, render: "svg_control", arm: "svg_control" }, emit: "svg_control", stopLoading: false };
      return { state: { ...state, arm: "webgl" }, emit: null, stopLoading: false };
    }
    return stay;
  }
  if (state.render === "pending" && state.arm === "webgl") {
    if (event.type === "fail" || event.type === "draw_confirmed" || event.type === "leave") {
      return { state: { ...state, render: "fallback" }, emit: "fallback", stopLoading: true };
    }
    if (!state.sceneReady && event.type === "scene_ready") {
      return event.canHandover
        ? { state: { ...state, render: "webgl", sceneReady: true }, emit: "webgl", stopLoading: false }
        : { state: { ...state, sceneReady: true }, emit: null, stopLoading: false };
    }
    if (state.sceneReady && event.type === "handover_allowed") return { state: { ...state, render: "webgl" }, emit: "webgl", stopLoading: false };
    return stay;
  }
  if (state.render === "webgl" && event.type === "fail") return { state: { ...state, render: "fallback" }, emit: "fallback", stopLoading: false };
  return stay;
}

/** stage 가 idle 이고 게이지가 0 이며 누르고 있지 않을 때만 참이다. */
export function canHandover(s: { stage: DrawStage; gauge: number; holding: boolean }): boolean {
  return s.stage === "idle" && s.gauge === 0 && !s.holding;
}

/** (n−1) / (마지막 − 처음) × 1000 이다. 두 개 미만이면 0 이다. */
export function meanFps(frameTimesMs: readonly number[]): number {
  const first = frameTimesMs[0];
  const last = frameTimesMs[frameTimesMs.length - 1];
  if (frameTimesMs.length < 2 || first === undefined || last === undefined || last <= first) return 0;
  return ((frameTimesMs.length - 1) / (last - first)) * 1000;
}

/** nowMs − windowMs 안의 시각만 본다. 창이 덜 찼으면 false 다. */
export function isSlow(frameTimesMs: readonly number[], nowMs: number, windowMs: number, minFps: number): boolean {
  const first = frameTimesMs[0];
  if (first === undefined || nowMs - first < windowMs) return false;
  const from = nowMs - windowMs;
  const inWindow = frameTimesMs.filter((t) => t >= from && t <= nowMs);
  // 창 안 프레임 간격 수를 창 길이로 나눈 값이다. 하한 그대로는 느리지 않다.
  const fps = (Math.max(inWindow.length - 1, 0) / windowMs) * 1000;
  return fps < minFps - 1e-9;
}
