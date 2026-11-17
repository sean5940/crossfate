/**
 * 흔들기·누르고 있기 게이지 계산이다 (ADR-0035 6절). 순수 모듈이고 클라이언트 컴포넌트가 가져다 쓴다.
 *
 * 함수 넷은 TASK-2 가 채운다. 지금은 타입이 허용하는 중립값을 돌려준다.
 */

export const SHAKE_NOISE_FLOOR = 3;
export const SHAKE_TARGET = 300;
export const HOLD_DURATION_MS = 1500;
export const SENSOR_SILENCE_MS = 3000;

export interface MotionSample {
  x: number | null;
  y: number | null;
  z: number | null;
}

/** gauge 는 0~100 */
export interface ShakeState {
  last: MotionSample | null;
  total: number;
  gauge: number;
}

export const INITIAL_SHAKE: ShakeState = { last: null, total: 0, gauge: 0 };

export function shakeStep(state: ShakeState, sample: MotionSample): ShakeState {
  void sample;
  return state;
}

/** 0~100 */
export function holdGauge(elapsedMs: number): number {
  void elapsedMs;
  return 0;
}

export type MotionSupport = "available" | "unavailable";

export function motionSupport(win: Window): MotionSupport {
  void win;
  return "unavailable";
}

/** click 처리기 첫 문장에서 부른다. requestPermission 이 없으면 'granted' 다. */
export async function requestMotionPermission(win: Window): Promise<"granted" | "denied"> {
  void win;
  return "granted";
}
