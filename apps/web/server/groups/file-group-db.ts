/**
 * 파일 그룹 저장소가 `groups.json` 에 담는 꼴과 그 위의 행 도우미다 (`file-group-store.ts` 가 쓴다).
 *
 * `store.json` 에 두지 않는 까닭은 `lib/db/file.ts` 의 `save()` 가 모르는 최상위 칸을 버려서
 * 결과 하나만 저장해도 그룹이 사라지기 때문이다.
 * 파일이 없으면 빈 저장소로 읽는다. JSON 이 깨졌으면 던진다. 빈 저장소로 읽고 덮어쓰면 기록이 사라진다.
 * 읽기·쓰기는 동기 `node:fs` 다. 쓸 때는 임시 파일에 쓰고 이름을 바꿔 붙인다.
 */

import { readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { GroupMember, KeptPanel, KeptPanelInput, KeptPeer, WorkGroup } from "./group-store";

const GROUPS_FILE_NAME = "groups.json";

export interface StoredGroup {
  id: string;
  creatorResultId: string;
  createdAt: string;
  nextMemberNo: number;
  requestId: string;
}

export interface StoredMember {
  groupId: string;
  resultId: string;
  memberNo: number;
  joinedAt: string;
  requestId: string | null;
}

/** 시각 칸만 ISO 문자열로 바뀐 `KeptPanel` 이다. */
export type StoredPanel = Omit<KeptPanel, "groupCreatedAt" | "keptAt"> & { groupCreatedAt: string; keptAt: string };

export interface Database {
  groups: StoredGroup[];
  members: StoredMember[];
  panels: StoredPanel[];
  peers: KeptPeer[];
}

function groupsFile(dir: string): string {
  // 폴더 경로도 참조로 잡혀 폴더째 빌드 결과물에 들어간다. `file-purchase-store.ts` 와 같은 까닭으로 막는다.
  return path.join(/*turbopackIgnore: true*/ dir, GROUPS_FILE_NAME);
}

export function readDatabase(dir: string): Database {
  let text: string;
  try {
    text = readFileSync(/*turbopackIgnore: true*/ groupsFile(dir), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return { groups: [], members: [], panels: [], peers: [] };
    throw error;
  }
  return JSON.parse(text) as Database;
}

export function writeDatabase(dir: string, db: Database): void {
  const file = groupsFile(dir);
  const temp = `${file}.tmp`;
  writeFileSync(/*turbopackIgnore: true*/ temp, JSON.stringify(db, null, 2), "utf8");
  renameSync(/*turbopackIgnore: true*/ temp, /*turbopackIgnore: true*/ file);
}

export function toGroup(row: StoredGroup): WorkGroup {
  return { id: row.id, creatorResultId: row.creatorResultId, createdAt: new Date(row.createdAt) };
}

export function toMember(row: StoredMember): GroupMember {
  return { groupId: row.groupId, resultId: row.resultId, memberNo: row.memberNo, joinedAt: new Date(row.joinedAt) };
}

export function toPanel(row: StoredPanel): KeptPanel {
  return { ...row, groupCreatedAt: new Date(row.groupCreatedAt), keptAt: new Date(row.keptAt) };
}

/** 판 행을 덮어쓰고 그 판의 동료 행을 새로 채운다. */
export function putPanels(db: Database, inputs: readonly KeptPanelInput[]): void {
  for (const { panel, peers } of inputs) {
    const stored: StoredPanel = { ...panel, groupCreatedAt: panel.groupCreatedAt.toISOString(), keptAt: panel.keptAt.toISOString() };
    db.panels = [...db.panels.filter((row) => row.purchaseId !== panel.purchaseId), stored];
    db.peers = [...db.peers.filter((peer) => peer.purchaseId !== panel.purchaseId), ...peers.map((peer) => ({ ...peer }))];
  }
}

/** 그 결과가 동료로 든 보관 행을 지운다. `groupId` 를 주면 그 그룹의 판에서만 지운다. */
export function removePeerRows(db: Database, resultId: string, groupId?: string): void {
  db.peers = db.peers.filter((peer) => {
    if (peer.peerResultId !== resultId) return true;
    return groupId !== undefined && db.panels.find((panel) => panel.purchaseId === peer.purchaseId)?.groupId !== groupId;
  });
}

export function removeMember(db: Database, groupId: string, resultId: string): void {
  db.members = db.members.filter((member) => !(member.groupId === groupId && member.resultId === resultId));
}

export function dropGroupIfEmpty(db: Database, groupId: string): boolean {
  if (db.members.some((member) => member.groupId === groupId)) return false;
  db.groups = db.groups.filter((group) => group.id !== groupId);
  return true;
}
