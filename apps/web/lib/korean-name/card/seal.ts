/** 이름의 한자 두 글자를 새긴 붉은 도장이다. 장식이고 등록된 도장이 아니다. */
import type { KrColorToken } from "@/lib/design/kr-tokens";

import { dice, fill, glyphAt, group, loop, type Point } from "./paint";

export interface SealSpec {
  x: number;
  y: number;
  /** 도장의 폭이다. 글자를 위아래로 놓아 높이는 두 배에 가깝다. */
  width: number;
  /** 한자 두 글자의 윤곽선이다. */
  strokes: readonly string[];
  seed: number;
  color?: KrColorToken;
  /** 글자가 파인 자리에 비치는 바탕색이다. */
  ground: KrColorToken;
}

const RATIO = 1.86;

export const sealHeight = (width: number): number => width * RATIO;

/** 돌에 새긴 도장은 네 변이 곧지 않고 모서리가 닳아 있다. */
function wornEdge(width: number, height: number, roll: ReturnType<typeof dice>): Point[] {
  const round = width * 0.055;
  const wear = width * 0.0065;
  const steps = 22;
  const side = (from: Point, to: Point): Point[] =>
    Array.from({ length: steps + 1 }, (_, i): Point => {
      const t = i / steps;
      return [from[0] + (to[0] - from[0]) * t + roll(-wear, wear), from[1] + (to[1] - from[1]) * t + roll(-wear, wear)];
    });
  const corner = (cx: number, cy: number, from: number): Point[] =>
    [0.25, 0.5, 0.75].map((t): Point => {
      const angle = ((from + t) * Math.PI) / 2;
      return [cx + Math.cos(angle) * round, cy + Math.sin(angle) * round];
    });
  const [r, b] = [width - round, height - round];
  return [
    ...side([round, 0], [r, 0]),
    ...corner(r, round, 3),
    ...side([width, round], [width, b]),
    ...corner(r, b, 0),
    ...side([r, height], [round, height]),
    ...corner(round, b, 1),
    ...side([0, b], [0, round]),
    ...corner(round, round, 2),
  ];
}

/** 인주가 덜 묻은 자리다. 글자를 읽기 어렵게 하지 않도록 작고 가장자리에 몰린다. */
function missedInk(width: number, height: number, roll: ReturnType<typeof dice>): string {
  const spots: string[] = [];
  for (let i = 0; i < 90; i += 1) {
    const edge = i % 3 !== 0;
    const along = roll(0, 1);
    const near = roll(0, 0.05);
    const [x, y] = edge
      ? i % 2 === 0
        ? [along * width, (i % 4 === 0 ? near : 1 - near) * height]
        : [(i % 4 === 1 ? near : 1 - near) * width, along * height]
      : [along * width, roll(0, 1) * height];
    const size = roll(0.002, edge ? 0.012 : 0.006) * width;
    spots.push(loop(Array.from({ length: 5 }, (_, k) => [x + Math.cos(k * 1.2566) * size * roll(0.5, 1.5), y + Math.sin(k * 1.2566) * size * roll(0.5, 1.4)] as const)));
  }
  return spots.join("");
}

export function seal({ x, y, width, strokes, seed, color = "kr-somok", ground }: SealSpec): string {
  const roll = dice(seed + 11);
  const height = sealHeight(width);
  const inner = width * 0.82;
  const [top, gap] = [width * 0.1, width * 0.84];
  return group(
    `translate(${Math.round(x)} ${Math.round(y)})`,
    fill(loop(wornEdge(width, height, roll)), color) +
      strokes.map((d, i) => group(glyphAt((width - inner) / 2, top + i * gap, inner), fill(d, ground))).join("") +
      fill(missedInk(width, height, roll), ground),
  );
}
