/** D1 그룹 저장소다 (ADR-0007 6절). 나가기·지우기 묶음은 `d1-group-statements.ts` 가 맡고 시각은 UTC ISO 문자열로 저장한다. */

import type { D1Database } from "@/lib/db/d1";

import { deleteGroupInBatch, leaveInBatch, removeResultInBatch } from "./d1-group-statements";
import type { GroupDeepMemberContent } from "./group-deep-content";
import { GROUP_MAX_MEMBERS } from "./group-limits";
import type { GroupMember, GroupStore, KeptPanel, KeptPeer, WorkGroup } from "./group-store";

interface GroupRow {
  id: string;
  creator_result_id: string;
  created_at: string;
}
interface MemberRow {
  group_id: string;
  result_id: string;
  member_no: number;
  joined_at: string;
}
interface PanelRow {
  purchase_id: string;
  group_id: string;
  group_created_at: string;
  viewer_result_id: string;
  viewer_member_no: number;
  year: number;
  reason: KeptPanel["reason"];
  kept_at: string;
}
interface PeerRow {
  purchase_id: string;
  peer_result_id: string;
  peer_member_no: number;
  content: string;
}

const toGroup = (row: GroupRow): WorkGroup => ({
  id: row.id,
  creatorResultId: row.creator_result_id,
  createdAt: new Date(row.created_at),
});
const toMember = (row: MemberRow): GroupMember => ({
  groupId: row.group_id,
  resultId: row.result_id,
  memberNo: row.member_no,
  joinedAt: new Date(row.joined_at),
});
const toPanel = (row: PanelRow): KeptPanel => ({
  purchaseId: row.purchase_id,
  groupId: row.group_id,
  groupCreatedAt: new Date(row.group_created_at),
  viewerResultId: row.viewer_result_id,
  viewerMemberNo: row.viewer_member_no,
  year: row.year,
  reason: row.reason,
  keptAt: new Date(row.kept_at),
});
const toPeer = (row: PeerRow): KeptPeer => ({
  purchaseId: row.purchase_id,
  peerResultId: row.peer_result_id,
  peerMemberNo: row.peer_member_no,
  content: JSON.parse(row.content) as GroupDeepMemberContent,
});

