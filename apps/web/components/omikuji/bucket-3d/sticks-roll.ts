/**
 * 3D 산통 속 막대 일곱의 자세를 계산하는 순수 모듈이다 (ADR-0057 2.5·6절). three 를 부르지 않는다.
 * 값은 DESIGN.md motion.sticks-roll 을 옮긴 것이다.
 *
 * 지금은 상수만 실제 값이다. 함수는 스텁이고 TASK-1 이 채운다.
 */

import { OMIKUJI_GRADES, type OmikujiGrade } from "@/server/omikuji/grades";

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

/** 흔들기 한 주기(ms)다. STAGE_MOTION.SHAKE_PERIOD_MS 와 같은 값이다. */
const SHAKE_PERIOD_MS = 280;

/** 통 기울기 반대쪽으로 LAG_RATIO[index] 배 눕는다. 기운 만큼 조금 들썩이고 FLIP_BOUNCE_MAX_PX 를 넘지 않는다. */
export function liveStickPose(index: number, bucketTiltDeg: number): StickPose {
  const ratio = STICKS_ROLL.LAG_RATIO[((index % STICK_COUNT) + STICK_COUNT) % STICK_COUNT] ?? 0.6;
  if (bucketTiltDeg === 0) return { leanDeg: 0, liftPx: 0 };
  const leanDeg = -bucketTiltDeg * ratio;
  const liftPx = Math.min(STICKS_ROLL.FLIP_BOUNCE_MAX_PX, (Math.abs(bucketTiltDeg) / 14) * STICKS_ROLL.FLIP_BOUNCE_MAX_PX * ratio);
  return { leanDeg, liftPx };
}

/** 280ms 주기, 막대마다 다른 위상이다. leanDeg 는 -12~16, liftPx 는 0~14 안이다. */
export function shakeStickPose(index: number, elapsedMs: number): StickPose {
  const phase = (index / STICK_COUNT) * Math.PI * 2;
  const angle = (Math.max(elapsedMs, 0) / SHAKE_PERIOD_MS) * Math.PI * 2 + phase;
  const min = STICKS_ROLL.SHAKE_LEAN_MIN_DEG;
  const max = STICKS_ROLL.SHAKE_LEAN_MAX_DEG;
  const leanDeg = min + ((Math.sin(angle) + 1) / 2) * (max - min);
  const liftPx = ((1 - Math.cos(angle * 2)) / 2) * STICKS_ROLL.SHAKE_JUMP_MAX_PX;
  return { leanDeg, liftPx };
}

/** OMIKUJI_GRADES 안 순번(0~6)이다. */
export function pulledStickIndex(grade: OmikujiGrade): number {
  return Math.max(OMIKUJI_GRADES.indexOf(grade), 0);
}

/** STICK_PULL_KEYFRAMES 의 (시각 ms, 위로 간 px) 마디다. 살짝 뽑힘 → 멈춤 → 튀어오름 → 내려앉음. */
const PULL_POINTS: readonly (readonly [number, number])[] = [
  [0, 0],
  [140, 18],
  [340, 18],
  [580, 58],
  [660, 52],
];

/** STICK_PULL_KEYFRAMES 를 시각에 따라 보간한 위로 간 거리(px)다. 0→0, 660 이상→52. */
export function stickPullOffsetPx(elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  for (let i = 1; i < PULL_POINTS.length; i += 1) {
    const [t1, v1] = PULL_POINTS[i] ?? [0, 0];
    const [t0, v0] = PULL_POINTS[i - 1] ?? [0, 0];
    if (elapsedMs <= t1) return v0 + ((elapsedMs - t0) / (t1 - t0)) * (v1 - v0);
  }
  return PULL_POINTS[PULL_POINTS.length - 1]?.[1] ?? 0;
}
