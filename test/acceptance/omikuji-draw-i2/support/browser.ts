/**
 * jsdom 에 없는 브라우저 기능의 대역이다 (테스트 계획 1절). jsdom 시험에서만 부른다.
 *
 * 앞 증분 `test/acceptance/omikuji-draw/support/browser-doubles.ts`(TC-omikuji-draw-001~004 가 쓴다)를 고치지 않고 다시 내보내 쓴다.
 * `installMotion`·`motion`·`shakeEvents`·`sendMotion`(센서 문맥), `installIntersectionObserver`·`reveal`(화면에 들어옴), `installCanvasDouble`(캔버스)이다.
 * 이 파일의 대역도 같은 되돌리기 목록(`trackRestore`)에 올라 `resetBrowserDoubles()` 한 번에 걷힌다.
 *
 * 이 파일이 더하는 것:
 * - `installMatchMedia({ reduceMotion })`: `(prefers-reduced-motion: reduce)` 에 정한 값을 낸다. 지정하지 않으면 거짓이다.
 *   다른 질의는 이미 놓인 `matchMedia`(센서 문맥)에 맡긴다. 센서 문맥을 먼저 놓고 이것을 놓는다.
 * - `installAudioDouble()`: `HTMLMediaElement.prototype.play` 가 `{ src, muted, volume, at }` 를 쌓는다. `isAudible` 이 「들리는 재생」 판정이다.
 * - `installVibrate({ supported })`: `navigator.vibrate` 가 인자를 쌓는다. `supported: false` 는 「진동 없음」 문맥이다.
 * - `installGptStub()`: GPT 대역이다(TC-010). 광고 스크립트를 달면 `load` 를 흉내 낸다.
 * - `installNavigation(log?)`: 이동 기록이다. `next/navigation` 대체(`navigationModule`)는 `navigation.ts` 에 두고 여기서 다시 내보낸다.
 *   `vi.mock` 팩토리는 가벼운 `./support/navigation` 에서 불러온다(이 파일을 부르면 팩토리가 자기 자신을 기다려 멈춘다).
 * - `createMemoryStorage()`·`createThrowingStorage()`·`installThrowingStorage(name)`: 저장소 대역이다.
 * - 가짜 타이머: `useFakeClock()`·`advance(ms)`·`flushMount()`. `pressHold(button, ms)`.
 * - `resetWidgetWorld()`: 화면·GA4·대역·가짜 서버·이동·타이머·저장소·임시 폴더를 모두 걷는다. 시험은 `afterEach` 에서 부른다.
 */

import { act, cleanup, fireEvent } from "@testing-library/react";
import { vi } from "vitest";

import {
  installCanvasDouble,
  installIntersectionObserver,
  installMotion,
  motion,
  removeProperty,
  replaceProperty,
  resetBrowserDoubles,
  reveal,
  sendMotion,
  shakeEvents,
  trackRestore,
} from "../../omikuji-draw/support/browser-doubles";

import { AD_HOST_RE } from "./constants";
import { resetFakeServers } from "./fake-server";
import { resetGa4 } from "./ga4";
import { pathOf } from "./helpers";
import { navigationModule, installNavigation, replaceSpy, resetNavigation, createEventLog, type EventLog, type NavigationHandle } from "./navigation";
import { disposeWorlds } from "./world";

export { createEventLog, installCanvasDouble, installIntersectionObserver, installMotion, installNavigation, motion, navigationModule, replaceSpy, resetBrowserDoubles, resetNavigation, reveal, sendMotion, shakeEvents };
export type { EventLog, NavigationHandle };

/** `(prefers-reduced-motion: reduce)` 에 `reduceMotion`(기본 거짓)을 내는 `matchMedia` 대역이다. */
export function installMatchMedia(options: { reduceMotion?: boolean } = {}): { restore(): void } {
  const previous = (window as { matchMedia?: (query: string) => MediaQueryList }).matchMedia;
  const reduce = options.reduceMotion === true;
  const undo = replaceProperty(window, "matchMedia", (query: string): MediaQueryList => {
    if (/prefers-reduced-motion:\s*reduce/.test(query)) {
      return {
        matches: reduce,
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      } as unknown as MediaQueryList;
    }
    if (previous !== undefined) return previous(query);
    return { matches: false, media: query, addEventListener: () => undefined, removeEventListener: () => undefined } as unknown as MediaQueryList;
  });
  return { restore: trackRestore(undo) };
}

