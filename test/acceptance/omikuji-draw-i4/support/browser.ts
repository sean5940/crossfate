/**
 * jsdom 에 없는 브라우저 기능의 대역이다(앞 증분 계획 1절 「화면에 들어옴」·「캔버스·내려받기 대역」·「오디오·진동 대역」). jsdom 시험에서만 부른다.
 * 앞 증분 대역을 다시 내보내고 이 에픽이 더하는 대역만 여기 둔다. 놓은 대역은 모두 `resetWidgetWorld()` 가 걷는다.
 *
 * 이 파일이 더하는 것:
 * - `placeStubAudio(options)`: ADR-0044 6절 `stubAudio()` 를 놓고 걷기 목록에 올린다. `created`·`plays` 는 `new Audio(src)`·`play()` 의 `src` 기록이다.
 * - `logStubAudioPlays(log)`: 이미 놓인 `stubAudio` 의 `play()` 를 감싸 `audio.play` 항목을 이벤트 기록에도 쌓는다. 이동 기록과 앞뒤를 묻으려는 것이다.
 * - `recordDrawImage()`: 이미 놓인 캔버스 대역의 2D 문맥을 감싸 `drawImage(img, ...args)` 의 `img.src` 와 숫자 인자를 모은다(TC-004).
 * - `collectRuntimeErrors()`: `console.error`(시험 도구의 act 경고는 뺀다)와 처리하지 않은 거부를 모은다(TC-007 (마)).
 */

import { vi } from "vitest";

import { stubAudio, type StubAudioOptions } from "@/test-support/omikuji";

import { replaceProperty, trackRestore } from "../../omikuji-draw/support/browser-doubles";

import type { EventLog } from "./ga4";
import { pathOf } from "./helpers";

export {
  advance,
  createMemoryStorage,
  createThrowingStorage,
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
  resetBrowserDoubles,
  resetWidgetWorld,
  reveal,
  seedPrivateTexts,
  useFakeClock,
  watchGa4Fetch,
} from "../../omikuji-draw-i3/support/browser";
export { installNavigation, navigationModule, pushSpy, replaceSpy } from "./navigation";

export type AudioStub = ReturnType<typeof stubAudio>;

/** `stubAudio(options)` 를 놓는다. 걷기는 반환값의 `restore()` 나 `resetBrowserDoubles()` 다. */
export function placeStubAudio(options: StubAudioOptions = {}): AudioStub {
  const audio = stubAudio(options);
  const restore = trackRestore(() => audio.restore());
  return { created: audio.created, plays: audio.plays, restore };
}

/** 이미 놓인 `stubAudio` 대역의 `play()` 를 감싸 `log` 에 `audio.play` 항목(상세는 `src` 경로)으로도 쌓는다. */
export function logStubAudioPlays(log: EventLog): void {
  const ctor = (globalThis as { Audio?: { prototype: { play: (this: { src: string }) => Promise<void> } } }).Audio;
  if (ctor === undefined) return;
  const inner = ctor.prototype.play;
  const undo = replaceProperty(ctor.prototype, "play", function play(this: { src: string }) {
    log.add("audio.play", pathOf(this.src));
    return inner.call(this);
  });
  trackRestore(undo);
}

export interface DrawImageCall {
  /** 그림의 `src` 경로(`pathOf`)다. */
  src: string;
  /** 그림 뒤의 인자다. 다섯 인자 꼴이면 `[dx, dy, dw, dh]` 다. */
  args: number[];
}

/** `drawImage` 인자에서 그리는 너비·높이를 꺼낸다. 다섯 인자 꼴은 3·4번째, 아홉 인자 꼴은 7·8번째다. 크기를 주지 않았으면 null 이다. */
export function drawnSizeOf(call: DrawImageCall): { dw: number; dh: number } | null {
  if (call.args.length >= 8) return { dw: call.args[6] as number, dh: call.args[7] as number };
  if (call.args.length >= 4) return { dw: call.args[2] as number, dh: call.args[3] as number };
  return null;
}

/** 이미 놓인 캔버스 대역의 2D 문맥을 감싸 `drawImage` 호출을 모은다. 캔버스 대역을 먼저 놓는다. */
export function recordDrawImage(): { calls: DrawImageCall[] } {
  const calls: DrawImageCall[] = [];
  const inner = HTMLCanvasElement.prototype.getContext;
  const wrapped = new WeakMap<object, object>();
  const undo = replaceProperty(HTMLCanvasElement.prototype, "getContext", function getContext(this: HTMLCanvasElement, ...rest: unknown[]) {
    const context = (inner as (...args: unknown[]) => unknown).apply(this, rest);
    if (context === null || typeof context !== "object") return context;
    let proxy = wrapped.get(context);
    if (proxy === undefined) {
      proxy = new Proxy(context, {
        get: (target, prop) => {
          const value = (target as Record<string | symbol, unknown>)[prop];
          if (prop !== "drawImage" || typeof value !== "function") return value;
          return (img: unknown, ...args: unknown[]) => {
            calls.push({ src: pathOf(String((img as { src?: unknown } | null)?.src ?? "")), args: args.map(Number) });
            return (value as (...all: unknown[]) => unknown).call(target, img, ...args);
          };
        },
      });
      wrapped.set(context, proxy);
    }
    return proxy;
  });
  trackRestore(undo);
  return { calls };
}

export interface RuntimeErrors {
  errors: string[];
  restore(): void;
}

/** `console.error` 와 처리하지 않은 거부를 모은다. 시험 도구가 내는 act 경고는 화면 오류가 아니라서 뺀다. */
export function collectRuntimeErrors(): RuntimeErrors {
  const errors: string[] = [];
  const spy = vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
    const text = args.map(String).join(" ");
    if (!/not wrapped in act|inside a test was not/.test(text)) errors.push(text);
  });
  const onWindow = (event: PromiseRejectionEvent): void => {
    errors.push(`unhandledrejection: ${String(event.reason)}`);
    event.preventDefault();
  };
  const onProcess = (reason: unknown): void => {
    errors.push(`unhandledRejection: ${String(reason)}`);
  };
  window.addEventListener("unhandledrejection", onWindow);
  process.on("unhandledRejection", onProcess);
  const restore = trackRestore(() => {
    spy.mockRestore();
    window.removeEventListener("unhandledrejection", onWindow);
    process.off("unhandledRejection", onProcess);
  });
  return { errors, restore };
}