export function createD1GroupStore(db: D1Database): GroupStore {
  const findGroup: GroupStore["findGroup"] = async (groupId) => {
    const row = await db.prepare(`select * from work_groups where id = ?`).bind(groupId).first<GroupRow>();
    return row === null ? null : toGroup(row);
  };

  const findMemberByRequest: GroupStore["findMemberByRequest"] = async (groupId, requestId) => {
    const row = await db
      .prepare(`select * from work_group_members where group_id = ? and join_request_id = ?`)
      .bind(groupId, requestId)
      .first<MemberRow>();
    return row === null ? null : toMember(row);
  };

  async function findGroupByRequest(requestId: string): Promise<WorkGroup | null> {
    const row = await db.prepare(`select * from work_groups where create_request_id = ?`).bind(requestId).first<GroupRow>();
    return row === null ? null : toGroup(row);
  }

  return {
    createGroup: async (input) => {
      const same = await findGroupByRequest(input.requestId);
      if (same !== null) return { group: same, created: false };
      const now = input.now.toISOString();
      try {
        await db.batch([
          db
            .prepare(
              `insert into work_groups (id, creator_result_id, created_at, next_member_no, create_request_id)
               values (?, ?, ?, 2, ?)`,
            )
            .bind(input.id, input.creatorResultId, now, input.requestId),
          db
            .prepare(`insert into work_group_members (group_id, result_id, member_no, joined_at) values (?, ?, 1, ?)`)
            .bind(input.id, input.creatorResultId, now),
        ]);
      } catch (error) {
        // 같은 requestId 가 동시에 들어와 먼저 쓴 쪽이 있으면 그 그룹을 돌려준다
        const raced = await findGroupByRequest(input.requestId);
        if (raced === null) throw error;
        return { group: raced, created: false };
      }
      return { group: { id: input.id, creatorResultId: input.creatorResultId, createdAt: input.now }, created: true };
    },
    findGroup,
    listMembers: async (groupId) => {
      const rows = await db
        .prepare(`select * from work_group_members where group_id = ? order by member_no`)
        .bind(groupId)
        .run<MemberRow>();
      return rows.results.map(toMember);
    },
    countMembers: async (groupId) => {
      const row = await db
        .prepare(`select count(*) as total from work_group_members where group_id = ?`)
        .bind(groupId)
        .first<{ total: number }>();
      return row?.total ?? 0;
    },
    findMemberByRequest,
    listGroupsOfResult: async (resultId) => {
      const rows = await db
        .prepare(`select g.* from work_group_members m join work_groups g on g.id = m.group_id where m.result_id = ? order by g.created_at desc`)
        .bind(resultId)
        .run<GroupRow>();
      return rows.results.map(toGroup);
    },
    addMember: async (input) => {
      if ((await findGroup(input.groupId)) === null) return { result: "no_group" };
      const findExisting = () =>
        db
          .prepare(`select * from work_group_members where group_id = ? and (join_request_id = ? or result_id = ?)`)
          .bind(input.groupId, input.requestId, input.resultId)
          .first<MemberRow>();

      const again = await findExisting();
      if (again !== null) return { result: "already_added", member: toMember(again) };

      let inserted: number;
      try {
        // 10명 미만일 때만 넣는 조건부 문장과 next_member_no 올리기를 한 batch 로 친다
        const results = await db.batch([
          db
            .prepare(
              `insert into work_group_members (group_id, result_id, member_no, joined_at, join_request_id)
               select g.id, ?, g.next_member_no, ?, ? from work_groups g
               where g.id = ? and (select count(*) from work_group_members where group_id = g.id) < ?`,
            )
            .bind(input.resultId, input.now.toISOString(), input.requestId, input.groupId, GROUP_MAX_MEMBERS),
          db
            .prepare(
              `update work_groups set next_member_no = next_member_no + 1
               where id = ? and exists (select 1 from work_group_members where group_id = ? and join_request_id = ?)`,
            )
            .bind(input.groupId, input.groupId, input.requestId),
        ]);
        inserted = results[0]?.meta.changes ?? 0;
      } catch (error) {
        // 같은 요청이 동시에 들어와 유일 제약에 걸렸으면 먼저 쓴 멤버를 돌려준다
        const raced = await findExisting();
        if (raced === null) throw error;
        return { result: "already_added", member: toMember(raced) };
      }

      const member = await findMemberByRequest(input.groupId, input.requestId);
      if (inserted === 0 || member === null) {
        // 앞의 확인과 batch 사이에 마지막 멤버가 나가 그룹이 지워졌으면 다른 구현처럼 no_group 이다
        if ((await findGroup(input.groupId)) === null) return { result: "no_group" };
        return { result: "full" };
      }
      return { result: "added", member };
    },
    leaveGroup: (groupId, resultId, panels) => leaveInBatch(db, groupId, resultId, panels),
    deleteGroup: (groupId, panels) => deleteGroupInBatch(db, groupId, panels),
    removeResultEverywhere: (resultId) => removeResultInBatch(db, resultId),
    findKeptPanel: async (purchaseId) => {
      const row = await db.prepare(`select * from group_deep_kept_panels where purchase_id = ?`).bind(purchaseId).first<PanelRow>();
      return row === null ? null : toPanel(row);
    },
    listKeptPanels: async (viewerResultId) => {
      const rows = await db
        .prepare(`select * from group_deep_kept_panels where viewer_result_id = ? order by year desc, group_created_at desc`)
        .bind(viewerResultId)
        .run<PanelRow>();
      return rows.results.map(toPanel);
    },
    listKeptPeers: async (purchaseId) => {
      const rows = await db
        .prepare(`select * from group_deep_kept_peers where purchase_id = ? order by peer_member_no`)
        .bind(purchaseId)
        .run<PeerRow>();
      return rows.results.map(toPeer);
    },
  };
}