export interface AudioPlay {
  /** 재생한 요소의 `src` 경로다(`pathOf`). */
  src: string;
  muted: boolean;
  volume: number;
  at: number;
}

export interface AudioDouble {
  plays: AudioPlay[];
  /** 「들리는 재생」 만이다: `muted` 가 거짓이고 `volume > 0` 인 기록이다. */
  audible(): AudioPlay[];
  restore(): void;
}

/** 소리 없는 재생(`unlock()`)과 구분하는 「들리는 재생」 판정이다. */
export function isAudible(play: AudioPlay): boolean {
  return !play.muted && play.volume > 0;
}

/** `HTMLMediaElement.prototype.play` 를 기록 함수로, `pause` 를 빈 함수로 바꾼다. */
export function installAudioDouble(): AudioDouble {
  const plays: AudioPlay[] = [];
  const undo = [
    replaceProperty(HTMLMediaElement.prototype, "play", function play(this: HTMLMediaElement) {
      plays.push({ src: pathOf(this.src), muted: this.muted, volume: this.volume, at: performance.now() });
      return Promise.resolve();
    }),
    replaceProperty(HTMLMediaElement.prototype, "pause", function pause() {}),
  ];
  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
  });
  return { plays, audible: () => plays.filter(isAudible), restore };
}

export interface VibrateDouble {
  /** 받은 인자를 받은 차례로 쌓은 값이다. */
  calls: Array<number | readonly number[]>;
  restore(): void;
}

/** `navigator.vibrate` 가 인자를 쌓는다. `supported: false` 는 `navigator.vibrate` 를 지운 「진동 없음」 문맥이다. */
export function installVibrate(options: { supported?: boolean } = {}): VibrateDouble {
  const calls: VibrateDouble["calls"] = [];
  const undo: Array<() => void> = [];
  if (options.supported === false) {
    undo.push(removeProperty(navigator, "vibrate"));
    undo.push(removeProperty(Object.getPrototypeOf(navigator) as object, "vibrate"));
  } else {
    undo.push(
      replaceProperty(navigator, "vibrate", (pattern: number | number[]) => {
        calls.push(pattern);
        return true;
      }),
    );
  }
  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
  });
  return { calls, restore };
}

export interface GptCall {
  name: string;
  args: unknown[];
}

export interface GptStub {
  /** `defineOutOfPageSlot`·`display`·`setPrivacySettings`·`setConfig` 같은 호출을 호출 차례대로 쌓은 한 배열이다. */
  calls: GptCall[];
  /** `defineOutOfPageSlot` 의 둘째 인자로 주는 보상형 형식 값이다(`enums.OutOfPageFormat.REWARDED`). */
  rewarded: string;
  /** 문서에 붙은 `script[src]` 가운데 광고 호스트(`AD_HOST_RE`)에 맞는 것이다. */
  scripts(): HTMLScriptElement[];
  /** 마지막 슬롯에 대해 `type` 으로 등록된 슬롯 이벤트 리스너를 부른다(예: `rewardedSlotClosed`). 부른 수를 낸다. */
  fire(type: string, extra?: Record<string, unknown>): number;
  restore(): void;
}

const GPT_REWARDED = "REWARDED";

/**
 * `window.googletag` 대역이다. `cmd.push(fn)` 은 바로 `fn()` 을 부른다. 문서에 붙는 광고 호스트 `script` 는 `MutationObserver` 로 잡아
 * `load` 를 보낸다(jsdom 은 script 자원을 받지 않는다). `apiReady` 를 두지 않아 드라이버가 스크립트를 한 번 단다.
 */
