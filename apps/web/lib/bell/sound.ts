/**
 * 종소리를 내는 곳이다. 브라우저에서만 쓴다. 파형은 `sound-synth.ts` 가 셈해서 만든다.
 * 소리를 못 내는 환경에서도 던지지 않는다. 소리가 없어도 종은 칠 수 있어야 한다.
 */
import { renderBellSteps } from "./sound-synth";

const RATE = 44_100;
const SOUND_KEY = "bell:sound";
/** 겹쳐 울리는 종소리의 수. 넘으면 가장 오래된 소리를 서서히 줄인다. */
const MAX_VOICES = 6;
const FADE_OLD_SECONDS = 1.2;
/** 소리 장치가 깨어나는 동안 친 소리를 기다려 주는 시간(ms)이다. 이보다 늦으면 화면과 어긋나 내지 않는다. */
const WAKE_WAIT_MS = 400;

export function readBellSound(): boolean {
  try {
    return globalThis.localStorage?.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function writeBellSound(on: boolean): void {
  try {
    if (on) globalThis.localStorage?.removeItem(SOUND_KEY);
    else globalThis.localStorage?.setItem(SOUND_KEY, "off");
  } catch {
    // 남기지 못하면 이번 방문 동안만 지킨다.
  }
}

export interface BellSound {
  /** 파형을 틈틈이 만들어 둔다. 여러 번 불러도 한 번만 만든다. */
  prepare(): void;
  /** 사람이 누른 처리기 안에서 부른다. 그래야 브라우저가 소리를 내 준다. */
  unlock(): void;
  /** `power` 는 0.4(살살)부터 1.3(마지막 타종)까지다. */
  strike(power: number): void;
  setOn(on: boolean): void;
  close(): void;
}

export function createBellSound(initiallyOn: boolean): BellSound {
  let steps: ReturnType<typeof renderBellSteps> | null = null;
  let samples: Float32Array | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let audio: { context: AudioContext; master: GainNode; buffer: AudioBuffer | null } | null = null;
  let on = initiallyOn;
  const voices: { source: AudioBufferSourceNode; gain: GainNode }[] = [];

  const advance = (): boolean => {
    if (samples !== null) return true;
    steps ??= renderBellSteps(RATE);
    const step = steps.next();
    if (!step.done) return false;
    samples = step.value;
    return true;
  };

  const prepare = () => {
    if (samples !== null || timer !== null) return;
    const work = () => {
      timer = advance() ? null : setTimeout(work, 0);
    };
    timer = setTimeout(work, 0);
  };

  const open = () => {
    if (audio !== null) return audio;
    const context = new AudioContext({ latencyHint: "interactive" });
    const master = context.createGain();
    master.gain.value = on ? 1 : 0;
    // 여러 번 친 소리가 겹쳐도 찢어지지 않게 누른다.
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -4;
    limiter.knee.value = 4;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.25;
    master.connect(limiter).connect(context.destination);
    audio = { context, master, buffer: null };
    return audio;
  };

  const play = (power: number) => {
    if (audio === null || !on) return;
    try {
      // 아직 다 못 만들었으면 남은 만큼을 지금 만든다.
      while (!advance());
      const { context, master } = audio;
      if (samples === null) return;
      if (audio.buffer === null) {
        audio.buffer = context.createBuffer(1, samples.length, RATE);
        audio.buffer.getChannelData(0).set(samples);
      }
      const source = context.createBufferSource();
      source.buffer = audio.buffer;
      // 살살 치면 높은 소리가 덜 난다.
      const tone = context.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 900 + 5200 * Math.min(1, power) ** 2;
      tone.Q.value = 0.3;
      const gain = context.createGain();
      gain.gain.value = 0.35 + 0.55 * power;
      source.connect(tone).connect(gain).connect(master);
      source.start();
      const voice = { source, gain };
      voices.push(voice);
      source.onended = () => {
        const at = voices.indexOf(voice);
        if (at >= 0) voices.splice(at, 1);
        gain.disconnect();
      };
      const oldest = voices.length > MAX_VOICES ? voices.shift() : undefined;
      if (oldest) {
        const now = context.currentTime;
        oldest.gain.gain.setTargetAtTime(0, now, FADE_OLD_SECONDS / 4);
        oldest.source.stop(now + FADE_OLD_SECONDS);
      }
    } catch {
      // 소리가 나지 않아도 치기는 이어진다.
    }
  };

  /** 다른 앱에 갔다 오거나 전화를 받으면 소리 장치가 멈춰 있다. */
  const onVisible = () => {
    if (document.visibilityState !== "visible" || audio === null || audio.context.state === "running") return;
    void audio.context.resume().catch(() => {});
  };
  document.addEventListener("visibilitychange", onVisible);
  let waiting: { power: number; at: number } | null = null;

  return {
    prepare,
    unlock() {
      try {
        const { context } = open();
        if (context.state !== "running") void context.resume().catch(() => {});
      } catch {
        // 소리를 못 내는 환경이다.
      }
    },
    strike(power) {
      if (audio === null || !on) return;
      if (audio.context.state === "running") {
        play(power);
        return;
      }
      // 멈춘 장치에 소리를 쌓으면 다음에 손댈 때 한꺼번에 난다. 마지막 하나만 잠깐 기다린다.
      const mine = { power, at: performance.now() };
      waiting = mine;
      void audio.context
        .resume()
        .then(() => {
          if (waiting === mine && performance.now() - mine.at < WAKE_WAIT_MS) play(power);
        })
        .catch(() => {});
    },
    setOn(next) {
      on = next;
      if (audio !== null) audio.master.gain.setTargetAtTime(next ? 1 : 0, audio.context.currentTime, 0.04);
    },
    close() {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      document.removeEventListener("visibilitychange", onVisible);
      void audio?.context.close().catch(() => {});
      audio = null;
    },
  };
}
