/**
 * 인수 시험이 apps/web 모듈을 바꿔 끼우는 대체 값 모음이다. 값은 holders.ts 가 보관한다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 서버 모듈을 부르는 시험 파일이 머리에 필요한 줄을 복사한다.
 * 루트에는 `server-only`·`next`·`react` 가 없어 이름으로 건 대체는 걸리지 않는다. 모두 apps/web 쪽 실제 경로(`@/node_modules/...`)로 건다.
 * 원문 형 `vi.mock("server-only", ...)` 은 대체 키가 어긋나 실패한다(open-to-unlock `env.test.ts` 머리 주석과 같다).
 * 아래 줄의 상대 경로는 integration_test/acceptance/fortune-calendar/ 바로 아래 시험 파일 기준이다.
 * 원래 모듈의 다른 export(`PERIOD_PRODUCTS`·`FORTUNE_CALENDAR_PURCHASE_COLUMNS` 같은 상수)를 살리려고 `importOriginal` 로 펼친다.
 *
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
 *   vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
 *   vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
 *   vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
 *   vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
 *   vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
 *   vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
 *   vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);
 *
 * `getOwnershipReader`(`ownership`)는 대체하지 않는다. 소유 쿠키 판정이 시험 대상이라서다.
 * 시험은 `beforeEach` 에서 `useNow`·`useReleased`·`usePurchases` 같은 함수와 `useSession` 으로 값을 고르고 최상위에 아래 줄을 둔다.
 *
 *   afterEach(resetFortuneCalendar);
 *
 * `resetFortuneCalendar` 는 holders.ts 의 보관값에 더해 세션(과 `OWNER_SECRET`)도 처음으로 돌린다. 이 파일의 것을 쓴다.
 * 세션 P·O 와 소유 쿠키 서명은 open-to-unlock `support/sessions.ts` 의 것을 다시 내보낸다.
 * 세션 P 의 쿠키 값(HMAC-SHA256 base64url)은 `apps/web/server/groups/__tests__/fixtures.ts` 의 `ownershipCookieHeader` 와 같은 값이다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import {
  heldCreator,
  heldGroups,
  heldNow,
  heldPersons,
  heldPurchases,
  heldReleased,
  heldRequester,
  heldWeeklyViews,
  resetFortuneCalendar as resetHolders,
} from "./holders";
import { resetSession } from "../../open-to-unlock/support/sessions";

export {
  useCreator,
  useGroups,
  useNow,
  usePersons,
  usePurchases,
  useReleased,
  useRequester,
  useWeeklyViews,
} from "./holders";
export {
  nextHeadersSessionModule as nextHeadersFortuneModule,
  resetSession,
  SESSION_O,
  sessionP,
  useSession,
} from "../../open-to-unlock/support/sessions";

/** 시각·단계·저장소·대역과 세션을 처음 상태로 돌린다. 시험 파일이 `afterEach` 에서 부른다. */
export function resetFortuneCalendar(): void {
  resetHolders();
  resetSession();
}

/** `now-source` 의 `getNow` 를 대신한다. */
export const nowSourceModuleOf = <T extends object>(original: T) => ({ ...original, getNow: (): Date => heldNow() });

/** `release` 의 `isPhaseReleased`·`releasedPhases` 를 대신한다. `phaseOf` 는 원래 값을 쓴다. */
export const releaseModuleOf = <T extends object>(original: T) => ({
  ...original,
  isPhaseReleased: (phase: string): boolean => (heldReleased() as ReadonlySet<string>).has(phase),
  releasedPhases: (): ReadonlySet<string> => new Set(heldReleased()),
});

/** `person-source` 의 `getPersonSource` 를 대신한다. */
export const personSourceModuleOf = <T extends object>(original: T) => ({ ...original, getPersonSource: () => heldPersons() });

/** `purchase-store` 의 `getPurchaseStore` 를 대신한다. 상수 export 는 원래 값 그대로다. */
export const purchaseStoreModuleOf = <T extends object>(original: T) => ({ ...original, getPurchaseStore: () => heldPurchases() });

/** `group-store` 의 `getGroupStore` 를 대신한다. */
export const groupStoreModuleOf = <T extends object>(original: T) => ({ ...original, getGroupStore: () => heldGroups() });

/** `weekly-views` 의 `getWeeklyViewStore` 를 대신한다. */
export const weeklyViewsModuleOf = <T extends object>(original: T) => ({ ...original, getWeeklyViewStore: () => heldWeeklyViews() });

/** `result-creator` 의 `getResultCreator` 를 대신한다. */
export const resultCreatorModuleOf = <T extends object>(original: T) => ({ ...original, getResultCreator: () => heldCreator() });

/** `payment-requester` 의 `getPaymentRequester` 를 대신한다. */
export const paymentRequesterModuleOf = <T extends object>(original: T) => ({ ...original, getPaymentRequester: () => heldRequester() });
