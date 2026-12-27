/**
 * ko-omikuji-2026-11 jsdom 시험이 함께 쓰는 도우미다. jsdom 시험에서만 부른다.
 *
 * - `installAssignSpy()`: 전역 `location` 을 `assign` 만 `vi.fn()` 으로 바꾼 대리 객체로 갈아 끼운다. 나머지는 실제 `location` 에 맡긴다.
 *   jsdom 의 `location.assign` 은 바꿀 수 없는 속성이라 대리 객체를 쓴다(epic-20261102 `installLocationRecorder` 와 같은 길).
 *   화면이 막지 않은 링크 누름도 같은 자리에 적는다. 앱 안에서 옮기는 링크는 `location.assign` 을 부르지 않는다.
 * - `eventsOf(probe)`: GA4 대역 호출 가운데 이벤트만이다(테스트 계획 1절 「GA4 대역」 의 `events()`).
 * - `sentValues(call)`: 이벤트 매개변수에서 gtag 제어 키와 GA4 페이지 기본 칸을 뺀 「실은 값」 이다(constants.ts `GA4_PAGE_KEYS` 주석).
 * - `installBrowserStubs()`: 뽑기 화면 패널이 읽는 `matchMedia`·`IntersectionObserver` 대역이다.
 * - `entryParts(root)`: 입구 링크·안내·입구 묶음을 찾는다. 없으면 null 칸으로 돌려준다.
 *
 * 다른 task 몫 값을 견주는 단언은 여기에 두지 않는다(plan-qa-07). 각 TC 가 자기 단언을 쓴다.
 */

import { vi, type Mock } from "vitest";

import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";
import { recordLinkMoves } from "@/test-support/link-moves";

import { ENTRY, GA4_PAGE_KEYS, GTAG_CONTROL_KEYS, LEAD, allByKey, commonAncestor } from "./constants";

export interface AssignSpy {
  assign: Mock<(url: string | URL) => void>;
  restore(): void;
}

export function installAssignSpy(): AssignSpy {
  const host = globalThis as object;
  const original = Object.getOwnPropertyDescriptor(host, "location");
  const real = window.location;
  const assign = vi.fn<(url: string | URL) => void>();
  const proxy = new Proxy({} as Location, {
    get(_target, prop) {
      if (prop === "assign") return assign;
      const value = Reflect.get(real, prop, real) as unknown;
      return typeof value === "function" ? value.bind(real) : value;
    },
    set(_target, prop, value) {
      return Reflect.set(real, prop, value, real);
    },
  });
  Object.defineProperty(host, "location", { configurable: true, writable: true, value: proxy });
  const stopLinks = recordLinkMoves(assign);
  let restored = false;
  return {
    assign,
    restore() {
      if (restored) return;
      restored = true;
      stopLinks();
      if (original) Object.defineProperty(host, "location", original);
      else delete (host as { location?: unknown }).location;
    },
  };
}

export function eventsOf(probe: { calls: readonly GtagCall[] }): GtagCall[] {
  return probe.calls.filter((call) => call.command === "event");
}

export function sentValues(call: GtagCall | undefined): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(call?.params ?? {}).filter(([key]) => !GTAG_CONTROL_KEYS.includes(key) && !GA4_PAGE_KEYS.includes(key)),
  );
}

/**
 * jsdom 에 없는 `matchMedia`·`IntersectionObserver`·`DeviceMotionEvent` 를 놓는다. 뽑기 화면 패널이 이 셋을 읽는다.
 * 센서가 있는 안드로이드 폰 문맥이다(앞 증분 `installMotion('available-android')` 와 같은 꼴).
 * `matchMedia` 는 `(pointer: coarse)` 에만 참이고 관찰자는 아무것도 알리지 않는다. 반환 함수가 되돌린다.
 */
export function installBrowserStubs(): () => void {
  const bag = window as unknown as Record<string, unknown>;
  const saved = { matchMedia: bag.matchMedia, IntersectionObserver: bag.IntersectionObserver, DeviceMotionEvent: bag.DeviceMotionEvent };
  bag.DeviceMotionEvent = class DeviceMotionEventDouble {};
  bag.matchMedia = (query: string) => ({
    matches: /\(pointer:\s*coarse\)/.test(query),
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  });
  bag.IntersectionObserver = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
    takeRecords(): unknown[] {
      return [];
    }
  };
  return () => {
    bag.matchMedia = saved.matchMedia;
    bag.IntersectionObserver = saved.IntersectionObserver;
    if (saved.DeviceMotionEvent === undefined) delete bag.DeviceMotionEvent;
    else bag.DeviceMotionEvent = saved.DeviceMotionEvent;
  };
}

export interface EntryParts {
  entries: Element[];
  leads: Element[];
  entry: Element | null;
  lead: Element | null;
  /** 안내와 링크를 함께 담는 가장 가까운 조상이다. 둘 중 하나라도 없으면 null 이다. */
  group: Element | null;
}

export function entryParts(root: ParentNode): EntryParts {
  const entries = allByKey(root, ENTRY);
  const leads = allByKey(root, LEAD);
  const entry = entries[0] ?? null;
  const lead = leads[0] ?? null;
  return { entries, leads, entry, lead, group: entry !== null && lead !== null ? commonAncestor(entry, lead) : null };
}

/** `from` 부터 `to` 까지(둘 다 포함) 조상 사슬이다. `to` 가 조상이 아니면 문서 끝까지다. */
export function ancestorChain(from: Element, to: Element | null): Element[] {
  const chain: Element[] = [];
  for (let current: Element | null = from; current !== null; current = current.parentElement) {
    chain.push(current);
    if (current === to) break;
  }
  return chain;
}
