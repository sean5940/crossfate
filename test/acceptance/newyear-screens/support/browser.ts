/** 신년 화면을 jsdom 에 그리는 시험이 쓰는 대역과 조작 함수다. */
import { act, cleanup, fireEvent, render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, vi } from "vitest";

import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

import type { Locale } from "../fixtures/samples";
import { glbUrls } from "./reading";

export function show(locale: Locale, element: ReactElement): RenderResult {
  cleanup();
  return render(withI18nProvider(locale, element));
}

/** 밀린 약속과 0ms 타이머를 흘려보낸다. 진짜 시계에서만 쓴다. */
export async function settle(rounds = 3): Promise<void> {
  for (let round = 0; round < rounds; round += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
}

// 시험이 가짜 시계를 켜도 기다릴 수 있게 진짜 시계를 잡아 둔다.
const realSetTimeout = globalThis.setTimeout.bind(globalThis);
const realNow = Date.now.bind(Date);

/** `done` 이 참이 될 때까지 진짜 시간으로 잠깐씩 기다린다. 끝내 참이 아니면 그냥 돌아오고 뒤 단언이 잡는다. */
export async function until(done: () => boolean, limitMs = 2_000): Promise<void> {
  const end = realNow() + limitMs;
  while (!done() && realNow() < end) {
    await act(async () => {
      await new Promise((resolve) => realSetTimeout(resolve, 5));
    });
  }
}

// ---------------------------------------------------------------- 누르기

export interface ClickOutcome {
  /** 화면 코드가 기본 이동을 막았는지다. */
  prevented: boolean;
}

/**
 * 요소를 누른다. jsdom 은 링크 이동을 구현하지 않으므로 링크면 화면 코드가 모두 돈 뒤 window 에서
 * 기본 동작을 막고 그 전 상태를 돌려준다. 단추와 입력 칸의 기본 동작(제출·고르기)은 그대로 둔다.
 */
export async function click(target: Element, onArrive?: () => void): Promise<ClickOutcome> {
  let prevented = false;
  const last = (event: Event) => {
    prevented = event.defaultPrevented;
    onArrive?.();
    if (target.closest("a[href]") !== null) event.preventDefault();
  };
  window.addEventListener("click", last);
  try {
    fireEvent.click(target);
  } finally {
    window.removeEventListener("click", last);
  }
  return { prevented };
}

/** UX Key 가 붙은 요소가 감싼 것이면 안의 입력 칸을 찾는다. */
export function fieldOf(target: Element): HTMLInputElement | HTMLSelectElement {
  const found = target.matches("input, select") ? target : target.querySelector("input, select");
  expect(found, "입력 칸").not.toBeNull();
  return found as HTMLInputElement | HTMLSelectElement;
}

/** 켜고 끄는 칸을 원하는 값으로 맞춘다. 라디오·체크박스·누름 단추를 모두 다룬다. */
export async function choose(target: Element): Promise<void> {
  const input = target.matches("input") ? target : target.querySelector('input[type="radio"], input[type="checkbox"]');
  await click(input ?? target);
}

// ---------------------------------------------------------------- 동의와 이벤트

const TRANSPORT_KEYS = new Set([
  "page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type", "send_to",
]);

export interface SentEvent {
  name: string;
  params: Record<string, unknown>;
}

export type Probe = ReturnType<typeof installGtagProbe>;

/** 나간 이벤트다. 전송 모듈이 모든 이벤트에 붙이는 키는 뺀다. */
export function eventsOf(probe: Probe): SentEvent[] {
  return probe.calls
    .filter((call) => call.command === "event")
    .map((call) => ({
      name: call.name ?? "",
      params: Object.fromEntries(Object.entries(call.params ?? {}).filter(([key]) => !TRANSPORT_KEYS.has(key))),
    }));
}

export const named = (probe: Probe, name: string): Record<string, unknown>[] =>
  eventsOf(probe).filter((event) => event.name === name).map((event) => event.params);

/** 이벤트 매개변수에 `words` 의 글이 하나도 없는지 본다. */
export function expectNoLeak(probe: Probe, words: readonly string[], where: string): void {
  const sent = JSON.stringify(eventsOf(probe).map((event) => Object.values(event.params))).toLowerCase();
  for (const word of words) expect(sent.includes(word.toLowerCase()), `${where}: 이벤트 값에 「${word}」`).toBe(false);
}

// ---------------------------------------------------------------- 전역 대역

const undo: (() => void)[] = [];
const undoAfterUnmount: (() => void)[] = [];

/**
 * 시험이 바꾼 전역을 모두 되돌리고 화면을 뗀다. `afterEach` 와 한 시험 안의 경우 사이에서 부른다.
 * 시험 진입점은 화면을 뗄 때 자기 전역을 되돌리므로 그 위에 얹은 대역을 먼저 걷는다.
 */
export function restoreBrowser(): void {
  for (const restore of undo.splice(0).reverse()) restore();
  cleanup();
  for (const restore of undoAfterUnmount.splice(0).reverse()) restore();
}

/** `restoreBrowser` 가 부를 되돌리기를 더한다. */
export const onRestore = (restore: () => void): void => void undo.push(restore);

/** `undefined` 를 주면 그 속성이 없는 브라우저가 된다. */
export function setGlobal(target: object, name: string, value: unknown): void {
  const owned = Object.getOwnPropertyDescriptor(target, name);
  if (value === undefined) Reflect.deleteProperty(target, name);
  else Object.defineProperty(target, name, { configurable: true, writable: true, value });
  undo.push(() => {
    if (owned) Object.defineProperty(target, name, owned);
    else Reflect.deleteProperty(target, name);
  });
}

export function gtag(consent: "granted" | "denied"): Probe {
  const probe = installGtagProbe({ consent });
  undo.push(() => probe.restore());
  return probe;
}

/** jsdom 이 문서 이동을 못 한다고 알리는 글이다. 화면이 `location.assign` 으로 옮길 때 난다. */
const JSDOM_NAVIGATION = /not implemented: navigation/i;

/** 오류 로그를 모은다. 화면이 예외 없이 도는지 볼 때 쓴다. jsdom 의 이동 알림은 오류로 세지 않는다. */
export function watchErrors() {
  const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
  undo.push(() => spy.mockRestore());
  const lines = () => spy.mock.calls.map((args) => args.map(String).join(" "));
  return {
    navigations: () => lines().filter((line) => JSDOM_NAVIGATION.test(line)).length,
    expectNone(where: string) {
      expect(lines().filter((line) => !JSDOM_NAVIGATION.test(line)), `${where}: console.error`).toEqual([]);
    },
  };
}

/** 요청 주소를 적고 `answer` 가 낸 응답을 준다. 진입점이 fetch 를 바꾼 뒤에 부르면 그 위에 한 겹을 더한다. */
export function recordFetch(passThrough = false): string[] {
  const urls: string[] = [];
  const before = globalThis.fetch;
  setGlobal(globalThis, "fetch", async (target: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    urls.push(typeof target === "string" ? target : target instanceof URL ? target.href : target.url);
    return passThrough ? before(target, init) : new Response("", { status: 404 });
  });
  return urls;
}

/** 문서의 모든 src·href·srcset 과 적어 둔 요청에 3D 원본 주소가 없는지 본다. */
export function expectNoGlbInDocument(requested: readonly string[], where: string): void {
  const urls = [...requested];
  for (const element of document.querySelectorAll("[src], [href], [srcset]")) {
    for (const name of ["src", "href", "srcset"]) {
      const value = element.getAttribute(name);
      if (value !== null) urls.push(...(name === "srcset" ? value.split(/,\s+/).map((one) => one.split(/\s+/)[0] ?? "") : [value]));
    }
  }
  expect(glbUrls(urls), `${where}: 3D 원본 요청`).toEqual([]);
}

/** 카카오 SDK `<script>` 가 붙으면 받기에 성공했거나 실패했다고 알린다. jsdom 은 스크립트를 받지 않는다. */
export function answerKakaoScript(type: "load" | "error"): void {
  const seen = new Set<Element>();
  const answer = () => {
    for (const script of document.querySelectorAll('script[src*="kakao"]')) {
      if (seen.has(script)) continue;
      seen.add(script);
      queueMicrotask(() => act(() => void script.dispatchEvent(new Event(type))));
    }
  };
  const observer = new MutationObserver(answer);
  observer.observe(document, { childList: true, subtree: true });
  undoAfterUnmount.push(() => {
    observer.disconnect();
    for (const script of seen) script.remove();
  });
}

/** `captureOutgoingShares` 가 놓은 카카오 대역에 SDK 초기화 함수를 더한다. */
export function addKakaoInit(): void {
  const kakao = (window as unknown as { Kakao?: Record<string, unknown> }).Kakao;
  expect(kakao, "카카오 대역").toBeDefined();
  let initialized = false;
  Object.assign(kakao!, {
    init: () => {
      initialized = true;
    },
    isInitialized: () => initialized,
  });
}

/**
 * `run` 동안 전역 `Uint8Array` 를 Node 것으로 둔다. jsdom 환경의 것은 다른 realm 이라
 * 그림을 굽는 모듈이 `TextEncoder` 가 낸 바이트를 배열로 알아보지 못한다.
 */
export async function withNodeBytes<T>(run: () => Promise<T>): Promise<T> {
  const before = globalThis.Uint8Array;
  globalThis.Uint8Array = new TextEncoder().encode("").constructor as Uint8ArrayConstructor;
  try {
    return await run();
  } finally {
    globalThis.Uint8Array = before;
  }
}

export interface Clipboard {
  readonly texts: string[];
}

export function installClipboard(): Clipboard {
  const texts: string[] = [];
  setGlobal(window.navigator, "clipboard", {
    writeText: async (text: string) => {
      texts.push(text);
    },
  });
  return { texts };
}

export interface Viewport {
  /** 요소와 그 안팎의 관찰 대상을 화면에 들인다. */
  enter(target: Element): void;
}

/** jsdom 에 없는 `IntersectionObserver` 대역이다. */
export function installViewport(): Viewport {
  type Callback = (entries: unknown[], observer: unknown) => void;
  const observers: { callback: Callback; targets: Set<Element>; self: unknown }[] = [];
  class FakeIntersectionObserver {
    private readonly targets = new Set<Element>();
    constructor(callback: Callback) {
      observers.push({ callback, targets: this.targets, self: this });
    }
    observe(target: Element) {
      this.targets.add(target);
    }
    unobserve(target: Element) {
      this.targets.delete(target);
    }
    disconnect() {
      this.targets.clear();
    }
    takeRecords() {
      return [];
    }
  }
  setGlobal(globalThis, "IntersectionObserver", FakeIntersectionObserver);
  return {
    enter(target) {
      act(() => {
        for (const { callback, targets, self } of observers) {
          for (const seen of [...targets]) {
            if (!seen.contains(target) && !target.contains(seen)) continue;
            callback([{ target: seen, isIntersecting: true, intersectionRatio: 1 }], self);
          }
        }
      });
    },
  };
}
