/**
 * 이동·관찰자·`sessionStorage` 대역이다 (테스트 계획 1절 「이동」·「화면에 들어옴」).
 *
 * 이동: `next/navigation` 의 `useRouter()` 가 `{ push, refresh, replace, prefetch }` 를 내고 `push`·`refresh` 호출을 `pushSpy`·`refreshSpy` 에 쌓는다.
 * `vi.mock` 은 호이스팅 때문에 이 파일이 대신 걸 수 없다. 시험 파일 머리에 아래 줄을 복사한다.
 *
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/doubles")).navigationModule,
 *   }));
 *
 * 관찰자 대역은 omikuji-draw 지원 파일의 것을 그대로 다시 내보낸다. `resetBrowserDoubles()` 가 걷는다.
 * `sessionStorage` 는 jsdom 의 것을 쓰고 `holdSessionStorage()` 가 지금 값을 적어 둔 뒤 비우고 걷을 때 되돌린다.
 */

import { vi } from "vitest";

import { installIntersectionObserver, resetBrowserDoubles, reveal, trackRestore } from "../../omikuji-draw/support/browser-doubles";

export { installIntersectionObserver, resetBrowserDoubles, reveal };

export const pushSpy = vi.fn<(href: string) => void>();
export const refreshSpy = vi.fn<() => void>();

// 다시 그려도 효과 의존성이 바뀌지 않게 늘 같은 객체를 낸다.
const router = {
  push: (href: string): void => pushSpy(href),
  refresh: (): void => refreshSpy(),
  replace: vi.fn(),
  prefetch: vi.fn(),
  back: (): void => undefined,
  forward: (): void => undefined,
};

/** `next/navigation` 대체에 펼치는 값이다. `redirect`·`notFound` 는 원래 값을 쓴다. */
export const navigationModule = {
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
};

export function resetNavigation(): void {
  pushSpy.mockClear();
  refreshSpy.mockClear();
}

export interface HeldSessionStorage {
  restore(): void;
}

/** jsdom `sessionStorage` 의 지금 값을 적어 두고 비운다. 걷으면 비운 뒤 적어 둔 값을 다시 넣는다. */
export function holdSessionStorage(): HeldSessionStorage {
  const storage = window.sessionStorage;
  const saved: Array<[string, string]> = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key !== null) saved.push([key, storage.getItem(key) ?? ""]);
  }
  storage.clear();
  const restore = trackRestore(() => {
    storage.clear();
    for (const [key, value] of saved) storage.setItem(key, value);
  });
  return { restore };
}
