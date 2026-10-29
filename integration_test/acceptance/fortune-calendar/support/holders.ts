/**
 * `vi.mock` 의 factory 가 읽는 현재값을 보관하는 모듈이다.
 *
 * `vi.mock` 은 호이스팅 때문에 factory 가 시험 파일 변수를 못 본다. 그래서 값을 이 모듈에 두고 factory 는 module-mocks.ts 가
 * 만든 대체 모듈만 돌려준다. 시험은 `beforeEach` 에서 `useNow`·`useReleased`·`usePurchases` 같은 함수로 값을 갈아 끼운다.
 *
 * 값을 정하지 않고 읽으면 이렇게 된다.
 * - 기준 시각(`getNow`)과 구매·그룹·열람 기록 저장소, 결제 요청기·결과 생성기는 던진다. 시험이 정하지 않은 값으로 도는 거짓 통과를 막으려는 것이다.
 *   저장소의 빈 기본값을 이 모듈이 만들지 않는 데는 까닭이 있다. 메모리 저장소 모듈은 대체 대상 모듈(`purchase-store`·`weekly-views`)을
 *   불러오고 그 대체 factory 는 이 모듈을 기다려, 서로 기다리다 시험이 멈춘다. 빈 저장소가 필요하면 시험이 `isolatedCase(watch)` 나
 *   `usePurchases(createMemoryPurchaseStore([]))` 로 끼운다.
 * - 사람 출처는 `FIXTURE_PAIRS` 와 `PAIR_X` 를 내는 `fixturePairSource()` 다.
 * - 열린 단계는 없다(세 단계 모두 닫힘).
 *
 * 값은 모듈 상태라 같은 시험 파일의 다음 시험으로 이어진다. 시험 파일은 파일 최상위에 아래 줄을 둔다.
 * 이 모듈이 afterEach 를 직접 등록하지는 않는다(factory 가 시험 도중에 이 모듈을 불러올 수 있어 훅 등록이 실패할 수 있다).
 *
 *   afterEach(resetFortuneCalendar);
 *
 * 빠뜨리면 앞 시험의 시각·단계·저장소를 다음 시험이 이어받아 거짓 통과나 거짓 실패가 난다. baseline TC(025·050)는
 * 이 모듈 대신 `process.env.FORTUNE_CALENDAR_PHASES` 와 가짜 타이머를 쓰므로 그 값은 시험이 직접 되돌린다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다. apps/web 런타임 import 는 없다(위 까닭). 사람 출처 기본값은 pairs.ts 가 낸다.
 */

import type { FortuneCalendarPhase } from "@/server/fortune-calendar/release";
import type { PaymentRequester } from "@/server/fortune-calendar/payment-requester";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import type { GroupStore } from "@/server/groups/group-store";
import type { ResultCreator } from "@/server/groups/result-creator";
import type { WeeklyViewStore } from "@/server/metrics/weekly-views";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

import { fixturePairSource } from "./pairs";

interface Held {
  now: Date | null;
  released: ReadonlySet<FortuneCalendarPhase>;
  purchases: PurchaseStore | null;
  groups: GroupStore | null;
  weeklyViews: WeeklyViewStore | null;
  creator: ResultCreator | null;
  requester: PaymentRequester | null;
  persons: PersonSource | null;
}

function initial(): Held {
  return { now: null, released: new Set(), purchases: null, groups: null, weeklyViews: null, creator: null, requester: null, persons: null };
}

let held: Held = initial();

/** 이후 `getNow()` 가 낼 시각이다. `new Date('2026-10-14T12:00:00+09:00')` 처럼 오프셋을 붙여 만든다. */
export function useNow(at: Date): void {
  held.now = at;
}

/** 이후 `isPhaseReleased` 가 참을 낼 단계다. 기본은 아무것도 열지 않는다. 세 단계를 모두 열려면 `useReleased(['week', 'year', 'group'])`. */
export function useReleased(phases: readonly FortuneCalendarPhase[]): void {
  held.released = new Set(phases);
}

export function usePurchases(store: PurchaseStore): void {
  held.purchases = store;
}

export function useGroups(store: GroupStore): void {
  held.groups = store;
}

export function useWeeklyViews(store: WeeklyViewStore): void {
  held.weeklyViews = store;
}

export function useCreator(creator: ResultCreator): void {
  held.creator = creator;
}

export function useRequester(requester: PaymentRequester): void {
  held.requester = requester;
}

export function usePersons(persons: PersonSource): void {
  held.persons = persons;
}

/** 시각·단계·저장소·대역을 처음 상태로 돌린다. 시험 파일이 `afterEach` 에서 부른다. */
export function resetFortuneCalendar(): void {
  held = initial();
}

export function heldNow(): Date {
  if (held.now === null) throw new Error("getNow: useNow(시각) 을 먼저 부른다. 시각을 정하지 않은 시험은 시계를 읽을 수 없다.");
  return held.now;
}

export function heldReleased(): ReadonlySet<FortuneCalendarPhase> {
  return held.released;
}

export function heldPurchases(): PurchaseStore {
  if (held.purchases === null) throw new Error("getPurchaseStore: usePurchases(저장소) 를 먼저 부른다.");
  return held.purchases;
}

export function heldGroups(): GroupStore {
  if (held.groups === null) throw new Error("getGroupStore: useGroups(저장소) 를 먼저 부른다.");
  return held.groups;
}

export function heldWeeklyViews(): WeeklyViewStore {
  if (held.weeklyViews === null) throw new Error("getWeeklyViewStore: useWeeklyViews(저장소) 를 먼저 부른다.");
  return held.weeklyViews;
}

export function heldCreator(): ResultCreator {
  if (held.creator === null) throw new Error("getResultCreator: useCreator(대역) 을 먼저 부른다.");
  return held.creator;
}

export function heldRequester(): PaymentRequester {
  if (held.requester === null) throw new Error("getPaymentRequester: useRequester(스텁) 을 먼저 부른다.");
  return held.requester;
}

export function heldPersons(): PersonSource {
  held.persons ??= fixturePairSource();
  return held.persons;
}
