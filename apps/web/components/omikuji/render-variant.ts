/**
 * 산통을 3D 장면(three)으로 그릴지 SVG 로 그릴지 정하는 순수 모듈이다 (ADR-0057 2.2·2.3·6절).
 * 저장소·난수·시각은 인자로 받는다. three 를 부르지 않는다.
 *
 * 지금은 상수와 타입만 실제 값이다. 함수는 시그니처만 맞춘 스텁이고 TASK-1 이 채운다.
 */

import type { DrawStage } from "./draw-stage";

export const OMIKUJI_RENDERS = ["webgl", "fallback", "svg_control", "svg_only"] as const;

export type OmikujiRender = (typeof OMIKUJI_RENDERS)[number];

/** 슬롯 `data-render` 값이다. 판을 정하기 전에는 pending 이다. */
export type SlotRender = "pending" | OmikujiRender;

export type RenderArm = "webgl" | "svg_control";

/** 배정을 남기는 sessionStorage 키다. 쿠키·localStorage 에는 남기지 않는다. */
export const RENDER_ARM_KEY = "omikuji:render-arm" as const;

export const RENDER_LIMITS = {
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

export function renderEligibility(env: { reducedMotion: boolean; online: boolean; webgl2: boolean }): "eligible" | "svg_only" {
  void env;
  return "svg_only";
}

/**
 * 저장된 값이 RenderArm 이면 그대로 낸다. 없거나 틀리면 `random() < 0.5 ? 'webgl' : 'svg_control'` 을 적고 낸다.
 * 읽기·쓰기 예외면 null(→ svg_only)이다.
 */
export function pickRenderArm(storage: Storage | null | undefined, random: () => number): RenderArm | null {
  void storage;
  void random;
  return null;
}

export type FallbackReason = "load_error" | "timeout" | "slow" | "context_lost";

export type RenderEvent =
  | { type: "svg_only" }
  | { type: "assigned"; arm: RenderArm }
  | { type: "scene_ready"; canHandover: boolean }
  | { type: "handover_allowed" }
  | { type: "fail"; reason: FallbackReason }
  | { type: "draw_confirmed" }
  | { type: "leave" }
  | { type: "freeze" };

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
export function renderStep(state: RenderState, event: RenderEvent): { state: RenderState; emit: OmikujiRender | null; stopLoading: boolean } {
  void event;
  return { state, emit: null, stopLoading: false };
}

/** stage 가 idle 이고 게이지가 0 이며 누르고 있지 않을 때만 참이다. */
export function canHandover(s: { stage: DrawStage; gauge: number; holding: boolean }): boolean {
  void s;
  return false;
}

/** (n−1) / (마지막 − 처음) × 1000 이다. 두 개 미만이면 0 이다. */
export function meanFps(frameTimesMs: readonly number[]): number {
  void frameTimesMs;
  return 0;
}

/** nowMs − windowMs 안의 시각만 본다. 창이 덜 찼으면 false 다. */
export function isSlow(frameTimesMs: readonly number[], nowMs: number, windowMs: number, minFps: number): boolean {
  void frameTimesMs;
  void nowMs;
  void windowMs;
  void minFps;
  return false;
}
