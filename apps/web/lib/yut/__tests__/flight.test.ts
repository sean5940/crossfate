import { describe, expect, it } from "vitest";

import { flightPlaces, restPlaces } from "../flight";
import { LAYOUTS, MAT, nextLayout, STICK, type Pose } from "../poses";
import type { Sticks } from "../throw";

interface Spot {
  x: number;
  y: number;
}

const HALF = STICK.width * 0.4;

/** 가락의 뼈대를 촘촘히 찍은 점이다. */
function spine({ x, y, angle }: Pose): readonly Spot[] {
  const turn = (angle * Math.PI) / 180;
  return Array.from({ length: 41 }, (_, index) => {
    const along = ((index - 20) / 20) * (STICK.length / 2 - HALF);
    return { x: x + Math.cos(turn) * along, y: y + Math.sin(turn) * along };
  });
}

describe("놓인 자리", () => {
  it("가락끼리 겹치지 않고 멍석 테두리를 넘지 않는다", () => {
    for (const [at, layout] of LAYOUTS.entries()) {
      const spines = layout.map(spine);
      for (const spot of spines.flat()) {
        expect(spot.x, `${at}번`).toBeGreaterThan(HALF + 12);
        expect(spot.x, `${at}번`).toBeLessThan(MAT.width - HALF - 12);
        expect(spot.y, `${at}번`).toBeGreaterThan(HALF + 12);
        expect(spot.y, `${at}번`).toBeLessThan(MAT.height - HALF - 12);
      }
      for (const [index, one] of spines.entries()) {
        for (const other of spines.slice(index + 1)) {
          const gap = Math.min(...one.flatMap((a) => other.map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
          expect(gap, `${at}번`).toBeGreaterThan(STICK.width + 2);
        }
      }
    }
  });

  it("바로 앞의 자리를 다시 쓰지 않는다", () => {
    for (const before of LAYOUTS.keys()) {
      const next = new Set(Array.from({ length: 40 }, (_, pick) => nextLayout(before, pick)));
      expect(next.has(before)).toBe(false);
      expect(next.size).toBe(LAYOUTS.length - 1);
      for (const at of next) expect(LAYOUTS[at]).toBeDefined();
    }
  });
});

describe("떠 있는 동안", () => {
  const from = { layout: LAYOUTS[0]!, up: [true, false, true, false] as Sticks };
  const to = { layout: LAYOUTS[1]!, up: [false, false, true, true] as Sticks };

  it("앞 모습에서 떠서 정한 결과로 끝난다", () => {
    const start = flightPlaces(from, to, 0);
    expect(start.map(({ belly, lift }) => [belly, lift])).toEqual(from.up.map((belly) => [belly, 0]));
    expect(flightPlaces(from, to, 1)).toEqual(restPlaces(to));
    // 끝 바로 앞에서 이미 끝 모습의 면이라 멈추는 순간 뒤집히지 않는다.
    expect(flightPlaces(from, to, 0.999).map(({ belly }) => belly)).toEqual([...to.up]);
    expect(Math.max(...flightPlaces(from, to, 0.45).map(({ lift }) => lift))).toBeGreaterThan(0.9);
  });
});