export function installGptStub(): GptStub {
  const calls: GptCall[] = [];
  const listeners: Array<{ type: string; listener: (event: unknown) => void }> = [];
  let lastSlot: object | null = null;
  const record = (name: string, ...args: unknown[]): void => {
    calls.push({ name, args });
  };

  const pubads = {
    setPrivacySettings: (settings: unknown) => {
      record("setPrivacySettings", settings);
      return pubads;
    },
    addEventListener: (type: string, listener: (event: unknown) => void) => {
      record("addEventListener", type);
      listeners.push({ type, listener });
      return pubads;
    },
    removeEventListener: (type: string, listener: (event: unknown) => void) => {
      record("removeEventListener", type);
      const at = listeners.findIndex((entry) => entry.type === type && entry.listener === listener);
      if (at >= 0) listeners.splice(at, 1);
      return pubads;
    },
    enableSingleRequest: () => {
      record("enableSingleRequest");
      return pubads;
    },
  };

  const googletag = {
    cmd: {
      push: (fn: () => void) => {
        fn();
        return 1;
      },
    },
    enums: { OutOfPageFormat: { REWARDED: GPT_REWARDED } },
    defineOutOfPageSlot: (path: string, format: unknown) => {
      record("defineOutOfPageSlot", path, format);
      const slot = {
        addService: (service: unknown) => {
          record("addService", service);
          return slot;
        },
        setConfig: (config: unknown) => {
          record("setConfig", config);
        },
      };
      lastSlot = slot;
      return slot;
    },
    pubads: () => pubads,
    enableServices: () => {
      record("enableServices");
    },
    display: (slot: unknown) => {
      record("display", slot);
    },
    destroySlots: (slots: unknown) => {
      record("destroySlots", slots);
    },
  };

  const undoGlobal = replaceProperty(window, "googletag", googletag);
  const observer = new MutationObserver((records) => {
    for (const mutation of records) {
      for (const node of mutation.addedNodes) {
        if (node instanceof HTMLScriptElement && AD_HOST_RE.test(node.src)) node.dispatchEvent(new Event("load"));
      }
    }
  });
  observer.observe(document, { childList: true, subtree: true });

  const scripts = (): HTMLScriptElement[] => [...document.querySelectorAll<HTMLScriptElement>("script[src]")].filter((node) => AD_HOST_RE.test(node.src));
  const restore = trackRestore(() => {
    observer.disconnect();
    for (const node of scripts()) node.remove();
    undoGlobal();
  });
  return {
    calls,
    rewarded: GPT_REWARDED,
    scripts,
    fire: (type, extra = {}) => {
      const targets = listeners.filter((entry) => entry.type === type);
      for (const entry of targets) entry.listener({ slot: lastSlot, ...extra });
      return targets.length;
    },
    restore,
  };
}

/** 메모리에만 담는 `Storage` 대역이다. `OmikujiDrawPanel` 의 `storage` 칸에 넘긴다. */
export function createMemoryStorage(initial: Readonly<Record<string, string>> = {}): Storage {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (name) => data.get(name) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (name) => {
      data.delete(name);
    },
    setItem: (name, value) => {
      data.set(name, String(value));
    },
  };
}

/** 읽기·쓰기가 모두 던지는 `Storage` 대역이다. 저장소를 못 쓰는 문맥(사생활 보호 모드 등)을 흉내 낸다. */
export function createThrowingStorage(): Storage {
  const fail = (): never => {
    throw new DOMException("storage blocked", "SecurityError");
  };
  return { length: 0, clear: fail, getItem: fail, key: fail, removeItem: fail, setItem: fail };
}

/** `window.localStorage` 나 `window.sessionStorage` 를 던지는 저장소로 바꾼다. `resetBrowserDoubles()` 가 되돌린다. */
export function installThrowingStorage(name: "localStorage" | "sessionStorage"): { restore(): void } {
  const undo = replaceProperty(window, name, createThrowingStorage());
  return { restore: trackRestore(undo) };
}

const FAKE_TIMERS = ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] as const;

/** 누르고 있기·확인 대기·연출 길이를 옮기는 가짜 타이머다(테스트 계획 1절 「누르고 있기」). `resetWidgetWorld()` 가 되돌린다. */
export function useFakeClock(): void {
  vi.useFakeTimers({ toFake: [...FAKE_TIMERS] });
}

/** `act` 안에서 가짜 타이머를 `ms` 만큼 앞당긴다. */
export function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/** 마운트 효과와 이미 쌓인 마이크로태스크가 끝나도록 기다린다. 가짜 타이머가 켜져 있어도 멈추지 않는다. */
export async function flushMount(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
  });
}

/** `pointerdown`, `ms` 앞당김, `pointerup` 이다. `release: false` 면 떼지 않는다. */
export function pressHold(button: Element, ms: number, options: { release?: boolean } = {}): void {
  fireEvent.pointerDown(button);
  advance(ms);
  if (options.release !== false) fireEvent.pointerUp(button);
}

/** 화면·GA4·브라우저 대역·가짜 서버·이동·가짜 타이머·저장소·파일 세계 임시 폴더를 모두 걷는다. */
export function resetWidgetWorld(): void {
  cleanup();
  resetGa4();
  resetBrowserDoubles();
  resetFakeServers();
  resetNavigation();
  disposeWorlds();
  vi.useRealTimers();
  window.sessionStorage.clear();
  window.localStorage.clear();
}
