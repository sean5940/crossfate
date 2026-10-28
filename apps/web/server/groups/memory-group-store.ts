/**
 * 메모리 그룹 저장소다 (ADR-0007 6절 `memory-group-store.ts`). 인수 테스트와 단위 테스트가 쓴다.
 * 메서드 안에는 `await` 이 없어 판정과 쓰기 사이에 다른 호출이 끼어들지 않는다.
 * `failNext` 로 건 오류는 그 메서드의 다음 호출 한 번이 아무것도 바꾸기 전에 던진다.
 */

import { GROUP_MAX_MEMBERS } from "./group-limits";
import type { AddMemberResult, GroupMember, GroupStore, KeptPanel, KeptPanelInput, KeptPeer, WorkGroup } from "./group-store";

export interface MemoryGroupStore extends GroupStore {
  /** 저장소 오류 주입 (AC-fortune-calendar-032) */
  failNext(method: keyof GroupStore, error?: Error): void;
}

interface GroupRow extends WorkGroup {
  nextMemberNo: number;
  requestId: string | null;
}

interface MemberRow extends GroupMember {
  requestId: string | null;
}

export function createMemoryGroupStore(seed?: {
  groups?: readonly (WorkGroup & { nextMemberNo: number })[];
  members?: readonly GroupMember[];
  kept?: readonly KeptPanelInput[];
}): MemoryGroupStore {
  const groups = new Map<string, GroupRow>();
  for (const group of seed?.groups ?? []) groups.set(group.id, { ...group, requestId: null });
  let members: MemberRow[] = (seed?.members ?? []).map((member) => ({ ...member, requestId: null }));
  const panels = new Map<string, KeptPanel>();
  let peers: KeptPeer[] = [];
  const pending = new Map<keyof GroupStore, Error>();

  function putPanels(inputs: readonly KeptPanelInput[]): void {
    for (const input of inputs) {
      panels.set(input.panel.purchaseId, { ...input.panel });
      peers = peers.filter((peer) => peer.purchaseId !== input.panel.purchaseId);
      for (const peer of input.peers) peers.push({ ...peer });
    }
  }

  function removeMember(groupId: string, resultId: string): void {
    members = members.filter((member) => !(member.groupId === groupId && member.resultId === resultId));
  }

  /** 그 결과가 동료로 든 보관 행을 지운다. `groupId` 를 주면 그 그룹의 판에서만 지운다. */
  function removePeerRows(resultId: string, groupId?: string): void {
    peers = peers.filter((peer) => {
      if (peer.peerResultId !== resultId) return true;
      return groupId !== undefined && panels.get(peer.purchaseId)?.groupId !== groupId;
    });
  }

  function dropGroupIfEmpty(groupId: string): boolean {
    if (members.some((member) => member.groupId === groupId)) return false;
    groups.delete(groupId);
    return true;
  }

  function publicMember(member: MemberRow): GroupMember {
    return { groupId: member.groupId, resultId: member.resultId, memberNo: member.memberNo, joinedAt: member.joinedAt };
  }

  function publicGroup(group: GroupRow): WorkGroup {
    return { id: group.id, creatorResultId: group.creatorResultId, createdAt: group.createdAt };
  }

  const store: GroupStore = {
    createGroup: async (input) => {
      const same = [...groups.values()].find((group) => group.requestId === input.requestId);
      if (same !== undefined) return { group: publicGroup(same), created: false };
      if (groups.has(input.id)) throw new Error(`그룹 id 가 겹친다: ${input.id}`);
      const row: GroupRow = {
        id: input.id,
        creatorResultId: input.creatorResultId,
        createdAt: input.now,
        nextMemberNo: 2,
        requestId: input.requestId,
      };
      groups.set(row.id, row);
      members.push({ groupId: row.id, resultId: input.creatorResultId, memberNo: 1, joinedAt: input.now, requestId: null });
      return { group: publicGroup(row), created: true };
    },
    findGroup: async (groupId) => {
      const row = groups.get(groupId);
      return row === undefined ? null : publicGroup(row);
    },
    listMembers: async (groupId) =>
      members
        .filter((member) => member.groupId === groupId)
        .sort((a, b) => a.memberNo - b.memberNo)
        .map(publicMember),
    countMembers: async (groupId) => members.filter((member) => member.groupId === groupId).length,
    findMemberByRequest: async (groupId, requestId) => {
      const found = members.find((member) => member.groupId === groupId && member.requestId === requestId);
      return found === undefined ? null : publicMember(found);
    },
    listGroupsOfResult: async (resultId) =>
      members
        .filter((member) => member.resultId === resultId)
        .flatMap((member) => {
          const row = groups.get(member.groupId);
          return row === undefined ? [] : [publicGroup(row)];
        })
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    addMember: async (input): Promise<AddMemberResult> => {
      const row = groups.get(input.groupId);
      if (row === undefined) return { result: "no_group" };
      const groupMembers = members.filter((member) => member.groupId === input.groupId);
      const again = groupMembers.find((member) => member.requestId === input.requestId || member.resultId === input.resultId);
      if (again !== undefined) return { result: "already_added", member: publicMember(again) };
      if (groupMembers.length >= GROUP_MAX_MEMBERS) return { result: "full" };
      const added: MemberRow = {
        groupId: input.groupId,
        resultId: input.resultId,
        memberNo: row.nextMemberNo,
        joinedAt: input.now,
        requestId: input.requestId,
      };
      row.nextMemberNo += 1;
      members.push(added);
      return { result: "added", member: publicMember(added) };
    },
    leaveGroup: async (groupId, resultId, kept) => {
      if (!members.some((member) => member.groupId === groupId && member.resultId === resultId)) {
        return { removed: false, groupDeleted: false };
      }
      putPanels(kept);
      removeMember(groupId, resultId);
      removePeerRows(resultId, groupId);
      return { removed: true, groupDeleted: dropGroupIfEmpty(groupId) };
    },
    deleteGroup: async (groupId, kept) => {
      putPanels(kept);
      members = members.filter((member) => member.groupId !== groupId);
      groups.delete(groupId);
    },
    removeResultEverywhere: async (resultId) => {
      const groupIds = members
        .filter((member) => member.resultId === resultId)
        .map((member) => member.groupId)
        .sort();
      const deletedGroupIds: string[] = [];
      for (const groupId of groupIds) {
        removeMember(groupId, resultId);
        if (dropGroupIfEmpty(groupId)) deletedGroupIds.push(groupId);
      }
      for (const [purchaseId, panel] of [...panels]) {
        if (panel.viewerResultId !== resultId) continue;
        panels.delete(purchaseId);
        peers = peers.filter((peer) => peer.purchaseId !== purchaseId);
      }
      removePeerRows(resultId);
      return { groupIds, deletedGroupIds };
    },
    findKeptPanel: async (purchaseId) => {
      const panel = panels.get(purchaseId);
      return panel === undefined ? null : { ...panel };
    },
    listKeptPanels: async (viewerResultId) =>
      [...panels.values()]
        .filter((panel) => panel.viewerResultId === viewerResultId)
        .sort((a, b) => b.year - a.year || b.groupCreatedAt.getTime() - a.groupCreatedAt.getTime())
        .map((panel) => ({ ...panel })),
    listKeptPeers: async (purchaseId) =>
      peers
        .filter((peer) => peer.purchaseId === purchaseId)
        .sort((a, b) => a.peerMemberNo - b.peerMemberNo)
        .map((peer) => ({ ...peer })),
  };

  putPanels(seed?.kept ?? []);

  const wrapped = {} as GroupStore;
  for (const method of Object.keys(store) as (keyof GroupStore)[]) {
    const original = store[method] as (...args: unknown[]) => Promise<unknown>;
    (wrapped as unknown as Record<string, unknown>)[method] = (...args: unknown[]) => {
      const error = pending.get(method);
      if (error !== undefined) {
        pending.delete(method);
        return Promise.reject(error);
      }
      return original(...args);
    };
  }

  return {
    ...wrapped,
    failNext: (method, error) => {
      pending.set(method, error ?? new Error(`${method} 실패 주입`));
    },
  };
}
