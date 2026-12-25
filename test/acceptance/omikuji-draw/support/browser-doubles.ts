/**
 * jsdom 에 없는 브라우저 기능의 대역이다 (테스트 계획 1절 「센서 문맥」·「화면에 들어옴」과 TC-009 의 캔버스 대역).
 *
 * - `installMotion(kind)`: 센서 문맥 넷. `motion(x, y, z, rotation)` 이 `devicemotion` 표본 하나를 만든다.
 * - `installIntersectionObserver()`: `reveal(el, ratio)` 로 관찰 중인 요소에 `{ isIntersecting: true, intersectionRatio }` 를 보낸다.
 * - `installCanvasDouble({ toBlobNull })`: `HTMLCanvasElement` 의 2D 문맥이 `fillText`·`drawImage` 를 기록한다.
 *   `document.fonts.load` 와 `HTMLImageElement.prototype.decode` 도 resolve 하는 대역으로 바꾼다.
 *
 * 놓는 함수는 모두 되돌리는 `restore` 를 가진 값을 낸다. 시험은 `afterEach` 에서 `resetBrowserDoubles()` 로 한꺼번에 걷는다
 * (놓은 차례의 거꾸로 되돌린다). 원래 전역이 없었으면 지운다.
 */

import { act } from "@testing-library/react";
import { vi } from "vitest";

const restores: Array<() => void> = [];

/** `host[key]` 를 `value` 로 바꾸고 되돌리는 함수를 낸다. 원래 속성이 없었으면 되돌릴 때 지운다. */
export function replaceProperty(host: object, key: string, value: unknown): () => void {
  const original = Object.getOwnPropertyDescriptor(host, key);
  Object.defineProperty(host, key, { configurable: true, writable: true, value });
  return () => {
    if (original) Object.defineProperty(host, key, original);
    else Reflect.deleteProperty(host, key);
  };
}

/** `host[key]` 를 지우고 되돌리는 함수를 낸다. */
export function removeProperty(host: object, key: string): () => void {
  const original = Object.getOwnPropertyDescriptor(host, key);
  Reflect.deleteProperty(host, key);
  return () => {
    if (original) Object.defineProperty(host, key, original);
  };
}

/**
 * 내려받기 대역을 걷은 뒤에 `URL.revokeObjectURL` 이 없으면 빈 함수를 남긴다.
 * 이미지 저장은 1초 뒤 타이머에서 이 함수를 부르는데 jsdom 에는 없다. 없이 두면 시험이 모두 통과해도 늦은 타이머가 던져 실행이 실패로 끝난다.
 */
export function keepRevokeCallable(): void {
  if (typeof URL.revokeObjectURL === "function") return;
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, writable: true, value: () => undefined });
}

/** 대역 한 벌의 되돌리기를 등록하고 한 번만 도는 `restore` 를 낸다. */
export function trackRestore(undo: () => void): () => void {
  let done = false;
  const restore = () => {
    if (done) return;
    done = true;
    undo();
    const at = restores.indexOf(restore);
    if (at >= 0) restores.splice(at, 1);
  };
  restores.push(restore);
  return restore;
}

/** 놓인 브라우저 대역을 모두 걷는다. 이 파일과 `result-doubles.ts` 가 놓은 것이 모두 들어 있다. */
export function resetBrowserDoubles(): void {
  for (const restore of restores.slice().reverse()) restore();
  restores.length = 0;
}

export type MotionKind = "available-ios" | "denied-ios" | "available-android" | "none";

export interface MotionDouble {
  kind: MotionKind;
  /** iOS 문맥 둘의 `DeviceMotionEvent.requestPermission` 대역이다. 안드로이드·없음 문맥은 null 이다. */
  requestPermission: ReturnType<typeof vi.fn<() => Promise<"granted" | "denied">>> | null;
  restore(): void;
}

