/** 시험 파일 머리의 `vi.mock` 이 쓰는 모듈 대역이다. 저장소나 화면 모듈을 import 하지 않는다. */
import { vi } from "vitest";

/** 화면이 `useRouter().push` 로 보낸 주소를 적는다. */
export const push = vi.fn<(href: string) => void>();

const router = {
  push,
  replace: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
};

export const navigationHooks = {
  useRouter: () => router,
  usePathname: () => "/newyear",
  useSearchParams: () => new URLSearchParams(),
};

const font = () => ({ className: "", variable: "", style: { fontFamily: "" } });
export const fontModule = { default: font };

export const serverModule = { connection: async () => undefined };

/**
 * jsdom 시험의 `next/headers` 와 저장소다. 앞 에픽 대역은 이관 파일을 `file:` 주소로 읽어 jsdom 에서 불러올 수 없다.
 * 이 화면들은 쿠키와 저장소를 쓰지 않으므로 쿠키는 비어 있고 저장소는 부르면 던진다.
 */
export const headersModule = {
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, getAll: () => [], has: () => false }),
};

export const dbModule = {
  d1Binding: () => null,
  store: () => {
    throw new Error("신년 화면이 저장소를 불렀습니다");
  },
  storeKind: () => "d1" as const,
};
