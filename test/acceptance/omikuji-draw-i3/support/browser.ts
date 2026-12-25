/**
 * jsdom 에 없는 브라우저 기능의 대역이다 (테스트 계획 1절). jsdom 시험에서만 부른다.
 *
 * 첫 증분 `test/acceptance/omikuji-draw/support/browser-doubles.ts`(첫 증분 뽑기 화면 인수 시험이 쓴다)를 고치지 않고 다시 내보내 쓴다.
 * `installMotion`·`motion`·`shakeEvents`·`sendMotion`(센서 문맥), `installIntersectionObserver`·`reveal`(화면에 들어옴), `installCanvasDouble`(캔버스)이다.
 * 이 파일의 대역도 같은 되돌리기 목록(`trackRestore`)에 올라 `resetBrowserDoubles()` 한 번에 걷힌다.
 *
 * 이 파일이 더하는 것:
 * - `installMatchMedia({ reduceMotion })`: `(prefers-reduced-motion: reduce)` 에 정한 값을 낸다. 지정하지 않으면 거짓이다.
 *   다른 질의는 이미 놓인 `matchMedia`(센서 문맥)에 맡긴다. 센서 문맥을 먼저 놓고 이것을 놓는다.
 * - `installAudioDouble()`: `HTMLMediaElement.prototype.play` 가 `{ src, muted, volume, at }` 를 쌓는다. `isAudible` 이 「들리는 재생」 판정이다.
 * - `installVibrate({ supported })`: `navigator.vibrate` 가 인자를 쌓는다. `supported: false` 는 「진동 없음」 문맥이다.
 * - `installClipboardDouble({ mode })`: `allow` 는 인자를 쌓고 resolve 하고 `deny` 는 쌓고 `NotAllowedError` 로 reject 하며 `none` 은 `navigator.clipboard` 를 지운다.
 * - `installShareDouble({ supported, outcome })`: `navigator.share` 가 인자를 쌓는다. `canShare` 는 `() => true` 다. `supported: false` 는 둘을 지운다.
 * - `installDownloadDouble()`: `URL.createObjectURL`·`revokeObjectURL` 과 `HTMLAnchorElement.prototype.click` 을 기록 함수로 바꾼다.
 * - `watchGa4Fetch()`: GA4 주소로 가는 `fetch` 호출만 세는 얇은 감싸개다. 가짜 서버를 놓은 뒤에 놓는다.
 * - `installAdWatch()`: 광고 요청 감시다. 문서에 붙는 `script[src]` 주소와 `fetch` 가 받은 주소를 모으고 `window.googletag` 가 있는지 본다.
 *   가짜 서버를 놓은 뒤에 이것을 놓는다. 가짜 서버가 `fetch` 를 통째로 바꾸므로 먼저 놓으면 감시가 사라진다.
 * - `installNavigation(log?)`: 이동 기록이다. `next/navigation` 대체(`navigationModule`)는 `navigation.ts` 에 두고 여기서 다시 내보낸다.
 *   `vi.mock` 팩토리는 가벼운 `./support/navigation` 에서 불러온다(이 파일을 부르면 팩토리가 자기 자신을 기다려 멈춘다).
 * - `createMemoryStorage()`·`createThrowingStorage()`·`installThrowingStorage(name)`: 저장소 대역이다.
 * - `seedPrivateTexts()`: 생년월일·소원 꼴 글(`BIRTH_TEXT`·`WISH_TEXT`)을 `localStorage`·`sessionStorage` 에 미리 넣는다(테스트 계획 1절 「개인정보 대조」).
 *   `leaks()` 로 누출을 보는 jsdom 시험이 `beforeEach` 에서 부른다. 걷기는 `resetWidgetWorld()` 가 두 저장소를 비우며 한다.
 * - 가짜 타이머: `useFakeClock()`·`advance(ms)`·`flushMount()`. `pressHold(button, ms)`.
 * - `resetWidgetWorld()`: 화면·GA4·대역·가짜 서버·이동·타이머·저장소·임시 폴더를 모두 걷는다. 시험은 `afterEach` 에서 부른다.
 */

import { act, cleanup, fireEvent } from "@testing-library/react";
import { vi } from "vitest";

import {
  installCanvasDouble,
  installIntersectionObserver,
  installMotion,
  keepRevokeCallable,
  motion,
  removeProperty,
  replaceProperty,
  resetBrowserDoubles,
  reveal,
  sendMotion,
  shakeEvents,
  trackRestore,
} from "../../omikuji-draw/support/browser-doubles";

import { AD_HOST_RE, BIRTH_TEXT, WISH_TEXT } from "./constants";
import { resetFakeServers } from "./fake-server";
import { resetGa4 } from "./ga4";
import { pathOf } from "./helpers";
import { navigationModule, installNavigation, pushSpy, replaceSpy, resetNavigation, createEventLog, type EventLog, type NavigationHandle } from "./navigation";
import { disposeWorlds } from "./world";