/** 센서 문맥을 놓는다. 세 문맥 모두 `(pointer: coarse)` 에 참을 내고 `none` 은 `DeviceMotionEvent` 를 지우고 거짓을 낸다. */
export function installMotion(kind: MotionKind): MotionDouble {
  const undo: Array<() => void> = [];
  let requestPermission: MotionDouble["requestPermission"] = null;

  if (kind === "none") {
    undo.push(removeProperty(window, "DeviceMotionEvent"));
  } else {
    class DeviceMotionEventDouble {}
    if (kind !== "available-android") {
      requestPermission = vi.fn(async (): Promise<"granted" | "denied"> => (kind === "denied-ios" ? "denied" : "granted"));
      (DeviceMotionEventDouble as unknown as { requestPermission: unknown }).requestPermission = requestPermission;
    }
    undo.push(replaceProperty(window, "DeviceMotionEvent", DeviceMotionEventDouble));
  }

  const coarse = kind !== "none";
  undo.push(
    replaceProperty(window, "matchMedia", (query: string) => ({
      matches: /\(pointer:\s*coarse\)/.test(query) ? coarse : false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    })),
  );

  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
  });
  return { kind, requestPermission, restore };
}

/** `devicemotion` 표본 하나다. 가속도 둘은 같은 값이고 `rotationRate` 세 칸은 `rotation` 이다. */
export function motion(x: number, y: number, z: number, rotation = 77.777): Event {
  const event = new Event("devicemotion");
  return Object.assign(event, {
    acceleration: { x, y, z },
    accelerationIncludingGravity: { x, y, z },
    rotationRate: { alpha: rotation, beta: rotation, gamma: rotation },
    interval: 16,
  });
}

export interface ShakeEventsOptions {
  /** 앞서 보낸 표본 수다. 영 표본과 진폭 표본이 번갈아 가게 이어 붙일 때 준다. 기본 0 이다. */
  offset?: number;
  rotation?: number;
}

/** `motion(0,0,0)` 과 `motion(amp,0,0)` 을 번갈아 `count` 개 만든다. `offset` 이 짝수면 영 표본으로 시작한다. */
export function shakeEvents(amp: number, count: number, options: ShakeEventsOptions = {}): Event[] {
  const { offset = 0, rotation } = options;
  return Array.from({ length: count }, (_, i) => ((i + offset) % 2 === 0 ? motion(0, 0, 0, rotation) : motion(amp, 0, 0, rotation)));
}

/** 표본을 하나씩 `act` 안에서 `window` 에 보낸다. 표본마다 화면 상태가 갱신된 뒤 다음 표본이 간다. */
export function sendMotion(events: readonly Event[]): void {
  for (const event of events) {
    act(() => {
      window.dispatchEvent(event);
    });
  }
}

export interface IntersectionObserverDouble {
  /** `observe` 로 받은 요소를 받은 차례로 쌓는다. 관찰을 멈춰도 지우지 않는다. */
  observed: Element[];
  /** 생성자에 받은 옵션을 만든 차례로 쌓는다. */
  options: Array<IntersectionObserverInit | undefined>;
  /** `el` 을 지금 관찰 중인 관찰자의 콜백을 한 번씩 부른다. 관찰하지 않거나 `disconnect` 한 요소에는 부르지 않는다. */
  reveal(el: Element, ratio: number): void;
  restore(): void;
}

const activeObservers: IntersectionObserverDouble[] = [];

