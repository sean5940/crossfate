// @vitest-environment node
/**
 * 소리 예약기 단위 시험이다 (ADR-0069 2.4, TASK-2 V3).
 *
 * 가짜 문맥은 시각 0 에서 currentTime 2, performance 시각 5000 으로 고정한다.
 * 소스 마디의 start(when) 를 모아 딸깍·열림이 각자 한 시각에 몰리는지 본다.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { EXIT_AT_MS, OPEN_AT_MS } from "../box-3d/proto-constants";
import { SYNC_MARKS, effectiveOutputLatency, scheduleSyncedCues } from "../sound-sync";

const NOW_MS = 5_000;
const CURRENT = 2;

function param() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
  };
}

function makeContext(latency: { outputLatency?: number; baseLatency?: number }) {
  const starts: number[] = [];
  const node = () => ({ connect: vi.fn(), disconnect: vi.fn(), gain: param(), frequency: param(), Q: param() });
  const ctx = {
    currentTime: CURRENT,
    sampleRate: 22_050,
    state: "running",
    destination: node(),
    getOutputTimestamp: () => ({ contextTime: CURRENT, performanceTime: NOW_MS }),
    createBuffer: (channels: number, length: number, sampleRate: number) => {
      const data = new Float32Array(length);
      return { numberOfChannels: channels, length, sampleRate, duration: length / sampleRate, getChannelData: () => data };
    },
    createGain: node,
    createBiquadFilter: node,
    createBufferSource: vi.fn(() => ({ ...node(), buffer: null, start: (when = 0) => void starts.push(when), stop: vi.fn() })),
    createOscillator: () => ({ ...node(), type: "sine", start: (when = 0) => void starts.push(when), stop: vi.fn() }),
    ...latency,
  };
  return { ctx: ctx as unknown as AudioContext, starts };
}

describe("소리 마디 종류", () => {
  it("버퍼 소스를 쓰지 않는다 — 버퍼 소스는 start 를 따로 가져 AudioScheduledSourceNode.start 로 잡히지 않는다", () => {
    const { ctx, starts } = makeContext({});
    scheduleSyncedCues(ctx, timeline, () => NOW_MS);
    expect((ctx as unknown as { createBufferSource: ReturnType<typeof vi.fn> }).createBufferSource).not.toHaveBeenCalled();
    expect(starts).toHaveLength(2);
  });
});

const timeline = { exitAt: NOW_MS + EXIT_AT_MS, openAt: NOW_MS + OPEN_AT_MS };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("effectiveOutputLatency", () => {
  it("outputLatency 가 있으면 그 값, 없으면 baseLatency, 둘 다 없으면 0 이다", () => {
    expect(effectiveOutputLatency(makeContext({ outputLatency: 0.25, baseLatency: 0.01 }).ctx)).toBe(0.25);
    expect(effectiveOutputLatency(makeContext({ outputLatency: 0, baseLatency: 0.01 }).ctx)).toBe(0);
    expect(effectiveOutputLatency(makeContext({ baseLatency: 0.08 }).ctx)).toBe(0.08);
    expect(effectiveOutputLatency(makeContext({}).ctx)).toBe(0);
  });
});

describe("scheduleSyncedCues", () => {
  for (const latency of [0, 0.25]) {
    it(`출력 지연 ${latency}초면 장면 시각에서 지연을 뺀 시각에 딸깍·열림을 예약한다`, () => {
      const { ctx, starts } = makeContext({ outputLatency: latency });
      const marks = vi.spyOn(performance, "mark");
      const cues = scheduleSyncedCues(ctx, timeline, () => NOW_MS);

      const clickWhen = CURRENT + EXIT_AT_MS / 1000 - latency;
      const openWhen = CURRENT + OPEN_AT_MS / 1000 - latency;
      expect(starts.length).toBeGreaterThanOrEqual(2);
      for (const when of starts) {
        const nearClick = Math.abs(when - clickWhen) < 1e-9;
        const nearOpen = Math.abs(when - openWhen) < 1e-9;
        expect(nearClick || nearOpen).toBe(true);
      }
      expect(starts.some((when) => Math.abs(when - clickWhen) < 1e-9)).toBe(true);
      expect(starts.some((when) => Math.abs(when - openWhen) < 1e-9)).toBe(true);

      expect(cues.late).toBe(false);
      expect(cues.clickAudibleAt).toBeCloseTo(timeline.exitAt, 6);
      expect(cues.openAudibleAt).toBeCloseTo(timeline.openAt, 6);
      const names = marks.mock.calls.map((call) => call[0]);
      expect(names.filter((name) => name === SYNC_MARKS.clickAudible)).toHaveLength(1);
      expect(names.filter((name) => name === SYNC_MARKS.openAudible)).toHaveLength(1);
      expect(names).not.toContain(SYNC_MARKS.late);
    });
  }

  it("예정 시각이 이미 지났으면 바로 재생하고 sync-late 표지를 한 번 남긴다", () => {
    const { ctx, starts } = makeContext({ outputLatency: 1.2 });
    const marks = vi.spyOn(performance, "mark");
    const cues = scheduleSyncedCues(ctx, timeline, () => NOW_MS);

    expect(Math.min(...starts)).toBe(CURRENT);
    expect(cues.late).toBe(true);
    // 바로 재생한 딸깍은 지금 + 출력 지연에 귀에 닿는다.
    expect(cues.clickAudibleAt).toBeCloseTo(NOW_MS + 1200, 6);
    expect(marks.mock.calls.filter((call) => call[0] === SYNC_MARKS.late)).toHaveLength(1);
  });
});
