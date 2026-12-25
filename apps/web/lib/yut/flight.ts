/** 던진 가락이 떴다가 떨어지는 동안의 모습이다. 결과는 누르는 순간 정해져 있고 여기서는 그 모습까지 가는 길만 그린다. */
import type { Layout } from "./poses";
import type { Sticks } from "./throw";

export const FLIGHT_MS = 720;

/** 멍석에 놓인 한 벌이다. */
export interface Rest {
  layout: Layout;
  up: Sticks;
}

export interface Placed {
  x: number;
  y: number;
  angle: number;
  /** 바닥에서 뜬 정도다. 0 이 바닥이다. */
  lift: number;
  /** 굴러서 옆이 보이는 만큼 좁아진 굵기다. 1 이 다 보이는 모습이다. */
  girth: number;
  belly: boolean;
}

/** 가락마다 조금씩 늦게 뜬다. */
const LATE = 0.05;
/** 이만큼에서 바닥에 닿고 남은 동안 한 번 튄다. */
const TOUCH = 0.84;
const HOP = 0.1;

export function restPlaces({ layout, up }: Rest): readonly Placed[] {
  return layout.map(({ x, y, angle }, index) => ({ x, y, angle, lift: 0, girth: 1, belly: up[index] ?? false }));
}

export function flightPlaces(from: Rest, to: Rest, progress: number): readonly Placed[] {
  if (progress >= 1) return restPlaces(to);
  const starts = restPlaces(from);
  return restPlaces(to).map((end, index) => {
    const start = starts[index] ?? end;
    const t = Math.min(1, Math.max(0, (progress - index * LATE) / (1 - 3 * LATE)));
    const air = Math.min(1, t / TOUCH);
    const slide = 1 - (1 - air) ** 2;
    // 면이 바뀌면 홀수 번, 그대로면 짝수 번 뒤집힌다.
    const halfTurns = (start.belly === end.belly ? 2 : 3) + (index % 2) * 2;
    const roll = Math.cos(air * halfTurns * Math.PI);
    const spin = index % 2 === 0 ? 360 : -360;
    return {
      x: start.x + (end.x - start.x) * slide,
      y: start.y + (end.y - start.y) * slide,
      angle: start.angle + (end.angle + spin - start.angle) * slide,
      lift: air < 1 ? Math.sin(air * Math.PI) : HOP * Math.sin(((t - TOUCH) / (1 - TOUCH)) * Math.PI),
      girth: 0.5 + 0.5 * Math.abs(roll),
      belly: roll >= 0 ? start.belly : !start.belly,
    };
  });
}
