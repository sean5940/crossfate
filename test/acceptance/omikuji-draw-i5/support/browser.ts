/**
 * jsdom 에 없는 브라우저 기능의 대역이다. jsdom 시험에서만 부른다.
 * 앞 증분 대역(화면에 들어옴·캔버스·내려받기·클립보드·시스템 공유·저장소·센서 문맥·가짜 타이머)을 다시 내보내고 이 에픽이 더하는 대역만 여기 둔다.
 * 놓은 대역은 모두 같은 되돌리기 목록에 올라 `resetWidgetWorld()`(또는 `resetBrowserDoubles()`) 한 번에 걷힌다.
 *
 * 이 파일이 더하는 것(테스트 계획 1절):
 * - `installSoundDouble(options)`: 「소리 대역」 이다. `HTMLMediaElement.prototype.play` 가 `{ src, muted, volume, seq }` 를 `playLog` 에 쌓고
 *   `pause` 는 빈 함수가 된다. 전역 `Audio` 를 하위 클래스로 바꿔 `new Audio(src)` 의 경로를 `created` 에 모은다.
 *   `iosRule: true` 면 「iOS 규칙 대역」 이 더해진다. 소리 없는 재생을 한 번도 하지 않은 `src` 가 들리는 재생을 부르면
 *   `NotAllowedError` 로 거부하고 기록에 `rejected: true` 를 단다. `rejectAll: true` 면 모든 재생을 같은 방식으로 거부한다.
 *   앞 증분의 `stubAudio()` 는 `Audio` 를 통째로 바꿔 `play` 대역과 함께 쓸 수 없어서 이 대역을 따로 둔다.
 * - `installMotionPermission()`: 「움직임 센서 권한 대역」 이다. 센서 문맥(`available-ios`)을 놓은 뒤
 *   `window.DeviceMotionEvent` 를 `requestPermission` 을 가진 함수로 바꾼다. `requestPermission` 은 호출을 세고
 *   시험이 `grant()` 로 풀 때까지 끝나지 않는 Promise 를 낸다.
 */

import { vi } from "vitest";

import { installMotion, replaceProperty, trackRestore } from "../../omikuji-draw/support/browser-doubles";

import { pathOf } from "./helpers";

export {
  advance,
  collectRuntimeErrors,
  createMemoryStorage,
  createThrowingStorage,
  drawnSizeOf,
  flushMount,
  installCanvasDouble,
  installClipboardDouble,
  installDownloadDouble,
  installIntersectionObserver,
  installMatchMedia,
  installMotion,
  installShareDouble,
  installThrowingStorage,
  installVibrate,
  pressHold,
  recordDrawImage,
  resetBrowserDoubles,
  resetWidgetWorld,
  reveal,
  seedPrivateTexts,
  useFakeClock,
  watchGa4Fetch,
  type DrawImageCall,
  type RuntimeErrors,
} from "../../omikuji-draw-i4/support/browser";
export { motion, sendMotion, shakeEvents } from "../../omikuji-draw-i3/support/browser";
export { installNavigation, navigationModule, pushSpy, replaceSpy } from "./navigation";

export interface PlayRecord {
  /** 재생한 요소의 `src` 경로다(`pathOf`). */
  src: string;
  muted: boolean;
  volume: number;
  /** 대역을 놓은 뒤 몇 번째 `play()` 인지다. 1부터 센다. */
  seq: number;
  /** 대역이 이 재생을 `NotAllowedError` 로 거부했으면 참이다. */
  rejected?: true;
}

export interface SoundDoubleOptions {
  /** 소리 없는 재생을 한 번도 하지 않은 `src` 의 들리는 재생을 거부한다(iOS 사파리 흉내). */
  iosRule?: boolean;
  /** 소리 없는 재생까지 모든 재생을 거부한다. */
  rejectAll?: boolean;
}

export interface SoundDouble {
  playLog: PlayRecord[];
  /** `new Audio(src)` 로 받기 시작한 소리 파일 경로다. */
  created: string[];
  restore(): void;
}

/** 「들리는 재생」 이다: `muted` 가 거짓이고 `volume > 0` 인 기록이다. */
export function isAudible(record: PlayRecord): boolean {
  return !record.muted && record.volume > 0;
}

/** 「소리 없는 재생」 이다: `muted` 가 참인 기록이다. */
export function isSilent(record: PlayRecord): boolean {
  return record.muted;
}

/** 소리 대역을 놓는다. 패널을 그리기 전에 놓는다. */
export function installSoundDouble(options: SoundDoubleOptions = {}): SoundDouble {
  const playLog: PlayRecord[] = [];
  const created: string[] = [];
  const unlocked = new Set<string>();
  let seq = 0;

  const host = globalThis as unknown as { Audio: typeof Audio };
  const OriginalAudio = host.Audio;
  class RecordingAudio extends OriginalAudio {
    constructor(src?: string) {
      super(src);
      created.push(pathOf(src ?? ""));
    }
  }

  const undo = [
    replaceProperty(host, "Audio", RecordingAudio),
    replaceProperty(HTMLMediaElement.prototype, "play", function play(this: HTMLMediaElement) {
      const record: PlayRecord = { src: pathOf(this.src), muted: this.muted, volume: this.volume, seq: ++seq };
      playLog.push(record);
      const blocked = options.rejectAll === true || (options.iosRule === true && isAudible(record) && !unlocked.has(record.src));
      if (blocked) {
        record.rejected = true;
        return Promise.reject(new DOMException("", "NotAllowedError"));
      }
      if (isSilent(record)) unlocked.add(record.src);
      return Promise.resolve();
    }),
    replaceProperty(HTMLMediaElement.prototype, "pause", function pause() {}),
  ];
  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
  });
  return { playLog, created, restore };
}

export interface MotionPermissionDouble {
  requestPermission: ReturnType<typeof vi.fn<() => Promise<"granted" | "denied">>>;
  /** 지금까지 `requestPermission` 이 불린 횟수다. */
  calls(): number;
  /** 기다리고 있는 권한 요청을 모두 `state`(기본 `granted`)로 푼다. 뒤에 오는 요청은 바로 그 값으로 풀린다. */
  grant(state?: "granted" | "denied"): void;
  restore(): void;
}

/** iOS 의 권한 대기를 흉내 내는 센서 권한 대역을 놓는다. `matchMedia` 는 센서 문맥 `available-ios` 그대로다. */
export function installMotionPermission(): MotionPermissionDouble {
  const base = installMotion("available-ios");
  const waiting: Array<(state: "granted" | "denied") => void> = [];
  let answer: "granted" | "denied" | null = null;
  const requestPermission = vi.fn(
    (): Promise<"granted" | "denied"> =>
      answer !== null ? Promise.resolve(answer) : new Promise<"granted" | "denied">((resolve) => waiting.push(resolve)),
  );
  const undo = replaceProperty(window, "DeviceMotionEvent", Object.assign(function DeviceMotionEvent() {}, { requestPermission }));
  const restore = trackRestore(() => {
    undo();
    base.restore();
  });
  return {
    requestPermission,
    calls: () => requestPermission.mock.calls.length,
    grant(state = "granted") {
      answer = state;
      for (const resolve of waiting.splice(0)) resolve(state);
    },
    restore,
  };
}
