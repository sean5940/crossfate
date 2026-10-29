/**
 * 그룹 보는 사람 판정의 스텁이다 (ADR-0007 6절 `viewer.ts`). TASK-4 가 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 11): 한 브라우저가 여러 결과의 소유 쿠키를 가질 수 있어 `own_<결과 id>` 접두어로 훑는다 (`lib/ownership.ts:18-66`).
 */

import { getOwnershipReader, type OwnershipReader } from "@/server/fortune-calendar/ownership";

import { getGroupStore, type GroupMember, type GroupStore } from "./group-store";

/** 소유 쿠키의 결과 가운데 지금 멤버를 낸다. 둘 이상이면 member_no 가 가장 작은 것이다. */
export async function resolveViewer(
  groupId: string,
  cookieHeader: string | null,
  deps?: { groups: GroupStore; owners: OwnershipReader },
): Promise<GroupMember | null> {
  const groups = deps?.groups ?? getGroupStore();
  const owners = deps?.owners ?? getOwnershipReader();
  const owned = new Set(await owners.ownedResultIds(cookieHeader));
  if (owned.size === 0) return null;
  // listMembers 는 member_no 오름차순이라 처음 걸리는 멤버가 가장 작은 번호다.
  const members = await groups.listMembers(groupId);
  return members.find((m) => owned.has(m.resultId)) ?? null;
}

export async function isCurrentMember(
  groupId: string,
  resultId: string,
  deps?: { groups: GroupStore },
): Promise<boolean> {
  const groups = deps?.groups ?? getGroupStore();
  const members = await groups.listMembers(groupId);
  return members.some((m) => m.resultId === resultId);
}
