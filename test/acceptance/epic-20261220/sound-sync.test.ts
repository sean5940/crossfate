// @vitest-environment node
/**
 * 소리 예약 시각 인수 시험(TC-009). 가짜 AudioContext 로 `scheduleSyncedCues` 를 직접 부른다.
 *
 * 가짜 문맥은 소리 마디를 넉넉히 흉내 낸다. 소스 마디의 `start(when)` 마다 `when` 을 남긴다.
 * `when` 을 performance 축으로 옮긴 값 = now() + (when − currentTime) × 1000 이다.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { effectiveOutputLatency, scheduleSyncedCues } from "@/components/omikuji/sound-sync";

import { EXIT_AT_MS, OPEN_AT_MS, SYNC_TOLERANCE_MS } from "./support/kit";

const NOW_MS = 10_000;
const CURRENT_TIME = 4;

interface FakeContext {
  ctx: AudioContext;
  starts: number[];
}

/** 어떤 속성을 읽어도 함수·값이 나오는 소리 마디다. `start(when)` 은 `starts` 에 남긴다. */
function fakeNode(starts: number[]): unknown {
  const param = new Proxy(
    { value: 0 },
    {
      get(target, key) {
        if (key === "value" || key === "defaultValue") return target.value;
        return () => param;
      },
      set(target, key, value) {
        if (key === "value") target.value = Number(value);
        return true;
      },
    },
  );
  const node: Record<string, unknown> = {};
  return new Proxy(node, {
    get(target, key) {
      if (key in target) return target[key as string];
      if (key === "start") return (when = 0) => void starts.push(Number(when));
      if (key === "connect") return () => node;
      if (key === "then") return undefined;
      if (typeof key === "string" && /^(gain|frequency|detune|playbackRate|Q|pan|offset)$/.test(key)) return param;
      return () => undefined;
    },
    set(target, key, value) {
      target[key as string] = value;
      return true;
    },
  });
}

function fakeContext(latency: { outputLatency?: number; baseLatency?: number }): FakeContext {
  const starts: number[] = [];
  const base: Record<string, unknown> = {
    currentTime: CURRENT_TIME,
    sampleRate: 48_000,
    state: "running",
    destination: fakeNode(starts),
    getOutputTimestamp: () => ({ contextTime: CURRENT_TIME, performanceTime: NOW_MS }),
    createBuffer: (channels: number, length: number, sampleRate: number) => ({
      numberOfChannels: channels,
      length,
      sampleRate,
      duration: length / sampleRate,
      getChannelData: () => new Float32Array(length),
    }),
    resume: async () => undefined,
    ...latency,
  };
  const ctx = new Proxy(base, {
    get(target, key) {
      if (key in target) return target[key as string];
      if (typeof key === "string" && key.startsWith("create")) return () => fakeNode(starts);
      return undefined;
    },
  }) as unknown as AudioContext;
  return { ctx, starts };
}

function safely<T>(run: () => T): T | null {
  try {
    return run();
  } catch {
    return null;
  }
}

/** `when` 을 귀에 닿는 performance 시각으로 옮기고 10ms 안은 한 소리로 묶는다. */
function audibleGroups(starts: readonly number[], latencySec: number): number[] {
  const sorted = [...starts].sort((a, b) => a - b);
  const groups: number[] = [];
  let lastWhen = Number.NEGATIVE_INFINITY;
  for (const when of sorted) {
    if (when - lastWhen <= 0.01) continue;
    lastWhen = when;
    groups.push(NOW_MS + (Math.max(when, CURRENT_TIME) - CURRENT_TIME + latencySec) * 1000);
  }
  return groups;
}

const timeline = { exitAt: NOW_MS + EXIT_AT_MS, openAt: NOW_MS + OPEN_AT_MS };

afterEach(() => {
  vi.restoreAllMocks();
});

const CASES = [
  { label: "출력 지연 0초", latency: { outputLatency: 0 }, expected: 0 },
  { label: "출력 지연 0.25초", latency: { outputLatency: 0.25 }, expected: 0.25 },
  { label: "baseLatency 만", latency: { baseLatency: 0.08 }, expected: 0.08 },
  { label: "둘 다 없음", latency: {}, expected: 0 },
] as const;

describe("epic-20261220 소리 예약", () => {
  for (const testCase of CASES) {
    it(`TC-epic-20261220-009 scheduleSyncedCues 가 출력 지연을 빼서 예약 시각을 정한다 (${testCase.label})`, () => {
      const { ctx, starts } = fakeContext(testCase.latency);
      expect(safely(() => effectiveOutputLatency(ctx))).toBeCloseTo(testCase.expected, 6);

      const marks = vi.spyOn(performance, "mark");
      const cues = safely(() => scheduleSyncedCues(ctx, timeline, () => NOW_MS));
      const groups = audibleGroups(starts, testCase.expected);
      expect(groups.length).toBeGreaterThanOrEqual(2);
      const click = groups[0] ?? Number.NaN;
      const open = groups[groups.length - 1] ?? Number.NaN;
      expect(Math.abs(click - timeline.exitAt)).toBeLessThanOrEqual(SYNC_TOLERANCE_MS);
      expect(Math.abs(open - timeline.openAt)).toBeLessThanOrEqual(SYNC_TOLERANCE_MS);

      expect(Math.abs((cues?.clickAudibleAt ?? Number.NaN) - timeline.exitAt)).toBeLessThanOrEqual(SYNC_TOLERANCE_MS);
      expect(Math.abs((cues?.openAudibleAt ?? Number.NaN) - timeline.openAt)).toBeLessThanOrEqual(SYNC_TOLERANCE_MS);
      expect(cues?.late).toBe(false);
      expect(marks.mock.calls.filter((call) => call[0] === "omikuji:sync-late")).toEqual([]);
    });
  }

  it("TC-epic-20261220-009 scheduleSyncedCues 가 출력 지연을 빼서 예약 시각을 정한다 (지연 1.2초가 대본보다 큼)", () => {
    const { ctx, starts } = fakeContext({ outputLatency: 1.2 });
    expect(safely(() => effectiveOutputLatency(ctx))).toBeCloseTo(1.2, 6);

    const marks = vi.spyOn(performance, "mark");
    const cues = safely(() => scheduleSyncedCues(ctx, timeline, () => NOW_MS));
    expect(starts.length).toBeGreaterThanOrEqual(1);
    // 바로 재생: 예약 시각이 지금 문맥 시각보다 늦지 않다.
    expect(Math.min(...starts)).toBeLessThanOrEqual(CURRENT_TIME + 0.01);
    expect(cues?.late).toBe(true);
    expect(marks.mock.calls.filter((call) => call[0] === "omikuji:sync-late")).toHaveLength(1);
  });
});
