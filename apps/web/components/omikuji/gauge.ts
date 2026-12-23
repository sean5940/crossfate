/**
 * 흔들기·누르고 있기 게이지 계산이다 (ADR-0035 2.6·6절). 순수 모듈이고 클라이언트 컴포넌트가 가져다 쓴다.
 */

export const SHAKE_NOISE_FLOOR = 3;
/** 흔들기 문턱의 앞 증분 값과 배수다. 문턱은 앞 값의 2배다(ADR-0047 2.2). 문턱을 다시 조정할 때는 배수만 바꾼다. */
export const SHAKE_TARGET_BASE = 300;
export const SHAKE_TARGET_FACTOR = 2;
export const SHAKE_TARGET = SHAKE_TARGET_BASE * SHAKE_TARGET_FACTOR;
export const HOLD_DURATION_MS = 1500;
export const SENSOR_SILENCE_MS = 3000;

export interface MotionSample {
  x: number | null;
  y: number | null;
  z: number | null;
  /** 값이 `accelerationIncludingGravity` 에서 왔으면 참이다. 기울기 세기만 읽고 게이지 계산(`shakeStep`)은 읽지 않는다 (ADR-0056 2.1). */
  gravity?: true;
}

/** gauge 는 0~100 */
export interface ShakeState {
  last: MotionSample | null;
  total: number;
  gauge: number;
}

export const INITIAL_SHAKE: ShakeState = { last: null, total: 0, gauge: 0 };

/**
 * 앞 표본과의 차이 크기에서 바닥값을 뺀 양수만 쌓는다. 첫 표본은 비교 기준만 정한다.
 * 세 값이 모두 null 인 표본은 센서가 값을 주지 않은 것이라 세지 않는다. 일부만 null 이면 그 축을 0 으로 본다.
 */
export function shakeStep(state: ShakeState, sample: MotionSample): ShakeState {
  if (sample.x === null && sample.y === null && sample.z === null) return state;
  const last = state.last;
  if (last === null) return { ...state, last: sample };
  const diff = Math.hypot((sample.x ?? 0) - (last.x ?? 0), (sample.y ?? 0) - (last.y ?? 0), (sample.z ?? 0) - (last.z ?? 0));
  const total = diff > SHAKE_NOISE_FLOOR ? state.total + diff - SHAKE_NOISE_FLOOR : state.total;
  return { last: sample, total, gauge: Math.min(100, Math.floor((total / SHAKE_TARGET) * 100)) };
}

/** 0~100 */
export function holdGauge(elapsedMs: number): number {
  return Math.min(100, Math.max(0, Math.floor((elapsedMs / HOLD_DURATION_MS) * 100)));
}

export type MotionSupport = "available" | "unavailable";

interface MotionHost {
  DeviceMotionEvent?: { requestPermission?: () => Promise<string> };
}

/** 움직임 센서가 없거나 손가락으로 누르는 화면이 아니면 'unavailable' 이다. */
export function motionSupport(win: Window): MotionSupport {
  const host = win as unknown as MotionHost;
  if (host.DeviceMotionEvent === undefined) return "unavailable";
  return win.matchMedia("(pointer: coarse)").matches ? "available" : "unavailable";
}

/** 브라우저에 움직임 센서 기능이 있는지다. 마우스로 보는 컴퓨터도 기능은 있어 참이다. */
export function hasMotionEvent(win: Window): boolean {
  return (win as unknown as MotionHost).DeviceMotionEvent !== undefined;
}

/**
 * click 처리기 첫 문장에서 부른다. requestPermission 이 없으면 'granted' 다.
 * iOS 는 누름 처리 안에서 부른 권한 요청만 받으므로 권한 함수를 첫 await 앞에서 부른다.
 */
export async function requestMotionPermission(win: Window): Promise<"granted" | "denied"> {
  const motion = (win as unknown as MotionHost).DeviceMotionEvent;
  if (typeof motion?.requestPermission !== "function") return "granted";
  try {
    return (await motion.requestPermission()) === "granted" ? "granted" : "denied";
  } catch {
    return "denied";
  }
}