export {
  createEventLog,
  installCanvasDouble,
  installIntersectionObserver,
  installMotion,
  installNavigation,
  motion,
  navigationModule,
  pushSpy,
  replaceSpy,
  resetBrowserDoubles,
  resetNavigation,
  reveal,
  sendMotion,
  shakeEvents,
};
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

/** `navigator` 와 그 원형에서 `name` 을 지우고 되돌리는 함수를 낸다. 브라우저마다 속성이 어느 쪽에 있는지 달라서 둘 다 지운다. */
function removeFromNavigator(name: string): () => void {
  const undo = [removeProperty(navigator, name), removeProperty(Object.getPrototypeOf(navigator) as object, name)];
  return () => {
    for (const fn of undo.slice().reverse()) fn();
  };
}

export interface VibrateDouble {
  /** 받은 인자를 받은 차례로 쌓은 값이다. */
  calls: Array<number | readonly number[]>;
  restore(): void;
}

/** `navigator.vibrate` 가 인자를 쌓는다. `supported: false` 는 `navigator.vibrate` 를 지운 「진동 없음」 문맥이다. */
export function installVibrate(options: { supported?: boolean } = {}): VibrateDouble {
  const calls: VibrateDouble["calls"] = [];
  const undo =
    options.supported === false
      ? removeFromNavigator("vibrate")
      : replaceProperty(navigator, "vibrate", (pattern: number | number[]) => {
          calls.push(pattern);
          return true;
        });
  return { calls, restore: trackRestore(undo) };
}

export interface ClipboardDouble {
  /** `writeText` 로 받은 글을 받은 차례로 쌓는다. 거부하는 대역에서도 시도는 쌓는다. */
  writes: string[];
  restore(): void;
}

/** 클립보드 대역이다. `allow` 는 resolve, `deny` 는 `NotAllowedError` 로 reject, `none` 은 `navigator.clipboard` 를 지운다. 기본은 `allow` 다. */
export function installClipboardDouble(options: { mode?: "allow" | "deny" | "none" } = {}): ClipboardDouble {
  const mode = options.mode ?? "allow";
  const writes: string[] = [];
  const undo =
    mode === "none"
      ? removeFromNavigator("clipboard")
      : replaceProperty(navigator, "clipboard", {
          writeText: async (text: string): Promise<void> => {
            writes.push(String(text));
            if (mode === "deny") throw new DOMException("", "NotAllowedError");
          },
        });
  return { writes, restore: trackRestore(undo) };
}

export interface ShareDouble {
  /** `navigator.share` 로 받은 인자를 받은 차례로 쌓는다. */
  calls: ShareData[];
  restore(): void;
}

/** 시스템 공유 대역이다. `supported: false` 는 `share`·`canShare` 를 지운다. `outcome: 'abort'` 는 `AbortError` 로 reject 한다. */
export function installShareDouble(options: { supported?: boolean; outcome?: "resolve" | "abort" } = {}): ShareDouble {
  const calls: ShareData[] = [];
  if (options.supported === false) {
    const undo = [removeFromNavigator("share"), removeFromNavigator("canShare")];
    return {
      calls,
      restore: trackRestore(() => {
        for (const fn of undo.slice().reverse()) fn();
      }),
    };
  }
  const undo = [
    replaceProperty(navigator, "share", async (data: ShareData): Promise<void> => {
      calls.push(data);
      if (options.outcome === "abort") throw new DOMException("", "AbortError");
    }),
    replaceProperty(navigator, "canShare", () => true),
  ];
  return {
    calls,
    restore: trackRestore(() => {
      for (const fn of undo.slice().reverse()) fn();
    }),
  };
}

export interface DownloadClick {
  /** 눌린 `a` 의 `href` 다. 내려받기 주소(`blob:` 글)다. */
  href: string;
  download: string;
}

export interface DownloadDouble {
  /** `URL.createObjectURL` 로 받은 Blob 을 받은 차례로 쌓는다. */
  objectUrlBlobs: Blob[];
  revoked: string[];
  /** `HTMLAnchorElement.prototype.click` 호출을 받은 차례로 쌓는다. 실제 이동은 하지 않는다. */
  clicks: DownloadClick[];
  restore(): void;
}

/** 내려받기 대역이다. `createObjectURL` 은 `blob:omikuji-test/<번호>` 를 낸다. */
export function installDownloadDouble(): DownloadDouble {
  const objectUrlBlobs: Blob[] = [];
  const revoked: string[] = [];
  const clicks: DownloadClick[] = [];
  const undo = [
    replaceProperty(URL, "createObjectURL", (blob: Blob): string => {
      objectUrlBlobs.push(blob);
      return `blob:omikuji-test/${objectUrlBlobs.length}`;
    }),
    replaceProperty(URL, "revokeObjectURL", (url: string): void => {
      revoked.push(String(url));
    }),
    replaceProperty(HTMLAnchorElement.prototype, "click", function click(this: HTMLAnchorElement): void {
      clicks.push({ href: this.href, download: this.download });
    }),
  ];
  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
    keepRevokeCallable();
  });
  return { objectUrlBlobs, revoked, clicks, restore };
}

