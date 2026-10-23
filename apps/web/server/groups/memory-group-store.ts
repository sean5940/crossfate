/**
 * 메모리 그룹 저장소의 스텁이다 (ADR-0007 6절 `memory-group-store.ts`). TASK-4 가 채운다.
 * 스텁은 어떤 입력에도 저장하지 않고 반환 타입의 기본값만 돌려준다. `failNext` 는 아무 일도 하지 않는다.
 */

import type { GroupMember, GroupStore, KeptPanelInput, WorkGroup } from "./group-store";

export interface MemoryGroupStore extends GroupStore {
  /** 저장소 오류 주입 (AC-fortune-calendar-032) */
  failNext(method: keyof GroupStore, error?: Error): void;
}

export function createMemoryGroupStore(_seed?: {
  groups?: readonly (WorkGroup & { nextMemberNo: number })[];
  members?: readonly GroupMember[];
  kept?: readonly KeptPanelInput[];
}): MemoryGroupStore {
  return {
    createGroup: async (input) => ({
      group: { id: input.id, creatorResultId: input.creatorResultId, createdAt: input.now },
      created: false,
    }),
    findGroup: async (_groupId) => null,
    listMembers: async (_groupId) => [],
    countMembers: async (_groupId) => 0,
    findMemberByRequest: async (_groupId, _requestId) => null,
    listGroupsOfResult: async (_resultId) => [],
    addMember: async (_input) => ({ result: "no_group" }),
    leaveGroup: async (_groupId, _resultId, _panels) => ({ removed: false, groupDeleted: false }),
    deleteGroup: async (_groupId, _panels) => undefined,
    removeResultEverywhere: async (_resultId) => ({ groupIds: [], deletedGroupIds: [] }),
    findKeptPanel: async (_purchaseId) => null,
    listKeptPanels: async (_viewerResultId) => [],
    listKeptPeers: async (_purchaseId) => [],
    failNext: (_method, _error) => undefined,
  };
}
