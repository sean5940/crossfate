/**
 * `next/navigation` 대체와 이동 기록이다 (테스트 계획 1절 「이동」). jsdom 시험에서만 쓴다.
 *
 * 이 파일은 일부러 가볍게 둔다. `vi.mock("@/node_modules/next/navigation.js", ...)` 의 팩토리가 이 파일을 불러오는 동안
 * `next/navigation` 을 다시 부르는 모듈(화면 컴포넌트·동의 제공자)을 끌고 오면 팩토리가 자기 자신을 기다려 멈춘다.
 * 그래서 화면 컴포넌트에 닿는 도우미(`browser.ts`·`ga4.ts`)는 이 파일을 불러오되 이 파일은 그쪽을 부르지 않는다.
 *
 * 시험 파일 머리 줄:
 *
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/navigation")).navigationModule,
 *   }));
 *
 * `useRouter()` 는 `{ replace, push, refresh, prefetch }` 를 늘 같은 객체로 낸다. 다시 그려도 효과 의존성이 바뀌지 않게 하려는 것이다.
 * 「이동한 경로」 는 `router.replace`·`router.push`·`location.assign` 가운데 불린 것의 인자라서 `navigated()` 가 셋을 모두 모은다.
 * `EventLog` 를 주면 셋이 GA4 호출과 한 배열에 쌓여 앞뒤를 묻을 수 있다.
 */

import { vi } from "vitest";

import { createEventLog, installLocationRecorder, resetLocationRecorder, type EventLog, type LocationRecorder } from "../../../../integration_test/acceptance/epic-20261102/support/checkout-flow";

export { createEventLog };
export type { EventLog };

/** `router.replace` 호출 기록이다. 인자는 받은 그대로다. */
export const replaceSpy = vi.fn<(href: string) => void>();
/** `router.push` 호출 기록이다. 인자는 받은 그대로다. */
export const pushSpy = vi.fn<(href: string) => void>();
let activeLog: EventLog | undefined;

const router = {
  replace: (href: string): void => {
    replaceSpy(href);
    activeLog?.add("router.replace", String(href));
  },
  push: (href: string): void => {
    pushSpy(href);
    activeLog?.add("router.push", String(href));
  },
  refresh: vi.fn(),
  prefetch: vi.fn(),
};

/** `next/navigation` 대체에 펼치는 값이다. 다른 내보내기(`notFound`·`redirect`)는 원래 값을 쓴다. */
export const navigationModule = {
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/omikuji",
};

export interface NavigationHandle {
  /** `router.replace` 로 받은 주소를 받은 차례로 모은 값이다. */
  replaced(): string[];
  /** `router.push` 로 받은 주소를 받은 차례로 모은 값이다. */
  pushed(): string[];
  /** `location.assign` 으로 받은 주소를 받은 차례로 모은 값이다. */
  assigned(): string[];
  /** 셋을 `replace`·`push`·`assign` 순으로 이은 값이다. 호출 사이 앞뒤는 `EventLog` 가 맡는다. */
  navigated(): string[];
  recorder: LocationRecorder;
}

/** 이동 기록을 시작한다. 앞의 기록은 비운다. */
export function installNavigation(log?: EventLog): NavigationHandle {
  resetNavigation();
  activeLog = log;
  const recorder = installLocationRecorder(log);
  const replaced = (): string[] => replaceSpy.mock.calls.map((call) => String(call[0]));
  const pushed = (): string[] => pushSpy.mock.calls.map((call) => String(call[0]));
  const assigned = (): string[] => [...recorder.assign];
  return { replaced, pushed, assigned, navigated: () => [...replaced(), ...pushed(), ...assigned()], recorder };
}

/** 이동 기록과 `location` 대역을 걷는다. */
export function resetNavigation(): void {
  replaceSpy.mockClear();
  pushSpy.mockClear();
  router.refresh.mockClear();
  router.prefetch.mockClear();
  activeLog = undefined;
  resetLocationRecorder();
}
