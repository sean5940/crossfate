/**
 * 흔드는 동안 산통이 따라 기우는 각도를 센서 표본에서 계산한다 (ADR-0056 2.1·6절). 순수 모듈이다.
 *
 * 상수 `TILT_MOTION` 은 DESIGN.md motion.bucket-tilt-live·bucket-shake 를 옮긴 값이다.
 * 함수 몸체는 아직 스텁이다. 인수 시험이 import 오류가 아니라 단언으로 red 가 되게 꼴만 둔다. 몸체는 뒤 task 가 채운다.
 */

import type { MotionSample } from "./gauge";
import { STAGE_MOTION } from "./draw-stage";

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

/** 표본의 흔들림 크기다. 스텁이라 늘 0 을 낸다. */
export function shakeMagnitude(sample: MotionSample): number {
  void sample;
  return 0;
}

/** 흔들림 크기를 0~1 세기로 옮긴다. 스텁이라 늘 0 을 낸다. */
export function shakeStrength(sample: MotionSample): number {
  void sample;
  return 0;
}

/** 지금 표본에서 산통이 기울 각도다. 스텁이라 늘 0 을 낸다. */
export function liveTiltDeg(sample: MotionSample, prevDeg: number): number {
  void sample;
  void prevDeg;
  return 0;
}

/** 흔들기를 멈춘 지 오래돼 산통을 세울 때인지 낸다. 스텁이라 늘 거짓이다. */
export function restDue(lastActiveAtMs: number | null, nowMs: number): boolean {
  void lastActiveAtMs;
  void nowMs;
  return false;
}

export interface TiltHistory {
  push(atMs: number, deg: number): void;
  peakWithin(nowMs: number): number | null;
}

/** 최근 각도 기록이다. 스텁이라 `push` 는 아무것도 하지 않고 `peakWithin` 은 null 이다. */
export function createTiltHistory(): TiltHistory {
  return {
    push() {},
    peakWithin() {
      return null;
    },
  };
}

/** 뽑기를 확정할 때 흔들림 각도다. 스텁이라 늘 앞 판 각도(`STAGE_MOTION.SHAKE_ANGLE_DEG`)를 낸다. */
export function confirmShakeAngleDeg(input: "shake" | "alt", peakAbsDeg: number | null): number {
  void input;
  void peakAbsDeg;
  return STAGE_MOTION.SHAKE_ANGLE_DEG;
}
