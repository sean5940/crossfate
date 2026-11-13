/**
 * `vi.mock` 의 factory 가 읽는 현재값을 보관하는 모듈이다.
 *
 * `vi.mock` 은 호이스팅 때문에 factory 가 시험 파일 변수를 못 본다. 그래서 값을 이 모듈에 두고 factory 는 아래
 * `...ModuleOf(원래 모듈)` 이 만든 대체 모듈만 돌려준다. 시험은 `beforeEach` 나 시험 본문에서 `useNow` 같은 함수로 값을 고른다.
 *
 * 값을 정하지 않고 읽으면 이렇게 된다.
 * - 기준 시각(`getNow`)과 `@/lib/db` 저장소는 던진다. 시험이 정하지 않은 값으로 도는 거짓 통과를 막으려는 것이다.
 * - 유료 판매 여부(`isPaidSaleOpen`)는 원래 판정으로 간다. 한국어는 열리고 영어는 닫힌다.
 *
 * 값은 모듈 상태라 같은 시험 파일의 다음 시험으로 이어진다. 시험 파일은 최상위에 `afterEach(resetResultWorld)` 를 둔다.
 * 이 모듈이 `afterEach` 를 직접 등록하지는 않는다(factory 가 시험 도중에 이 모듈을 불러올 수 있어 훅 등록이 실패할 수 있다).
 *
 * 시험 파일 머리에 복사할 줄은 구현 문서 N절 2번에 있다. apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { Store } from "@/lib/db/types";

import { R0 } from "./fixtures";

interface Held {
  now: Date | null;
  saleOpen: boolean | null;
  store: Store | null;
}

function initial(): Held {
  return { now: null, saleOpen: null, store: null };
}

let held: Held = initial();

/** 이후 `getNow()` 가 낼 시각이다. */
export function useNow(at: Date): void {
  held.now = at;
}

/** 이후 `getNow()` 가 기준 시각 `R0()` 를 낸다. */
export function useReferenceNow(): void {
  useNow(R0());
}

/** 이후 `isPaidSaleOpen` 이 낼 값이다. `null` 이면 원래 판정으로 돌아간다. */
export function useSaleOpen(open: boolean | null): void {
  held.saleOpen = open;
}

/** 이후 `@/lib/db` 의 `store()` 가 낼 저장소다. */
export function useLibDbStore(store: Store): void {
  held.store = store;
}

/** 시각·판매 여부·저장소를 처음 상태로 돌린다. */
export function resetModuleHolders(): void {
  held = initial();
}

function heldNow(): Date {
  if (held.now === null) throw new Error("getNow: useNow(시각) 이나 useReferenceNow() 를 먼저 부른다. 시각을 정하지 않은 시험은 시계를 읽을 수 없다.");
  return held.now;
}

function heldStore(): Store {
  if (held.store === null) throw new Error("store: useLibDbStore(저장소) 나 openResultWorld() 를 먼저 부른다.");
  return held.store;
}

/** `now-source` 의 `getNow` 를 대신한다. */
export const nowSourceModuleOf = <T extends object>(original: T) => ({ ...original, getNow: (): Date => heldNow() });

/**
 * `paid-sale-gate` 의 `isPaidSaleOpen` 을 대신한다. 정한 값이 있으면 그 값을 내고 없으면 원래 판정으로 간다.
 * 같은 모듈 안에서 `isPaidSaleOpen` 을 부르는 다른 함수는 원래 판정을 그대로 쓴다.
 */
export const paidSaleGateModuleOf = <T extends object>(original: T) => ({
  ...original,
  isPaidSaleOpen: (locale: string, globalLaunch?: boolean): boolean =>
    held.saleOpen ?? (original as { isPaidSaleOpen: (locale: string, globalLaunch?: boolean) => boolean }).isPaidSaleOpen(locale, globalLaunch),
});

/** `@/lib/db` 의 `store()` 를 대신한다. 다른 export 는 원래 값 그대로다. */
export const libDbModuleOf = <T extends object>(original: T) => ({ ...original, store: (): Store => heldStore() });
