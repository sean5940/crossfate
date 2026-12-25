/** 오행 다섯을 실로 수놓은 무늬다. 200 x 200 칸에 그린다. 잎·해·산·옥고리·물결이다. */
import type { Element } from "@crossfate/engines/korean-name";

import type { KrColorToken } from "@/lib/design/kr-tokens";

import { line, stroke, type Point } from "./paint";

export interface ElementPaint {
  /** 가장 짙은 조각의 색이다. */
  patch: KrColorToken;
  thread: KrColorToken;
  accent: KrColorToken;
}

/** 만세력의 오행 색(`ELEMENT_BAND`)과 같다. 금은 흰빛이라 실을 짙게 한다. */
export const ELEMENT_PAINT: Readonly<Record<Element, ElementPaint>> = {
  목: { patch: "kr-ssuk", thread: "kr-yeonssuk", accent: "kr-chija-mid" },
  화: { patch: "kr-somok", thread: "kr-yeonchija", accent: "kr-jagae-pink" },
  토: { patch: "kr-chija", thread: "kr-ink-muted", accent: "kr-saemosi" },
  금: { patch: "kr-mosi-muted", thread: "kr-saemosi", accent: "kr-jjok" },
  수: { patch: "kr-jjok", thread: "kr-yeonjjok", accent: "kr-jagae-teal" },
};

const polar = (cx: number, cy: number, radius: number, turn: number): Point => [
  cx + radius * Math.cos(turn * 2 * Math.PI),
  cy + radius * Math.sin(turn * 2 * Math.PI),
];

/** 두 곡선 사이를 실로 메운 새틴 스티치다. */
function satin(from: (t: number) => Point, to: (t: number) => Point, count: number): string {
  return Array.from({ length: count + 1 }, (_, i) => line([from(i / count), to(i / count)])).join("");
}

function leaf(x: number, y: number, length: number, angle: number): string {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const place = (u: number, v: number): Point => [x + u * c - v * s, y + u * s + v * c];
  const belly = (t: number): number => Math.sin(Math.PI * Math.min(1, t * 1.02)) * length * 0.24;
  const rib = (t: number): Point => place(t * length, 0);
  return (
    satin(rib, (t) => place(Math.min(1, t + 0.13) * length, -belly(t)), 13) + satin(rib, (t) => place(Math.min(1, t + 0.13) * length, belly(t)), 13)
  );
}

const BRANCH: readonly [number, number, number, number][] = [
  [58, 158, 62, -2.7],
  [82, 128, 68, -0.35],
  [96, 104, 66, -2.55],
  [118, 76, 62, -0.5],
  [134, 54, 48, -1.75],
];

function woodThread({ thread, accent }: ElementPaint): string {
  return stroke("M36 188Q82 150 98 104T142 46", accent, 5) + stroke(BRANCH.map((one) => leaf(...one)).join(""), thread, 2.6);
}

function fireThread({ thread, accent }: ElementPaint): string {
  const disc = satin((t) => polar(100, 100, 40, 0.25 + t / 2), (t) => polar(100, 100, 40, 0.25 - t / 2), 26);
  const rays = Array.from({ length: 32 }, (_, i) => line([polar(100, 100, 50, i / 32), polar(100, 100, i % 2 === 0 ? 88 : 68, i / 32)])).join("");
  return stroke(rays, accent, 4) + stroke(disc, thread, 2.8);
}

function ridge(points: readonly Point[], count: number): string {
  const top = (t: number): Point => {
    const at = t * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(at));
    const [a, b] = [points[i] ?? [0, 0], points[i + 1] ?? [0, 0]];
    return [a[0] + (b[0] - a[0]) * (at - i), a[1] + (b[1] - a[1]) * (at - i)];
  };
  return satin(top, (t) => [top(t)[0], 176], count);
}

function earthThread({ thread, accent }: ElementPaint): string {
  const far: Point[] = [[14, 140], [52, 86], [84, 118], [128, 48], [164, 104], [188, 132]];
  const near: Point[] = [[6, 166], [46, 128], [92, 156], [142, 116], [194, 162]];
  return stroke(ridge(far, 46), accent, 2) + stroke(line(far), thread, 3.4) + stroke(ridge(near, 52), thread, 2) + stroke(line(near), thread, 4);
}

function metalThread({ thread, accent }: ElementPaint): string {
  const ring = Array.from({ length: 72 }, (_, i) => line([polar(100, 84, 32, i / 72), polar(100, 84, 62, i / 72 + 0.012)])).join("");
  const tassel = Array.from({ length: 11 }, (_, i) => line([[96 + i * 0.8, 152], [80 + i * 4, 196]])).join("");
  return stroke("M100 6V22M100 146V156", accent, 6) + stroke(ring, thread, 3.4) + stroke(tassel, accent, 2.6);
}

function waterThread({ thread, accent }: ElementPaint): string {
  const scale = (cx: number, cy: number): string =>
    [44, 33, 22, 11].map((r) => `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}`).join("");
  const rows: string[] = [];
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < (row % 2 === 0 ? 2 : 3); column += 1) rows.push(scale(56 + column * 88 - (row % 2 === 0 ? 0 : 44), 66 + row * 38));
  }
  return stroke(rows.slice(0, 5).join(""), accent, 3) + stroke(rows.slice(5).join(""), thread, 3);
}

export function motif(element: Element): string {
  const paint = ELEMENT_PAINT[element];
  const body = { 목: woodThread, 화: fireThread, 토: earthThread, 금: metalThread, 수: waterThread }[element](paint);
  return `<g stroke-linecap="round">${body}</g>`;
}
