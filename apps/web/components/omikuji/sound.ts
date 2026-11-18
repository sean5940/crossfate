/**
 * 뽑기 화면의 소리·진동이다 (ADR-0041 2.7·6절). 클라이언트 컴포넌트에서만 쓴다.
 * 상수는 실제 값이고 함수는 TASK-1 이 채울 때까지 아무 일도 하지 않는다.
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

/** 저장된 값이 'on' 이면 true 다. 읽지 못하면 false 다. */
export function readSoundPreference(storage?: Storage | null): boolean {
  void storage;
  return false;
}

/** 값을 남기지 못해도 던지지 않는다. */
export function writeSoundPreference(on: boolean, storage?: Storage | null): void {
  void on;
  void storage;
}

export type SoundCue = "shake" | "open";

export interface SoundPlayer {
  unlock(): void;
  play(cue: SoundCue): void;
}

export function createSoundPlayer(doc?: Document): SoundPlayer {
  void doc;
  return { unlock() {}, play() {} };
}

export function vibrate(pattern: number | readonly number[], nav?: Navigator): void {
  void pattern;
  void nav;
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
  void input;
  return { onGauge() {}, onIssued() {} };
}
