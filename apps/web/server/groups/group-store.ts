/**
 * 그룹 저장소 계약이다 (ADR-0007 6절 `group-store.ts`). 구현은 TASK-4 가 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 24·25): `purchases` 를 외래 키로 가리키는 표는 없고 `matches` 가 `readings` 만 참조한다.
 * 파일 저장소는 `<DATA_DIR>/store.json` 이다 (`lib/db/file.ts:77`). 그룹 표 네 개는 이관 0006 이 만든다.
 */

import type { GroupDeepMemberContent } from "./group-deep-content";

export const GROUP_MAX_MEMBERS = 10;

export const FORTUNE_CALENDAR_GROUP_TABLES = [
  "work_groups",
  "work_group_members",
  "group_deep_kept_panels",
  "group_deep_kept_peers",
] as const;

export interface WorkGroup {
  id: string;
  creatorResultId: string;
  createdAt: Date;
}

export interface GroupMember {
  groupId: string;
  resultId: string;
  memberNo: number;
  joinedAt: Date;
}

export type AddMemberResult =
  | { result: "added" | "already_added"; member: GroupMember }
  | { result: "full" }
  | { result: "no_group" };

export type KeptReason = "deleted" | "left";

export interface KeptPanel {
  purchaseId: string;
  groupId: string;
  groupCreatedAt: Date;
  viewerResultId: string;
  viewerMemberNo: number;
  year: number;
  reason: KeptReason;
  keptAt: Date;
}

export interface KeptPeer {
  purchaseId: string;
  peerResultId: string;
  peerMemberNo: number;
  content: GroupDeepMemberContent;
}

export interface KeptPanelInput {
  panel: KeptPanel;
  peers: readonly KeptPeer[];
}

export interface GroupStore {
  /** 그룹 행과 만든 사람 멤버 행(member_no 1)을 한 batch 로 쓴다. 같은 requestId 면 created false 와 기존 그룹을 낸다. */
  createGroup(input: { id: string; creatorResultId: string; requestId: string; now: Date }): Promise<{ group: WorkGroup; created: boolean }>;
  findGroup(groupId: string): Promise<WorkGroup | null>;
  /** member_no 오름차순 */
  listMembers(groupId: string): Promise<GroupMember[]>;
  countMembers(groupId: string): Promise<number>;
  findMemberByRequest(groupId: string, requestId: string): Promise<GroupMember | null>;
  /** 그 결과가 지금 멤버인 그룹이다. created_at 내림차순 */
  listGroupsOfResult(resultId: string): Promise<WorkGroup[]>;
  /** 조건부 한 문장과 next_member_no 올리기를 한 batch 로 친다. */
  addMember(input: { groupId: string; resultId: string; requestId: string; now: Date }): Promise<AddMemberResult>;
  /** 나가기 (1)~(4)를 한 batch 로 친다. 실패하면 throw 하고 아무것도 바뀌지 않는다. */
  leaveGroup(groupId: string, resultId: string, panels: readonly KeptPanelInput[]): Promise<{ removed: boolean; groupDeleted: boolean }>;
  /** 판 넣기·멤버 행 지우기·그룹 행 지우기를 한 batch 로 친다. 실패하면 throw 하고 아무것도 바뀌지 않는다. */
  deleteGroup(groupId: string, panels: readonly KeptPanelInput[]): Promise<void>;
  /** `groupIds` 는 그 결과가 멤버였던 그룹이고 `deletedGroupIds` 는 그 가운데 지운 그룹이다. */
  removeResultEverywhere(resultId: string): Promise<{ groupIds: string[]; deletedGroupIds: string[] }>;
  findKeptPanel(purchaseId: string): Promise<KeptPanel | null>;
  /** year 내림차순이고 같은 해는 group_created_at 내림차순이다. */
  listKeptPanels(viewerResultId: string): Promise<KeptPanel[]>;
  /** peer_member_no 오름차순 */
  listKeptPeers(purchaseId: string): Promise<KeptPeer[]>;
}

/**
 * `lib/db/index.ts` 의 `store()` 가 고른 구현 위에 얹는다. 구현 셋(d1·file·memory)은 다음 batch 가 만들어서
 * 이 스텁은 아직 어느 구현에도 잇지 않고 기본값만 돌려준다.
 */
export function getGroupStore(): GroupStore {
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
  };
}
