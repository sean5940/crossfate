/**
 * 본문 읽기 감시와 호출 격리 도우미다.
 *
 * `watchDeepReads()` 는 본문을 만드는 길 넷을 `vi.spyOn` 으로 감싼다. 원래 구현은 그대로 불린다.
 * 응답이 바이너리라 문장을 찾을 수 없는 경로(opengraph 이미지)는 이 호출 수가 오라클이다.
 *
 * - `loadPeriodDeepBody`·`loadGroupDeepBody`: `@/server/fortune-calendar/deep-content`
 * - `groupDeepMembers`: `@/server/groups/group-deep-content`
 * - `getKeptDeepPanels`: `@/server/groups/kept-view`
 *
 * 각 이름의 `.mock.calls` 에 인자가 남는다. `counts()` 는 넷의 호출 수이고 `total()` 은 그 합이다.
 * `reset()` 은 호출 기록만 지운다. 감싼 상태는 `restore()` 가 푼다(시험 파일이 `afterAll` 이나 `afterEach` 에서 부른다).
 * 감시는 이 모듈들을 정적으로 불러 쓰므로 부르는 시험 파일이 머리에 `server-only` 대체 줄을 둔다(module-mocks.ts 머리 주석).
 *
 * `isolatedCase(watch, seed)` 는 경우·세션·경로마다 부른다. 구매·그룹·열람 기록 저장소를 그 경우의 seed 로 새로 만들어
 * holders 에 끼우고 감시 수를 0 으로 되돌린다. 열어보기는 열람 시각을, 서버 액션은 구매 행을, 그룹 route handler 는 멤버·그룹 행과
 * 남은 판을 바꾸므로 한 호출이 뒤 호출의 응답이나 감시 수에 닿지 않게 하려는 것이다. 같은 구매 seed 에 환불 안 된 행이 둘이면
 * (purchases.ts `assertNoLiveDuplicate`) 저장소를 만들기 전에 던진다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다. 런타임 import 는 감시 대상 모듈과 메모리 저장소 생성자뿐이다.
 */

import { vi } from "vitest";

import * as deepContent from "@/server/fortune-calendar/deep-content";
import * as groupDeepContent from "@/server/groups/group-deep-content";
import type { GroupMember, KeptPanelInput, WorkGroup } from "@/server/groups/group-store";
import * as keptView from "@/server/groups/kept-view";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import type { MemoryGroupStore } from "@/server/groups/memory-group-store";
import type { WeeklyViewRow } from "@/server/metrics/weekly-views";
import { createMemoryWeeklyViewStore } from "@/server/metrics/weekly-views";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { useGroups, usePurchases, useWeeklyViews } from "./holders";
import { assertNoLiveDuplicate } from "./purchases";

export interface DeepReadWatch {
  loadPeriodDeepBody: ReturnType<typeof spyLoadPeriod>;
  loadGroupDeepBody: ReturnType<typeof spyLoadGroup>;
  groupDeepMembers: ReturnType<typeof spyMembers>;
  getKeptDeepPanels: ReturnType<typeof spyKept>;
  counts(): { loadPeriodDeepBody: number; loadGroupDeepBody: number; groupDeepMembers: number; getKeptDeepPanels: number };
  total(): number;
  reset(): void;
  restore(): void;
}

const spyLoadPeriod = () => vi.spyOn(deepContent, "loadPeriodDeepBody");
const spyLoadGroup = () => vi.spyOn(deepContent, "loadGroupDeepBody");
const spyMembers = () => vi.spyOn(groupDeepContent, "groupDeepMembers");
const spyKept = () => vi.spyOn(keptView, "getKeptDeepPanels");

export function watchDeepReads(): DeepReadWatch {
  const loadPeriodDeepBody = spyLoadPeriod();
  const loadGroupDeepBody = spyLoadGroup();
  const groupDeepMembers = spyMembers();
  const getKeptDeepPanels = spyKept();
  const counts = () => ({
    loadPeriodDeepBody: loadPeriodDeepBody.mock.calls.length,
    loadGroupDeepBody: loadGroupDeepBody.mock.calls.length,
    groupDeepMembers: groupDeepMembers.mock.calls.length,
    getKeptDeepPanels: getKeptDeepPanels.mock.calls.length,
  });
  return {
    loadPeriodDeepBody,
    loadGroupDeepBody,
    groupDeepMembers,
    getKeptDeepPanels,
    counts,
    total: () => Object.values(counts()).reduce((sum, count) => sum + count, 0),
    reset: () => {
      loadPeriodDeepBody.mockClear();
      loadGroupDeepBody.mockClear();
      groupDeepMembers.mockClear();
      getKeptDeepPanels.mockClear();
    },
    restore: () => {
      loadPeriodDeepBody.mockRestore();
      loadGroupDeepBody.mockRestore();
      groupDeepMembers.mockRestore();
      getKeptDeepPanels.mockRestore();
    },
  };
}

export interface CaseSeed {
  purchases?: readonly PurchaseRecord[];
  groups?: readonly (WorkGroup & { nextMemberNo: number })[];
  members?: readonly GroupMember[];
  kept?: readonly KeptPanelInput[];
  weeklyViews?: readonly WeeklyViewRow[];
}

export interface IsolatedCase {
  purchases: MemoryPurchaseStore;
  groups: MemoryGroupStore;
  weeklyViews: ReturnType<typeof createMemoryWeeklyViewStore>;
}

export function isolatedCase(watch: DeepReadWatch, seed: CaseSeed = {}): IsolatedCase {
  const purchaseSeed = seed.purchases ?? [];
  assertNoLiveDuplicate(purchaseSeed);
  const purchases = createMemoryPurchaseStore(purchaseSeed);
  const groups = createMemoryGroupStore({ groups: seed.groups, members: seed.members, kept: seed.kept });
  const weeklyViews = createMemoryWeeklyViewStore(seed.weeklyViews);
  usePurchases(purchases);
  useGroups(groups);
  useWeeklyViews(weeklyViews);
  watch.reset();
  return { purchases, groups, weeklyViews };
}
