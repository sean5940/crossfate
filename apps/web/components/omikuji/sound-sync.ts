/**
 * 막대가 나오는 순간과 번호가 보이는 순간에 소리를 맞춘다 (ADR-0069 2.4).
 *
 * 뒤집힘이 시작될 때 딸깍(막대 나옴)과 열림(번호 보임)을 한꺼번에 예약한다.
 * 장면 시각은 performance.now() 축이고 `getOutputTimestamp()` 로 문맥 시각으로 옮긴다.
 * 재생 예정 시각 = 장면 시각 − 출력 지연이다. 이미 지났으면 바로 재생하고 `omikuji:sync-late` 를 남긴다.
 * 표지 이름(`SYNC_MARKS`)은 ADR 값 그대로다. 인수 시험이 `performance.mark` 이름으로 본다.
 *
 * 딸깍·열림은 소리 파일 없이 Web Audio 버퍼로 합성한다. 한 소리는 버퍼 소스 하나만 쓴다.
 * 시험이 모든 소스 마디의 start 시각을 소리 하나로 묶어 보므로 늦게 시작하는 마디를 두지 않는다.
 */

import type { BoxFlipTimeline } from "./box-3d/scene";

export interface SyncedCues {
  /** 딸깍이 귀에 닿는 performance 시각(ms)이다. */
  clickAudibleAt: number;
  /** 열림이 귀에 닿는 performance 시각(ms)이다. */
  openAudibleAt: number;
  /** 둘 중 하나라도 예정 시각이 지나 바로 재생했으면 참이다. */
  late: boolean;
}

export const SYNC_MARKS = {
  stickExit: "omikuji:stick-exit",
  numberShown: "omikuji:number-shown",
  clickAudible: "omikuji:click-audible",
  openAudible: "omikuji:open-audible",
  late: "omikuji:sync-late",
} as const;

type Cue = "click" | "open";

const CUE_SECONDS: Record<Cue, number> = { click: 0.06, open: 0.5 };
/** 가장 큰 샘플 크기다. 1 에 붙이면 폰 스피커에서 찢어진다. */
const PEAK = 0.7;

function finiteLatency(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

/**
 * 스피커에서 실제로 소리가 나기까지 걸리는 시간(초)이다.
 * outputLatency 가 있으면 그 값, 없으면 baseLatency, 둘 다 없으면 0 이다.
 */
export function effectiveOutputLatency(ctx: AudioContext): number {
  const source = ctx as unknown as { outputLatency?: unknown; baseLatency?: unknown };
  return finiteLatency(source.outputLatency) ?? finiteLatency(source.baseLatency) ?? 0;
}

/** 나무 막대가 구멍 가장자리를 치는 짧은 소리다. 잡음 차분과 높은 울림을 빠르게 줄인다. */
function clickSample(t: number, raw: number, previous: number): number {
  const dry = (raw - previous) * Math.exp(-t / 0.006);
  const knock = 0.6 * Math.sin(2 * Math.PI * 2100 * t) * Math.exp(-t / 0.005);
  return dry + knock;
}

const buffers = new WeakMap<AudioContext, Partial<Record<Cue, AudioBuffer>>>();

/** 연출용 소리라 시드 없는 Math.random 을 쓴다. 번호·등급과 상관없다. */
function cueBuffer(ctx: AudioContext, cue: Cue): AudioBuffer {
  const cached = buffers.get(ctx) ?? {};
  const hit = cached[cue];
  if (hit) return hit;
  const rate = ctx.sampleRate;
  const length = Math.max(1, Math.round(CUE_SECONDS[cue] * rate));
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  let previous = 0;
  let low = 0;
  const end = length / rate;
  for (let i = 0; i < length; i += 1) {
    const t = i / rate;
    const raw = Math.random() * 2 - 1;
    if (cue === "click") {
      data[i] = PEAK * clickSample(t, raw, previous);
    } else {
      // 종이를 펴는 소리: 낮은 쪽만 남긴 잡음이 올라왔다가 천천히 사라진다. 끝 20ms 는 0 으로 줄인다.
      low += 0.25 * (raw - low);
      const envelope = t < 0.06 ? t / 0.06 : Math.exp(-(t - 0.06) / 0.18);
      const tail = Math.min(1, (end - t) / 0.02);
      data[i] = PEAK * 2 * low * envelope * tail;
    }
    previous = raw;
  }
  cached[cue] = buffer;
  buffers.set(ctx, cached);
  return buffer;
}

function playAt(ctx: AudioContext, cue: Cue, when: number): void {
  const source = ctx.createBufferSource();
  source.buffer = cueBuffer(ctx, cue);
  source.connect(ctx.destination);
  source.start(when);
}

function mark(name: string, startTime?: number): void {
  if (typeof performance === "undefined" || typeof performance.mark !== "function") return;
  try {
    if (startTime === undefined) performance.mark(name);
    else performance.mark(name, { startTime: Math.max(0, startTime) });
  } catch {
    // 표지는 관측용이다. 남기지 못해도 소리는 그대로 낸다.
  }
}

/**
 * 딸깍(`timeline.exitAt`)·열림(`timeline.openAt`)을 한꺼번에 예약한다.
 * `now` 는 performance 시각(ms)을 주는 함수다. `getOutputTimestamp` 가 없으면 이 값과 currentTime 을 짝짓는다.
 */
export function scheduleSyncedCues(
  ctx: AudioContext,
  timeline: BoxFlipTimeline,
  now: () => number = () => performance.now(),
): SyncedCues {
  const latency = effectiveOutputLatency(ctx);
  const stamp = typeof ctx.getOutputTimestamp === "function" ? ctx.getOutputTimestamp() : undefined;
  const anchorCtx = stamp?.contextTime ?? ctx.currentTime;
  const anchorPerf = stamp?.performanceTime ?? now();
  const toCtx = (perfMs: number) => anchorCtx + (perfMs - anchorPerf) / 1000;
  const toPerf = (ctxSec: number) => anchorPerf + (ctxSec - anchorCtx) * 1000;

  let late = false;
  const schedule = (cue: Cue, sceneAt: number): number => {
    const ideal = toCtx(sceneAt) - latency;
    const current = ctx.currentTime;
    const when = ideal < current ? current : ideal;
    if (ideal < current) late = true;
    playAt(ctx, cue, when);
    return toPerf(when) + latency * 1000;
  };

  const clickAudibleAt = schedule("click", timeline.exitAt);
  const openAudibleAt = schedule("open", timeline.openAt);
  mark(SYNC_MARKS.clickAudible, clickAudibleAt);
  mark(SYNC_MARKS.openAudible, openAudibleAt);
  if (late) mark(SYNC_MARKS.late);
  return { clickAudibleAt, openAudibleAt, late };
}
