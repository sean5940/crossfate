/**
 * 흔드는 동안 산통이 따라 기우는 각도를 센서 표본에서 계산한다 (ADR-0056 2.1·2.2·6절). 순수 모듈이다.
 *
 * 상수 `TILT_MOTION` 은 DESIGN.md motion.bucket-tilt-live·bucket-shake 를 옮긴 값이다.
 * 세기·각도는 부르는 쪽의 지역 변수와 최근 각도 기록에만 둔다. 상태 저장소·요청·이벤트·`data-*` 에 쓰지 않는다.
 */

import type { MotionSample } from "./gauge";

export const TILT_MOTION = {
  STRENGTH_FLOOR: 2,
  STRENGTH_CEIL: 18,
  GRAVITY: 9.81,
  TILT_MIN_DEG: 3,
  TILT_RANGE_DEG: 11,
  FOLLOW_MS: 120,
  REST_AFTER_MS: 300,
  REST_MS: 200,
  CARRY_WINDOW_MS: 500,
  CARRY_MIN_DEG: 6,
  CARRY_MAX_DEG: 14,
  HOLD_SHAKE_DEG: 8,
  PIVOT: "50% 92%",
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * 표본의 흔들림 크기(m/s²)다. 중력을 뺀 가속도면 세 축 길이 그대로이고
 * 중력 포함 표본이면 그 길이에서 중력을 뺀 절댓값이다. 값이 하나도 없으면 0 이다.
 */
export function shakeMagnitude(sample: MotionSample): number {
  if (sample.x === null && sample.y === null && sample.z === null) return 0;
  const length = Math.hypot(sample.x ?? 0, sample.y ?? 0, sample.z ?? 0);
  return sample.gravity === true ? Math.abs(length - TILT_MOTION.GRAVITY) : length;
}

/** 흔들림 크기를 0~1 세기로 옮긴다. 크기 2 이하면 0, 18 이상이면 1 이다. */
export function shakeStrength(sample: MotionSample): number {
  const { STRENGTH_FLOOR, STRENGTH_CEIL } = TILT_MOTION;
  return clamp((shakeMagnitude(sample) - STRENGTH_FLOOR) / (STRENGTH_CEIL - STRENGTH_FLOOR), 0, 1);
}

/**
 * 지금 표본에서 산통이 기울 각도다. 크기는 3°~14° 이고 세게 흔들수록 크다.
 * 방향은 x 의 부호를 따르고 x 가 0 이면 앞 각도 반대쪽(앞 각도도 0 이면 +)이다.
 */
export function liveTiltDeg(sample: MotionSample, prevDeg: number): number {
  const size = TILT_MOTION.TILT_MIN_DEG + TILT_MOTION.TILT_RANGE_DEG * shakeStrength(sample);
  const x = sample.x ?? 0;
  const sign = x !== 0 ? Math.sign(x) : prevDeg > 0 ? -1 : 1;
  return sign * size;
}

/** 마지막으로 흔든 때에서 `REST_AFTER_MS` 가 지나 산통을 세울 때인지 낸다. 흔든 적이 없으면 거짓이다. */
export function restDue(lastActiveAtMs: number | null, nowMs: number): boolean {
  return lastActiveAtMs !== null && nowMs - lastActiveAtMs >= TILT_MOTION.REST_AFTER_MS;
}

export interface TiltHistory {
  push(atMs: number, deg: number): void;
  peakWithin(nowMs: number): number | null;
}

/** 최근 각도 기록이다. `CARRY_WINDOW_MS` 창 안 각도 절댓값 최대를 내고 창 밖 기록은 버린다. */
export function createTiltHistory(): TiltHistory {
  let entries: { atMs: number; abs: number }[] = [];
  const drop = (nowMs: number) => {
    entries = entries.filter((entry) => nowMs - entry.atMs <= TILT_MOTION.CARRY_WINDOW_MS);
  };
  return {
    push(atMs, deg) {
      entries.push({ atMs, abs: Math.abs(deg) });
      drop(atMs);
    },
    peakWithin(nowMs) {
      drop(nowMs);
      return entries.length === 0 ? null : Math.max(...entries.map((entry) => entry.abs));
    },
  };
}

/** 뽑기를 확정할 때 흔들림 각도다. 흔들어 뽑았고 기록이 있으면 6°~14° 로 자른 최근 최대 각도이고 그 밖은 8° 다. */
export function confirmShakeAngleDeg(input: "shake" | "alt", peakAbsDeg: number | null): number {
  if (input !== "shake" || peakAbsDeg === null) return TILT_MOTION.HOLD_SHAKE_DEG;
  return clamp(peakAbsDeg, TILT_MOTION.CARRY_MIN_DEG, TILT_MOTION.CARRY_MAX_DEG);
}
