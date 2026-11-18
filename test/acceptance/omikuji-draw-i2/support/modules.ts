/**
 * `vi.mock` 에 넘길 모듈 대역 팩토리다 (테스트 계획 1절 「공통 규칙」·`docs/conventions.md` 5절).
 *
 * `vi.mock` 은 호이스팅 때문에 이 파일이 대신 걸 수 없다. 시험 파일이 머리에서 건다. 루트 `node_modules` 에는 `next`·`server-only` 가
 * 없고 `apps/web` 에만 있어 대체 키는 `apps/web` 쪽 실제 파일 경로다(`@` 가 `apps/web`).
 *
 * node 시험 파일 머리(페이지 기본 export·`generateMetadata` 를 부르는 시험은 마지막 둘도 건다):
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
 *   vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
 *   vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));
 *   vi.mock("@/server/omikuji/burn-store", async (importOriginal) => (await import("./support/modules")).burnStoreModule(await importOriginal<object>()));
 *
 * jsdom 시험 파일은 위 다섯에 더해 아래를 건다(`navigationModule` 은 `navigation.ts` 에 있다).
 * 팩토리가 `browser.ts` 를 부르면 안 된다. 화면 컴포넌트가 `next/navigation` 을 다시 불러 팩토리가 자기 자신을 기다리다 멈춘다.
 *
 *   vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/navigation")).navigationModule,
 *   }));
 */

import type { OmikujiTestWorld } from "@/test-support/omikuji";

import { TOKEN_COOKIE } from "./constants";

/** `next/font/google`·`next/font/local` 대체다. 어떤 글꼴 이름·기본 내보내기를 불러도 붓글씨 대역 객체를 내는 함수를 준다. */
export const nextFontModule: Record<string, unknown> = new Proxy(
  {},
  {
    get: (_target, name) => {
      if (name === "__esModule") return true;
      // 모듈을 그냥 기다리면 `then` 을 읽는다. 함수를 내면 thenable 로 읽혀 멈추므로 내지 않는다.
      if (typeof name === "symbol" || name === "then") return undefined;
      return () => ({ className: "brush", style: { fontFamily: "Brush" } });
    },
    has: (_target, name) => name !== "then",
  },
);

/** jsdom 에서는 `sqliteD1` 모듈이 불러오는 순간 던진다(`import.meta.url` 이 file 주소가 아니다). 이 대체는 부르는 순간에만 던진다. */
export const sqliteD1NodeOnlyModule = {
  sqliteD1: (): never => {
    throw new Error("sqliteD1() 는 node 환경 전용이다. widget 시험은 db: 'memory' 를 쓴다");
  },
  sqliteD1UpTo: (): never => {
    throw new Error("sqliteD1UpTo() 는 node 환경 전용이다");
  },
  tableColumns: (): never => {
    throw new Error("tableColumns() 는 node 환경 전용이다");
  },
};

/**
 * 페이지 기본 export·`generateMetadata` 처럼 deps 를 받지 않는 진입점을 부르는 시험의 홀더다.
 * 시험이 `holder.world` 와 `holder.token` 을 정하면 `next/headers` 의 쿠키와 `getDrawStore`·`getOmikujiBurnStore` 가 그 값을 낸다.
 * 시험은 `afterEach` 에서 `resetHolder()` 를 부른다.
 */
export const holder: { world: OmikujiTestWorld | null; token: string | null } = { world: null, token: null };

export function resetHolder(): void {
  holder.world = null;
  holder.token = null;
}

function heldWorld(): OmikujiTestWorld {
  if (holder.world === null) throw new Error("holder.world 가 비어 있다. 시험 시작에서 시험 세계를 넣는다");
  return holder.world;
}

const cookieEntry = (name: string): { name: string; value: string } | undefined =>
  name === TOKEN_COOKIE && holder.token !== null ? { name, value: holder.token } : undefined;

/** `next/headers` 대체다. 쿠키는 홀더의 토큰을 `omikuji_token` 으로 내고 `cookies().set` 은 아무것도 하지 않는다. */
export const nextHeadersModule = {
  cookies: async () => ({
    get: (name: string) => cookieEntry(name),
    getAll: () => {
      const entry = cookieEntry(TOKEN_COOKIE);
      return entry === undefined ? [] : [entry];
    },
    has: (name: string) => cookieEntry(name) !== undefined,
    set: () => undefined,
    delete: () => undefined,
  }),
  headers: async () => {
    const headers = new Headers();
    if (holder.token !== null) headers.set("cookie", `${TOKEN_COOKIE}=${holder.token}`);
    return headers;
  },
};

/** `getDrawStore` 만 홀더 세계의 저장소를 내도록 바꾼 `draw-store` 모듈이다. */
export function drawStoreModule(original: object): object {
  return { ...original, getDrawStore: () => heldWorld().store };
}

/** `getOmikujiBurnStore` 만 홀더 세계의 불태우기 저장소를 내도록 바꾼 `burn-store` 모듈이다. */
export function burnStoreModule(original: object): object {
  return { ...original, getOmikujiBurnStore: () => heldWorld().burns };
}
