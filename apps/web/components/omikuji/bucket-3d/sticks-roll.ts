/**
 * 3D 산통 속 막대 일곱의 자세를 계산하는 순수 모듈이다 (ADR-0057 2.5·6절). three 를 부르지 않는다.
 * 값은 DESIGN.md motion.sticks-roll 을 옮긴 것이다.
 *
 * 지금은 상수만 실제 값이다. 함수는 스텁이고 TASK-1 이 채운다.
 */

import type { OmikujiGrade } from "@/server/omikuji/grades";

export const STICK_COUNT = 7 as const;

export const STICKS_ROLL = {
  /** 막대마다 0.4~0.8 안 고정값이다. 통 기울기 반대쪽으로 이 배수만큼 눕는다. */
  LAG_RATIO: [0.55, 0.7, 0.45, 0.6, 0.8, 0.5, 0.65] as readonly [number, number, number, number, number, number, number],
  FOLLOW_MS: 120,
  FLIP_BOUNCE_MAX_PX: 6,
  SHAKE_LEAN_MIN_DEG: -12,
  SHAKE_LEAN_MAX_DEG: 16,
  SHAKE_JUMP_MAX_PX: 14,
  SETTLE_MS: 140,
} as const;

export interface StickPose {
  leanDeg: number;
  liftPx: number;
}

/** 통 기울기 반대쪽으로 LAG_RATIO[index] 배 눕는다. */
export function liveStickPose(index: number, bucketTiltDeg: number): StickPose {
  void index;
  void bucketTiltDeg;
  return { leanDeg: 0, liftPx: 0 };
}

/** 280ms 주기, 막대마다 다른 위상이다. leanDeg 는 -12~16, liftPx 는 0~14 안이다. */
export function shakeStickPose(index: number, elapsedMs: number): StickPose {
  void index;
  void elapsedMs;
  return { leanDeg: 0, liftPx: 0 };
}

/** OMIKUJI_GRADES 안 순번(0~6)이다. */
export function pulledStickIndex(grade: OmikujiGrade): number {
  void grade;
  return 0;
}

/** STICK_PULL_KEYFRAMES 를 시각에 따라 보간한 위로 간 거리(px)다. 0→0, 660 이상→52. */
export function stickPullOffsetPx(elapsedMs: number): number {
  void elapsedMs;
  return 0;
}
