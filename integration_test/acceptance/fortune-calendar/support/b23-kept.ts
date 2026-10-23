/**
 * batch 23 의 멤버가 0명이 되어 지워진 그룹의 남은 판 시험(TC-fortune-calendar-086)이 쓰는 도우미다.
 *
 * - `setupAllLeftWorld(watch, { groupId, members, now })`: 그룹 하나를 세우고 단계 셋·기준 시각·사람 출처·결과 생성 대역·결제 요청 스텁을 끼운다.
 * - `startGroupDeep`·`confirmGroupDeep`·`openGroupDeep`: 그룹 상세 결제 시작·확인·열어보기를 그 멤버의 쿠키로 부른다. 던짐은 글자로 받는다.
 * - `renderResultAs(viewer, resultId)`: 한국어 결과 페이지를 그 멤버(없으면 쿠키 없는 브라우저)의 쿠키로 그린다.
 * - `keptAreasIn(html)`: `09.kept_area` 마다 제목·그룹 줄·안에 든 Key·`href` 목록을 문서 순서로 낸다.
 *
 * b21-kept.ts 의 같은 이름 도우미를 이 batch 가 쓰는 만큼만 다시 적었다(다른 batch 의 도우미를 고치거나 import 하지 않으려는 것이다).
 */

import { confirmPeriodPayment, startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import type { PersonSource } from "@/server/fortune-calendar/person-source";

import { findAllByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";
import { cookieHeaderOf } from "../../open-to-unlock/support/sessions";

import { describeThrown, keyOf, postOpen, startDeps } from "./b11-deep-reading";
import type { OpenResponse } from "./b11-deep-reading";
import { ALL_PHASES, groupSeed, renderGroup, sessionOf } from "./b17-group-env";
import type { GroupSeedOptions } from "./b17-group-env";
import { GROUP_RESULTS, groupPersonSource } from "./groups";
import type { GroupMemberKey } from "./groups";
import { useCreator, useGroups, useNow, usePersons, usePurchases, useReleased, useRequester, useSession } from "./module-mocks";
import { settle } from "./observe";
import type { SettledRender } from "./observe";
import { isolatedCase } from "./read-watch";
import type { DeepReadWatch, IsolatedCase } from "./read-watch";
import { countingRequester, creatorDouble } from "./stubs";

export interface AllLeftWorld extends IsolatedCase {
  persons: PersonSource;
  requests: ReturnType<typeof countingRequester>;
}

export function setupAllLeftWorld(watch: DeepReadWatch, options: GroupSeedOptions & { now: Date }): AllLeftWorld {
  const seed = groupSeed(options);
  const world = isolatedCase(watch, { groups: seed.groups, members: seed.members });
  const requests = countingRequester();
  const persons = groupPersonSource();
  useGroups(world.groups);
  usePurchases(world.purchases);
  useNow(options.now);
  useReleased(ALL_PHASES);
  useSession(sessionOf());
  usePersons(persons);
  useCreator(creatorDouble().creator);
  useRequester(requests.requester);
  return { ...world, persons, requests };
}

/** 그 멤버의 쿠키로 그룹 상세 결제를 시작한다. 시작하지 못하면 빈 문자열이다. */
export async function startGroupDeep(world: AllLeftWorld, viewer: GroupMemberKey, groupId: string, at: Date): Promise<string> {
  const deps = {
    ...startDeps(world.purchases, at, world.requests.requester),
    groups: world.groups,
    owners: { ownedResultIds: async () => [GROUP_RESULTS[viewer].resultId] },
  };
  const started = await settle(() => startPeriodPurchase({ product: "group-deep", subjectId: groupId, locale: "ko" }, cookieHeaderOf(sessionOf(viewer)), deps));
  return started.ok && started.value.status === "started" ? started.value.purchaseId : "";
}

/** 결제를 확인한다. 결과 상태 글자나 던진 글자를 낸다. */
export async function confirmGroupDeep(world: AllLeftWorld, purchaseId: string, at: Date): Promise<string> {
  const confirmed = await settle(() => confirmPeriodPayment({ purchaseId, paymentKey: `pk-${purchaseId}` }, { store: world.purchases, clock: { now: () => at } }));
  return confirmed.ok ? confirmed.value.status : describeThrown(confirmed.thrown);
}

export function openGroupDeep(groupId: string, viewer: GroupMemberKey): Promise<OpenResponse> {
  return postOpen(
    { product: "group-deep", subjectId: groupId, periodKey: "2027", viewerResultId: GROUP_RESULTS[viewer].resultId },
    cookieHeaderOf(sessionOf(viewer)),
  );
}

export function renderResultAs(viewer: GroupMemberKey | null, resultId: string): Promise<SettledRender> {
  return renderGroup(viewer === null ? sessionOf() : sessionOf(viewer), resultId, { name: "result-page" });
}

export interface KeptAreaReading {
  title: string | null;
  group: string | null;
  keys: string[];
  hrefs: string[];
}

export function keptAreasIn(html: string): KeptAreaReading[] {
  const { document, close } = parseHtml(html);
  try {
    return findAllByKey(document, keyOf("09", "kept_area")).map((area) => ({
      title: (area.querySelector(`[data-ux-key="${keyOf("09", "kept_title")}"]`)?.textContent ?? "").trim() || null,
      group: (area.querySelector(`[data-ux-key="${keyOf("09", "kept_group")}"]`)?.textContent ?? "").trim() || null,
      keys: Array.from(area.querySelectorAll("[data-ux-key]"), (node) => node.getAttribute("data-ux-key") ?? ""),
      hrefs: Array.from(area.querySelectorAll("a[href]"), (node) => node.getAttribute("href") ?? ""),
    }));
  } finally {
    close();
  }
}
