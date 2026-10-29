/**
 * batch 22 의 늦게 들어온 동료·그룹 열기 전 환불·확인 전 제거 시험(TC-fortune-calendar-061·064·068)이 함께 쓰는 도우미다.
 *
 * - `setupGroupsWorld(watch, options)`: 그룹 여럿(각각 id·멤버·만든 사람)을 한 저장소에 세우고 단계 셋·기준 시각·사람 출처·결과 생성 대역·결제 요청 스텁을 끼운다.
 * - `startFor(world, viewer, groupId, at)`: 그 멤버의 쿠키로 그룹 상세 결제를 시작하고 받은 구매 id 를 낸다. 시작하지 못하면 빈 문자열이다.
 * - `confirmFor(world, purchaseId, at)`: 결제를 확인하고 결과 상태 글자나 던진 글자를 낸다.
 * - `joinAsD(groupId, requestId)`: 초대 링크 들어오기 route 를 쿠키 없는 브라우저로 부른다. 결과 생성 대역이 결과 `r-d` 를 돌려준다.
 * - `membersOf(json)`: 열어보기 응답 본문의 `members` 에서 동료 번호를 읽는다. 없으면 null 이다.
 *
 * apps/web 의 런타임 import 는 결제 시작·확인 함수와 들어오기 폼 픽스처뿐이다. 나머지는 `import type` 으로 가져온다.
 */

import { startPeriodPurchase, confirmPeriodPayment } from "@/server/fortune-calendar/start-purchase";
import { fixtureJoinForm } from "@/server/groups/__tests__/fixtures";
import type { MemoryGroupStore } from "@/server/groups/memory-group-store";
import type { ResultCreator } from "@/server/groups/result-creator";
import type { MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { cookieHeaderOf, ownerCookieName, ownerCookieValue } from "../../open-to-unlock/support/sessions";

import { describeThrown, startDeps } from "./b11-deep-reading";
import { postJoinGroup } from "./b14-groups";
import type { JsonResponse } from "./b14-groups";
import { ALL_PHASES, groupSeed, sessionOf } from "./b17-group-env";
import type { GroupSeedOptions } from "./b17-group-env";
import { GROUP_RESULTS, groupPersonSource } from "./groups";
import type { GroupMemberKey } from "./groups";
import { birthOf } from "./pairs";
import { useCreator, useGroups, useNow, usePersons, usePurchases, useReleased, useRequester, useSession } from "./module-mocks";
import { settle } from "./observe";
import { isolatedCase } from "./read-watch";
import type { DeepReadWatch } from "./read-watch";
import { countingRequester } from "./stubs";

export interface GroupsWorldOptions {
  groups: readonly (GroupSeedOptions & { groupId: string })[];
  now: Date;
  purchases?: readonly PurchaseRecord[];
}

export interface GroupsWorld {
  purchases: MemoryPurchaseStore;
  groups: MemoryGroupStore;
  requests: ReturnType<typeof countingRequester>;
}

export function setupGroupsWorld(watch: DeepReadWatch, options: GroupsWorldOptions): GroupsWorld {
  const seeds = options.groups.map((spec) => groupSeed(spec));
  const world = isolatedCase(watch, {
    purchases: options.purchases,
    groups: seeds.flatMap((seed) => seed.groups),
    members: seeds.flatMap((seed) => seed.members),
  });
  const requests = countingRequester();
  useGroups(world.groups);
  usePurchases(world.purchases);
  useNow(options.now);
  useReleased(ALL_PHASES);
  useSession(sessionOf());
  usePersons(groupPersonSource());
  useRequester(requests.requester);
  return { purchases: world.purchases, groups: world.groups, requests };
}

export async function startFor(world: GroupsWorld, viewer: GroupMemberKey, groupId: string, at: Date): Promise<string> {
  const deps = {
    ...startDeps(world.purchases, at, world.requests.requester),
    groups: world.groups,
    owners: { ownedResultIds: async () => [GROUP_RESULTS[viewer].resultId] },
  };
  const started = await settle(() => startPeriodPurchase({ product: "group-deep", subjectId: groupId, locale: "ko" }, cookieHeaderOf(sessionOf(viewer)), deps));
  return started.ok && started.value.status === "started" ? started.value.purchaseId : "";
}

export async function confirmFor(world: GroupsWorld, purchaseId: string, at: Date): Promise<string> {
  const confirmed = await settle(() => confirmPeriodPayment({ purchaseId, paymentKey: `pk-${purchaseId}` }, { store: world.purchases, clock: { now: () => at } }));
  return confirmed.ok ? confirmed.value.status : describeThrown(confirmed.thrown);
}

export function joinAsD(groupId: string, requestId: string): Promise<JsonResponse> {
  const resultId = GROUP_RESULTS.D.resultId;
  const creator: ResultCreator = {
    create: async () => ({ resultId, setCookie: `${ownerCookieName(resultId)}=${ownerCookieValue(resultId)}` }),
    remove: async () => undefined,
  };
  useCreator(creator);
  useSession(sessionOf());
  return postJoinGroup(groupId, fixtureJoinForm({ requestId, locale: "ko", birth: birthOf(GROUP_RESULTS.D.birth) }), null);
}

// 그룹 상세 열어보기 응답은 OpenPeriodDeepResult 라
// { status, body: { product: "group-deep", body: { year, members } } } 꼴이다.
export function membersOf(json: Record<string, unknown> | null): number[] | null {
  const outer = json?.body as Record<string, unknown> | undefined;
  const inner = outer?.body as Record<string, unknown> | undefined;
  const members = inner?.members;
  if (!Array.isArray(members)) return null;
  return members.map((member) => Number((member as { memberNo?: unknown }).memberNo));
}
