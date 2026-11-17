/**
 * 이동 대역이다 (테스트 계획 1절 「이동」).
 *
 * `next/navigation` 의 `useRouter()` 가 `{ replace, push, prefetch, back, forward, refresh }` 를 낸다. `replace` 만 호출을 기록한다.
 * `window.location.assign` 은 앞 에픽의 이동 기록기(`installLocationRecorder`)로 바꾼다. jsdom 의 `location.assign` 은 `vi.spyOn` 이 안 걸려서다.
 * `EventLog` 를 주면 GA4 호출(`gtag.<이벤트 이름>`, `render.ts` 의 `installGa4`)과 `router.replace`·`location.assign` 이 한 배열에 쌓여 앞뒤를 묻을 수 있다.
 *
 * `vi.mock` 은 호이스팅 때문에 이 파일이 대신 걸 수 없다. 시험 파일 머리에 아래 줄을 복사한다.
 *
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/router")).navigationModule,
 *   }));
 *
 * `useRouter()` 는 늘 같은 객체를 낸다. 다시 그려도 효과 의존성이 바뀌지 않게 하려는 것이다.
 * 시험은 `afterEach` 에서 `resetNavigation()` 을 부른다.
 */

import { vi } from "vitest";

import { createEventLog, installLocationRecorder, resetLocationRecorder, type EventLog, type LocationRecorder } from "../../../../integration_test/acceptance/epic-20261102/support/checkout-flow";

export { createEventLog };
export type { EventLog };

/** `router.replace` 호출 기록이다. 인자는 받은 그대로다. */
export const replaceSpy = vi.fn<(href: string) => void>();
export const pushSpy = vi.fn<(href: string) => void>();
export const prefetchSpy = vi.fn<(href: string) => void>();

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
  prefetch: (href: string): void => {
    prefetchSpy(href);
  },
  back: (): void => undefined,
  forward: (): void => undefined,
  refresh: (): void => undefined,
};

/** `next/navigation` 대체에 펼치는 값이다. 다른 내보내기(`redirect`·`notFound`)는 원래 값을 쓴다. */
export const navigationModule = {
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/omikuji",
};

export interface NavigationHandle {
  /** `router.replace` 로 받은 주소를 받은 차례로 모은 값이다. */
  replaced(): string[];
  /** `location.assign` 으로 받은 주소를 받은 차례로 모은 값이다. */
  assigned(): string[];
  recorder: LocationRecorder;
  log: EventLog | undefined;
}

/** 이동 기록을 시작한다. `log` 를 주면 이동도 거기에 쌓인다. */
export function installNavigation(log?: EventLog): NavigationHandle {
  resetNavigation();
  activeLog = log;
  const recorder = installLocationRecorder(log);
  return {
    replaced: () => replaceSpy.mock.calls.map((call) => String(call[0])),
    assigned: () => [...recorder.assign],
    recorder,
    log,
  };
}

/** 기록과 `location` 대역을 걷는다. TC 가 `afterEach` 에서 부른다. */
export function resetNavigation(): void {
  replaceSpy.mockClear();
  pushSpy.mockClear();
  prefetchSpy.mockClear();
  activeLog = undefined;
  resetLocationRecorder();
}
