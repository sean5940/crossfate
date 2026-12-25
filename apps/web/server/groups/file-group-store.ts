/**
 * 로컬 파일 위의 그룹 저장소다 (ADR-0007 6절 `file-group-store.ts`).
 *
 * `<dir>/groups.json` 한 파일에 그룹 표 네 개를 담는다. 담는 꼴과 읽기·쓰기는 `file-group-db.ts` 에 있다.
 * 읽기·판정·쓰기를 `await` 없이 끝내 동시에 들어온 요청도 차례로 판정한다.
 * 로컬 `next dev` 전용이다. 운영 서버 코드는 D1 바인딩이 없을 때만 이 구현을 고른다.
 */

import { forgetLocalWeeklyViews } from "../metrics/weekly-views";
import {
  dropGroupIfEmpty,
  putPanels,
  readDatabase,
  removeMember,
  removePeerRows,
  toGroup,
  toMember,
  toPanel,
  writeDatabase,
  type StoredGroup,
  type StoredMember,
} from "./file-group-db";
import { GROUP_MAX_MEMBERS } from "./group-limits";
import type { AddMemberResult, GroupStore } from "./group-store";

export function createFileGroupStore(dir: string): GroupStore {
  return {
    createGroup: async (input) => {
      const db = readDatabase(dir);
      const same = db.groups.find((group) => group.requestId === input.requestId);
      if (same !== undefined) return { group: toGroup(same), created: false };
      if (db.groups.some((group) => group.id === input.id)) throw new Error(`그룹 id 가 겹친다: ${input.id}`);
      const at = input.now.toISOString();
      const row: StoredGroup = { id: input.id, creatorResultId: input.creatorResultId, createdAt: at, nextMemberNo: 2, requestId: input.requestId };
      db.groups.push(row);
      db.members.push({ groupId: row.id, resultId: input.creatorResultId, memberNo: 1, joinedAt: at, requestId: null });
      writeDatabase(dir, db);
      return { group: toGroup(row), created: true };
    },
    findGroup: async (groupId) => {
      const row = readDatabase(dir).groups.find((group) => group.id === groupId);
      return row === undefined ? null : toGroup(row);
    },
    listMembers: async (groupId) =>
      readDatabase(dir)
        .members.filter((member) => member.groupId === groupId)
        .sort((a, b) => a.memberNo - b.memberNo)
        .map(toMember),
    countMembers: async (groupId) => readDatabase(dir).members.filter((member) => member.groupId === groupId).length,
    findMemberByRequest: async (groupId, requestId) => {
      const found = readDatabase(dir).members.find((member) => member.groupId === groupId && member.requestId === requestId);
      return found === undefined ? null : toMember(found);
    },
    listGroupsOfResult: async (resultId) => {
      const db = readDatabase(dir);
      return db.members
        .filter((member) => member.resultId === resultId)
        .flatMap((member) => db.groups.filter((group) => group.id === member.groupId).map(toGroup))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    },
    addMember: async (input): Promise<AddMemberResult> => {
      const db = readDatabase(dir);
      const row = db.groups.find((group) => group.id === input.groupId);
      if (row === undefined) return { result: "no_group" };
      const groupMembers = db.members.filter((member) => member.groupId === input.groupId);
      const again = groupMembers.find((member) => member.requestId === input.requestId || member.resultId === input.resultId);
      if (again !== undefined) return { result: "already_added", member: toMember(again) };
      if (groupMembers.length >= GROUP_MAX_MEMBERS) return { result: "full" };
      const joinedAt = input.now.toISOString();
      const added: StoredMember = { groupId: input.groupId, resultId: input.resultId, memberNo: row.nextMemberNo, joinedAt, requestId: input.requestId };
      row.nextMemberNo += 1;
      db.members.push(added);
      writeDatabase(dir, db);
      return { result: "added", member: toMember(added) };
    },
    leaveGroup: async (groupId, resultId, kept) => {
      const db = readDatabase(dir);
      if (!db.members.some((member) => member.groupId === groupId && member.resultId === resultId)) {
        return { removed: false, groupDeleted: false };
      }
      putPanels(db, kept);
      removeMember(db, groupId, resultId);
      removePeerRows(db, resultId, groupId);
      const groupDeleted = dropGroupIfEmpty(db, groupId);
      writeDatabase(dir, db);
      if (groupDeleted) forgetLocalWeeklyViews("group", [groupId]);
      return { removed: true, groupDeleted };
    },
    deleteGroup: async (groupId, kept) => {
      const db = readDatabase(dir);
      putPanels(db, kept);
      db.members = db.members.filter((member) => member.groupId !== groupId);
      db.groups = db.groups.filter((group) => group.id !== groupId);
      writeDatabase(dir, db);
      forgetLocalWeeklyViews("group", [groupId]);
    },
    removeResultEverywhere: async (resultId) => {
      const db = readDatabase(dir);
      const groupIds = db.members
        .filter((member) => member.resultId === resultId)
        .map((member) => member.groupId)
        .sort();
      const deletedGroupIds: string[] = [];
      for (const groupId of groupIds) {
        removeMember(db, groupId, resultId);
        if (dropGroupIfEmpty(db, groupId)) deletedGroupIds.push(groupId);
      }
      const ownPurchaseIds = new Set(db.panels.filter((panel) => panel.viewerResultId === resultId).map((panel) => panel.purchaseId));
      db.panels = db.panels.filter((panel) => !ownPurchaseIds.has(panel.purchaseId));
      db.peers = db.peers.filter((peer) => !ownPurchaseIds.has(peer.purchaseId));
      removePeerRows(db, resultId);
      writeDatabase(dir, db);
      forgetLocalWeeklyViews("group", deletedGroupIds);
      return { groupIds, deletedGroupIds };
    },
    findKeptPanel: async (purchaseId) => {
      const row = readDatabase(dir).panels.find((panel) => panel.purchaseId === purchaseId);
      return row === undefined ? null : toPanel(row);
    },
    listKeptPanels: async (viewerResultId) =>
      readDatabase(dir)
        .panels.filter((panel) => panel.viewerResultId === viewerResultId)
        .map(toPanel)
        .sort((a, b) => b.year - a.year || b.groupCreatedAt.getTime() - a.groupCreatedAt.getTime()),
    listKeptPeers: async (purchaseId) =>
      readDatabase(dir)
        .peers.filter((peer) => peer.purchaseId === purchaseId)
        .sort((a, b) => a.peerMemberNo - b.peerMemberNo),
  };
}