/** `IntersectionObserver` 대역을 놓는다. */
export function installIntersectionObserver(): IntersectionObserverDouble {
  const observed: Element[] = [];
  const options: Array<IntersectionObserverInit | undefined> = [];

  interface Instance {
    callback: IntersectionObserverCallback;
    targets: Set<Element>;
  }
  const instances: Instance[] = [];

  class ObserverDouble {
    readonly root = null;
    readonly rootMargin = "0px";
    readonly thresholds: readonly number[] = [];
    private readonly self: Instance;

    constructor(callback: IntersectionObserverCallback, init?: IntersectionObserverInit) {
      this.self = { callback, targets: new Set() };
      instances.push(this.self);
      options.push(init);
    }
    observe(target: Element): void {
      observed.push(target);
      this.self.targets.add(target);
    }
    unobserve(target: Element): void {
      this.self.targets.delete(target);
    }
    disconnect(): void {
      this.self.targets.clear();
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  const undo = replaceProperty(window, "IntersectionObserver", ObserverDouble);
  const restore = trackRestore(() => {
    undo();
    const at = activeObservers.indexOf(double);
    if (at >= 0) activeObservers.splice(at, 1);
  });
  const double: IntersectionObserverDouble = {
    observed,
    options,
    reveal(el, ratio) {
      for (const instance of instances.slice()) {
        if (!instance.targets.has(el)) continue;
        const entry = { target: el, isIntersecting: true, intersectionRatio: ratio, time: 0 } as unknown as IntersectionObserverEntry;
        act(() => {
          instance.callback([entry], instance as unknown as IntersectionObserver);
        });
      }
    },
    restore,
  };
  activeObservers.push(double);
  return double;
}

/** 놓인 관찰자 대역 모두에 `reveal` 을 보낸다. 대역 하나만 놓았다면 그 핸들의 `reveal` 과 같다. */
export function reveal(el: Element, ratio: number): void {
  for (const double of activeObservers.slice()) double.reveal(el, ratio);
}

/** 캔버스 하나에서 모은 그리기 기록이다. */
export interface CanvasRecord {
  canvas: HTMLCanvasElement;
  /** `fillText(text)` 로 받은 글을 받은 차례로 모은 값이다. */
  fillTexts: string[];
  /** `drawImage(img)` 로 받은 그림의 `src` 를 받은 차례로 모은 값이다. */
  drawnSources: string[];
}

export interface CanvasDouble {
  /** `getContext('2d')` 를 부른 캔버스마다 하나씩, 처음 부른 차례로 쌓는다. */
  canvases: CanvasRecord[];
  /** 모든 캔버스의 `fillText` 글을 이은 배열이다. */
  fillTexts(): string[];
  /** 모든 캔버스의 `drawImage` 그림 `src` 를 이은 배열이다. */
  drawnSources(): string[];
  /** `toBlob(cb, type)` 으로 받은 `type` 을 받은 차례로 모은 값이다. 안 줬으면 빈 글이다. */
  blobTypes: string[];
  /** `document.fonts.load` 로 받은 글꼴 글을 받은 차례로 모은 값이다. */
  fontLoads: string[];
  restore(): void;
}

export interface CanvasDoubleOptions {
  /** 참이면 `toBlob` 이 `null` 로 콜백을 불러 `renderShareImage` 가 실패하게 한다. */
  toBlobNull?: boolean;
}

/** 캔버스·글꼴·그림 디코딩 대역을 놓는다. 2D 문맥은 알려진 그리기 호출 말고도 모든 메서드를 아무 일 없이 받는다. */
export function installCanvasDouble(options: CanvasDoubleOptions = {}): CanvasDouble {
  const canvases: CanvasRecord[] = [];
  const blobTypes: string[] = [];
  const fontLoads: string[] = [];
  const records = new Map<HTMLCanvasElement, CanvasRecord>();
  const undo: Array<() => void> = [];

  function contextFor(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    let record = records.get(canvas);
    if (record === undefined) {
      record = { canvas, fillTexts: [], drawnSources: [] };
      records.set(canvas, record);
      canvases.push(record);
    }
    const known = record;
    const stored: Record<string | symbol, unknown> = {
      fillText: (text: unknown) => {
        known.fillTexts.push(String(text));
      },
      drawImage: (img: unknown) => {
        known.drawnSources.push(String((img as { src?: unknown } | null)?.src ?? ""));
      },
      measureText: (text: unknown) => ({ width: String(text).length * 10 }),
    };
    return new Proxy(stored, {
      get: (target, prop) => (prop in target ? target[prop] : () => undefined),
    }) as unknown as CanvasRenderingContext2D;
  }

  const contexts = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();
  undo.push(
    replaceProperty(HTMLCanvasElement.prototype, "getContext", function getContext(this: HTMLCanvasElement, kind: string) {
      if (kind !== "2d") return null;
      let context = contexts.get(this);
      if (context === undefined) {
        context = contextFor(this);
        contexts.set(this, context);
      }
      return context;
    }),
  );
  undo.push(
    replaceProperty(HTMLCanvasElement.prototype, "toBlob", function toBlob(callback: BlobCallback, type?: string) {
      blobTypes.push(type ?? "");
      callback(options.toBlobNull === true ? null : new Blob([], { type: type ?? "image/png" }));
    }),
  );
  undo.push(
    replaceProperty(document, "fonts", {
      load: async (font: string) => {
        fontLoads.push(String(font));
        return [];
      },
      ready: Promise.resolve(),
      check: () => true,
    }),
  );
  undo.push(replaceProperty(HTMLImageElement.prototype, "decode", async () => undefined));

  const restore = trackRestore(() => {
    for (const fn of undo.slice().reverse()) fn();
  });
  return {
    canvases,
    fillTexts: () => canvases.flatMap((record) => record.fillTexts),
    drawnSources: () => canvases.flatMap((record) => record.drawnSources),
    blobTypes,
    fontLoads,
    restore,
  };
}
