/**
 * 뽑기 화면의 소리·진동이다 (ADR-0042 2.7·6절). 클라이언트 컴포넌트에서만 쓴다.
 * 켜짐 여부는 브라우저 저장소에 남기고 켜짐일 때만 소리를 내고 기기를 떨게 한다.
 * 저장소·재생·진동이 실패해도 던지지 않는다. 소리가 안 나도 뽑기는 이어져야 한다.
 */

export const SOUND_PREF_KEY = "omikuji:sound";

export const OMIKUJI_SOUND_SRC = {
  shake: "/omikuji/sound/shake.wav",
  open: "/omikuji/sound/open.wav",
} as const;

/** 두 효과음 파일이 넘으면 안 되는 길이(ms) */
export const OMIKUJI_SOUND_MAX_MS = { shake: 400, open: 800 } as const;

export const SOUND_VOLUME = 0.6;
export const SHAKE_CUE_INTERVAL_MS = 400;
export const SHAKE_VIBRATION_MS = 30;
export const OPEN_VIBRATION_PATTERN: readonly [60, 40, 60] = [60, 40, 60];

/** 저장소를 주지 않으면 브라우저 저장소를 쓴다. 사생활 모드처럼 접근만 해도 던지는 브라우저가 있어 부르는 쪽이 try 안에서 부른다. */
function preferenceStorage(storage: Storage | null | undefined): Storage | null {
  return storage === undefined ? (globalThis.localStorage ?? null) : storage;
}

/** 저장된 값이 'on' 이면 true 다. 읽지 못하면 false 다. */
export function readSoundPreference(storage?: Storage | null): boolean {
  try {
    return preferenceStorage(storage)?.getItem(SOUND_PREF_KEY) === "on";
  } catch {
    return false;
  }
}

/** 값을 남기지 못해도 던지지 않는다. */
export function writeSoundPreference(on: boolean, storage?: Storage | null): void {
  try {
    const target = preferenceStorage(storage);
    if (on) target?.setItem(SOUND_PREF_KEY, "on");
    else target?.removeItem(SOUND_PREF_KEY);
  } catch {
    // 저장하지 못하면 이번 방문 동안만 켜짐이 남는다.
  }
}

export type SoundCue = "shake" | "open";

export interface SoundPlayer {
  /** 두 효과음 파일을 받기 시작한다. 처음 부를 때만 요소를 만들고 두 번째부터는 아무것도 하지 않는다. */
  prepare(): void;
  unlock(): void;
  play(cue: SoundCue): void;
}

/** 재생을 시작한다. 자동 재생 제한에 걸린 거부와 재생을 못 하는 환경의 오류는 삼킨다. */
function playQuietly(el: HTMLMediaElement): void {
  try {
    Promise.resolve(el.play()).catch(() => {});
  } catch {
    // 재생을 지원하지 않는 환경이면 소리 없이 넘어간다.
  }
}

export interface SoundPlayerOptions {
  /** 오디오 요소를 만드는 함수다. 주지 않으면 `new Audio(src)` 다. */
  create?: (src: string) => HTMLAudioElement;
}

/**
 * 만들 때는 아무것도 받지 않는다. 소리 파일은 `prepare()` 가 처음 불릴 때 받기 시작한다(ADR-0044 2.4).
 * 소리를 꺼 둔 방문은 `prepare()` 를 부르지 않아 효과음 파일 요청이 0건이다.
 */
export function createSoundPlayer(options: SoundPlayerOptions = {}): SoundPlayer {
  const create = options.create ?? ((src: string) => new Audio(src));
  let audio: Record<SoundCue, HTMLAudioElement> | null = null;
  const unlocked = new WeakSet<HTMLAudioElement>();
  const make = (cue: SoundCue): HTMLAudioElement => {
    const el = create(OMIKUJI_SOUND_SRC[cue]);
    el.volume = SOUND_VOLUME;
    el.preload = "auto";
    return el;
  };
  const prepare = () => {
    if (audio !== null) return;
    try {
      audio = { shake: make("shake"), open: make("open") };
    } catch {
      // 오디오를 만들 수 없는 환경이면 소리 없이 넘어간다. 다음 호출에서 다시 시도한다.
    }
  };
  return {
    prepare,
    // 브라우저는 사용자가 누른 처리기 안에서 한 번 재생한 요소만 뒤에 재생해 준다. 그래서 소리 없이 한 번 틀었다 멈춘다.
    // 요소마다 한 번만 푼다. 풀린 요소와 시도 중인 요소는 건너뛰고, 브라우저가 거부하면 풀림을 취소해 다음 호출이 다시 시도한다.
    unlock() {
      prepare();
      if (audio === null) return;
      for (const el of [audio.shake, audio.open]) {
        if (unlocked.has(el)) continue;
        unlocked.add(el);
        el.muted = true;
        try {
          Promise.resolve(el.play()).catch((error: unknown) => {
            // 곧바로 pause 하면 재생 약속이 AbortError 로 끝나는 것은 정상이라 풀림을 남긴다.
            if ((error as { name?: string } | null)?.name !== "AbortError") unlocked.delete(el);
          });
        } catch {
          unlocked.delete(el);
        }
        el.pause();
        el.muted = false;
      }
    },
    play(cue) {
      if (audio === null) return;
      const el = audio[cue];
      try {
        el.currentTime = 0;
      } catch {
        // 아직 길이를 못 읽은 요소는 처음 자리에서 재생한다.
      }
      playQuietly(el);
    },
  };
}

/** 진동 함수가 있는 기기에서만 떨게 한다. iOS 는 함수가 없어 아무것도 하지 않는다. */
export function vibrate(pattern: number | readonly number[], nav?: Navigator): void {
  const target = nav ?? globalThis.navigator;
  if (typeof target?.vibrate !== "function") return;
  try {
    target.vibrate(typeof pattern === "number" ? pattern : [...pattern]);
  } catch {
    // 진동이 막혀도 소리와 뽑기는 이어진다.
  }
}

export interface FeedbackGate {
  onGauge(value: number, nowMs: number): void;
  onIssued(): void;
}

export function createFeedbackGate(input: {
  enabled: () => boolean;
  player: SoundPlayer;
  nav?: Navigator;
}): FeedbackGate {
  const { enabled, player, nav } = input;
  let lastShakeAt: number | null = null;
  return {
    // 100 은 곧 결과로 넘어가는 값이라 여는 소리에 맡긴다.
    onGauge(value, nowMs) {
      if (!enabled() || value <= 0 || value >= 100) return;
      if (lastShakeAt !== null && nowMs - lastShakeAt < SHAKE_CUE_INTERVAL_MS) return;
      lastShakeAt = nowMs;
      player.play("shake");
      vibrate(SHAKE_VIBRATION_MS, nav);
    },
    onIssued() {
      if (!enabled()) return;
      player.play("open");
      vibrate(OPEN_VIBRATION_PATTERN, nav);
    },
  };
}
