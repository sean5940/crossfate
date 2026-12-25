// @vitest-environment jsdom
/** 종의 그리기가 언제 멈추고 언제 다시 도는지 본다. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createBellEngine, type BellEngine } from "../bell-engine";

/** 휴대폰을 손에 들었을 때의 떨림이다. 기기 기울기 0.3도 안이다. */
const TREMOR = 0.3 / 35;
let engine: BellEngine;
let draws = 0;
let impacts = 0;

beforeEach(() => {
  vi.useFakeTimers();
  draws = impacts = 0;
  const part = () => document.createElement("div");
  engine = createBellEngine({ striker: part(), bell: part(), halo: part(), onImpact: () => (impacts += 1) });
  engine.setPainter({ draw: () => (draws += 1) } as unknown as Parameters<BellEngine["setPainter"]>[0]);
});

afterEach(() => {
  engine.stop();
  vi.useRealTimers();
});

/** `seconds` 동안 1초에 스무 번 기울기 신호를 보내고 그동안 그린 횟수를 센다. */
function drawsWhile(seconds: number, tilt: (i: number) => number): number {
  const before = draws;
  for (let i = 0; i < seconds * 20; i += 1) {
    engine.tilt(tilt(i));
    vi.advanceTimersByTime(50);
  }
  return draws - before;
}

describe("쉬는 종", () => {
  it("떨리는 기울기 신호만 오면 그리기가 멈춘다", () => {
    expect(drawsWhile(15, (i) => 0.4 + (i % 2) * TREMOR)).toBeGreaterThan(100);
    expect(drawsWhile(20, (i) => 0.4 + (i % 2) * TREMOR)).toBe(0);
  });

  it("눈에 띄게 기울이면 빛이 따라올 동안만 다시 그린다", () => {
    drawsWhile(20, () => 0);
    engine.tilt(0.2);
    const seen = drawsWhile(1, () => 0.2);
    expect(seen).toBeGreaterThan(30);
    drawsWhile(2, () => 0.2);
    expect(drawsWhile(5, () => 0.2)).toBe(0);
  });

  it("종이 화면 밖이면 크게 기울여도 그리지 않고 돌아오면 다시 그린다", () => {
    engine.setVisible(false);
    drawsWhile(1, () => 0);
    expect(drawsWhile(5, (i) => Math.sin(i))).toBe(0);
    engine.setVisible(true);
    expect(drawsWhile(1, () => 0)).toBeGreaterThan(30);
  });

  it("멈춘 뒤에도 치면 울린다", () => {
    drawsWhile(20, () => 0);
    engine.tap();
    vi.advanceTimersByTime(2_000);
    expect(impacts).toBe(1);
  });
});