export interface AdWatch {
  /** 감시를 놓은 뒤 문서에 붙은 `script[src]` 주소를 붙은 차례로 모은 값이다. 감시를 걷으면 그 `script` 요소도 문서에서 뗀다. */
  scriptSrcs(): string[];
  /** 감시를 놓은 뒤 `fetch` 가 받은 주소를 받은 차례로 모은 값이다. */
  fetchUrls(): string[];
  /** `window.googletag` 가 있는가. */
  googletagPresent(): boolean;
  /** 스크립트 주소와 `fetch` 주소 가운데 광고 호스트(`AD_HOST_RE`)에 맞는 것이다. 광고 요청이 없으면 빈 배열이다. */
  adRequests(): string[];
  restore(): void;
}

function urlOf(arg: unknown): string {
  if (typeof arg === "string") return arg;
  if (arg instanceof URL) return arg.href;
  if (typeof arg === "object" && arg !== null && "url" in arg) return String((arg as { url: unknown }).url);
  return "";
}

/** 광고 요청 감시를 놓는다. `fetch` 는 받은 주소만 기록하고 그대로 원래 `fetch` 로 넘긴다. */
export function installAdWatch(): AdWatch {
  const seenScripts: Element[] = [];
  const seenFetches: string[] = [];
  const remember = (node: Node): void => {
    if (!(node instanceof Element)) return;
    const scripts = node.matches("script[src]") ? [node] : [];
    for (const script of [...scripts, ...node.querySelectorAll("script[src]")]) seenScripts.push(script);
  };
  const observer = new MutationObserver((records) => {
    for (const mutation of records) for (const node of mutation.addedNodes) remember(node);
  });
  observer.observe(document, { childList: true, subtree: true });

  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  const undoFetch = replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
    seenFetches.push(urlOf(args[0]));
    return inner(...args);
  });

  const scriptSrcs = (): string[] => {
    for (const mutation of observer.takeRecords()) for (const node of mutation.addedNodes) remember(node);
    return [...new Set(seenScripts)].map((script) => script.getAttribute("src") ?? "");
  };
  const restore = trackRestore(() => {
    scriptSrcs();
    observer.disconnect();
    for (const script of seenScripts) script.remove();
    undoFetch();
  });
  return {
    scriptSrcs,
    fetchUrls: () => [...seenFetches],
    googletagPresent: () => "googletag" in window,
    adRequests: () => [...scriptSrcs(), ...seenFetches].filter((url) => AD_HOST_RE.test(url)),
    restore,
  };
}

const GA4_HOSTS = ["googletagmanager.com", "google-analytics.com", "analytics.google.com"] as const;

/**
 * 지금 `fetch` 를 감싸 GA4 주소로 가는 호출을 센다. 그 호출은 밖으로 보내지 않고 나머지는 원래 `fetch` 로 넘긴다.
 * 에픽 20261102 의 요청 세기(`installRequestCounters`)는 `fetch` 전체를 덮어쓰고 가짜 서버도 `fetch` 를 통째로 바꾼다.
 * 그래서 동의 거부 문맥에서는 가짜 서버를 놓은 뒤에 이것을 놓아 GA4 주소 호출만 따로 센다.
 */
export function watchGa4Fetch(): { count(): number } {
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  let count = 0;
  const undo = replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
    if (GA4_HOSTS.some((name) => urlOf(args[0]).includes(name))) {
      count += 1;
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return inner(...args);
  });
  trackRestore(undo);
  return { count: () => count };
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

/** 누르고 있기·복사 표시 되돌리기·기다림을 옮기는 가짜 타이머다(테스트 계획 1절 「누르고 있기」). `resetWidgetWorld()` 가 되돌린다. */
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

/** 시험 전용 저장 키다. 소리 선택 키(`omikuji:sound`)와 겹치지 않는다. */
export const PRIVATE_BIRTH_KEY = "test:private-birth";
export const PRIVATE_WISH_KEY = "test:private-wish";

/** 생년월일·소원 꼴 글을 `localStorage` 와 `sessionStorage` 에 미리 넣는다. 화면 밖 저장 값이 새는지 `leaks()` 로 보려는 것이다. */
export function seedPrivateTexts(): void {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    storage.setItem(PRIVATE_BIRTH_KEY, BIRTH_TEXT);
    storage.setItem(PRIVATE_WISH_KEY, WISH_TEXT);
  }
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
