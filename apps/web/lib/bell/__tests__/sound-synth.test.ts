import { describe, expect, it } from "vitest";

import { BELL_PEAK, renderBell, renderBellSteps } from "../sound-synth";

const RATE = 8000;

/** 한 높이의 크기를 창 하나에서 잰다. */
function level(x: Float32Array, from: number, seconds: number, hz: number): number {
  const start = Math.round(from * RATE), n = Math.round(seconds * RATE);
  let re = 0, im = 0;
  for (let i = 0; i < n; i += 1) {
    const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
    const t = (2 * Math.PI * hz * i) / RATE;
    re += (x[start + i] ?? 0) * w * Math.cos(t);
    im -= (x[start + i] ?? 0) * w * Math.sin(t);
  }
  return Math.hypot(re, im) / n;
}

describe("셈해서 만든 종소리", () => {
  const x = renderBell(RATE);

  it("가장 큰 값이 정한 크기를 넘지 않고 끝에서는 조용하다", () => {
    const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    expect(peak).toBeCloseTo(BELL_PEAK, 3);
    expect(Math.abs(x.at(-1) ?? 1)).toBeLessThan(0.001);
  });

  it("64Hz 쌍의 소리가 약 2.9초마다 작아졌다 커진다", () => {
    const envelope = Array.from({ length: 220 }, (_, i) => level(x, i * 0.05, 0.6, 64.24));
    const dips = envelope.flatMap((v, i) => (i > 0 && i < envelope.length - 1 && v < (envelope[i - 1] ?? 0) && v <= (envelope[i + 1] ?? 0) ? [i * 0.05] : []));
    const gaps = dips.slice(1).map((at, i) => at - (dips[i] ?? 0));
    expect(gaps.length).toBeGreaterThanOrEqual(2);
    for (const gap of gaps) expect(Math.abs(gap - 1 / (64.42 - 64.07))).toBeLessThan(0.15);
  });

  it("작은 스피커가 낼 수 있는 300~600Hz 소리가 처음 1초에 들어 있다", () => {
    const low = level(x, 0.1, 1, 168.52);
    for (const hz of [353, 368.4, 530]) expect(level(x, 0.1, 1, hz)).toBeGreaterThan(low * 0.2);
  });

  it("끊어 만든 파형이 한 번에 만든 것과 같다", () => {
    const steps = renderBellSteps(RATE, 1);
    let step = steps.next();
    while (!step.done) step = steps.next();
    expect(step.value).toEqual(renderBell(RATE, 1));
  });
});
