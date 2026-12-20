/**
 * 막대가 나오는 순간과 번호가 보이는 순간에 소리를 맞춘다 (ADR-0069 6절).
 *
 * 지금은 스텁이다. 소리를 예약하지 않고 타입 기본값을 돌려준다. 실제 예약은 뒤 task 가 채운다.
 * 표지 이름(`SYNC_MARKS`)은 ADR 값 그대로다. 인수 시험이 `performance.mark` 이름으로 본다.
 */

import type { BoxFlipTimeline } from "./box-3d/scene";

export interface SyncedCues {
  clickAudibleAt: number;
  openAudibleAt: number;
  late: boolean;
}

export const SYNC_MARKS = {
  stickExit: "omikuji:stick-exit",
  numberShown: "omikuji:number-shown",
  clickAudible: "omikuji:click-audible",
  openAudible: "omikuji:open-audible",
  late: "omikuji:sync-late",
} as const;

/**
 * 스피커에서 실제로 소리가 나기까지 걸리는 시간(초)이다.
 * 뒤 task 에서 outputLatency → baseLatency → 0 순서로 고른다. 스텁은 0 이다.
 */
export function effectiveOutputLatency(_ctx: AudioContext): number {
  return 0;
}

/** 스텁: 소리를 예약하지 않는다. */
export function scheduleSyncedCues(_ctx: AudioContext, _timeline: BoxFlipTimeline, _now?: () => number): SyncedCues {
  return { clickAudibleAt: 0, openAudibleAt: 0, late: false };
}
