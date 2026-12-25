/**
 * D1 그룹 저장소의 여러 문장 묶음이다 (ADR-0007 3절). 나가기·그룹 지우기·결과 지우기를 각각 한 batch 로 친다.
 * 표는 이관 0006 이 만든다. 여기서는 문장만 조립한다.
 */

import type { D1Database } from "@/lib/db/d1";

import { deleteWeeklyViewsStatement } from "../metrics/weekly-view-statements";
import type { KeptPanelInput } from "./group-store";

type Statement = ReturnType<D1Database["prepare"]>;

/** 넘긴 판마다 판 행을 덮어쓰고 동료 행을 새로 채운다. */
function keptStatements(db: D1Database, inputs: readonly KeptPanelInput[]): Statement[] {
  return inputs.flatMap(({ panel, peers }) => [
    db
      .prepare(
        `insert or replace into group_deep_kept_panels
           (purchase_id, group_id, group_created_at, viewer_result_id, viewer_member_no, year, reason, kept_at)
         values (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        panel.purchaseId,
        panel.groupId,
        panel.groupCreatedAt.toISOString(),
        panel.viewerResultId,
        panel.viewerMemberNo,
        panel.year,
        panel.reason,
        panel.keptAt.toISOString(),
      ),
    db.prepare(`delete from group_deep_kept_peers where purchase_id = ?`).bind(panel.purchaseId),
    ...peers.map((peer) =>
      db
        .prepare(
          `insert or replace into group_deep_kept_peers (purchase_id, peer_result_id, peer_member_no, content)
           values (?, ?, ?, ?)`,
        )
        .bind(peer.purchaseId, peer.peerResultId, peer.peerMemberNo, JSON.stringify(peer.content)),
    ),
  ]);
}

/** `dropGroupIfEmpty` 가 지울 그룹의 열람 줄이다. 멤버 행을 지운 뒤에 친다. */
function dropViewsIfEmpty(db: D1Database, groupId: string): Statement {
  return deleteWeeklyViewsStatement(
    db,
    "group",
    "select ? where not exists (select 1 from work_group_members where group_id = ?)",
    [groupId, groupId],
  );
}

function dropGroupIfEmpty(db: D1Database, groupId: string): Statement {
  return db
    .prepare(`delete from work_groups where id = ? and not exists (select 1 from work_group_members where group_id = ?)`)
    .bind(groupId, groupId);
}

/**
 * 그 결과가 멤버가 아니면 아무것도 치지 않는다.
 * 마지막 멤버였으면 그룹 행까지 지우고 groupDeleted 를 true 로 낸다.
 */
export async function leaveInBatch(
  db: D1Database,
  groupId: string,
  resultId: string,
  kept: readonly KeptPanelInput[],
): Promise<{ removed: boolean; groupDeleted: boolean }> {
  const member = await db
    .prepare(`select 1 as found from work_group_members where group_id = ? and result_id = ?`)
    .bind(groupId, resultId)
    .first();
  if (member === null) return { removed: false, groupDeleted: false };

  const results = await db.batch([
    ...keptStatements(db, kept),
    db
      .prepare(
        `delete from group_deep_kept_peers
         where peer_result_id = ? and purchase_id in (select purchase_id from group_deep_kept_panels where group_id = ?)`,
      )
      .bind(resultId, groupId),
    db.prepare(`delete from work_group_members where group_id = ? and result_id = ?`).bind(groupId, resultId),
    dropViewsIfEmpty(db, groupId),
    dropGroupIfEmpty(db, groupId),
  ]);
  return { removed: true, groupDeleted: (results[results.length - 1]?.meta.changes ?? 0) > 0 };
}

export async function deleteGroupInBatch(db: D1Database, groupId: string, kept: readonly KeptPanelInput[]): Promise<void> {
  await db.batch([
    ...keptStatements(db, kept),
    db.prepare(`delete from work_group_members where group_id = ?`).bind(groupId),
    deleteWeeklyViewsStatement(db, "group", "?", [groupId]),
    db.prepare(`delete from work_groups where id = ?`).bind(groupId),
  ]);
}

/** 결과가 멤버였던 그룹 id 를 정렬해 읽은 뒤 그 결과의 흔적을 한 batch 로 지우고 비게 된 그룹 id 를 낸다. */
export async function removeResultInBatch(
  db: D1Database,
  resultId: string,
): Promise<{ groupIds: string[]; deletedGroupIds: string[] }> {
  const rows = await db
    .prepare(`select group_id from work_group_members where result_id = ? order by group_id`)
    .bind(resultId)
    .run<{ group_id: string }>();
  const groupIds = rows.results.map((row) => row.group_id);

  const fixed = [
    db
      .prepare(
        `delete from group_deep_kept_peers
         where purchase_id in (select purchase_id from group_deep_kept_panels where viewer_result_id = ?)`,
      )
      .bind(resultId),
    db.prepare(`delete from group_deep_kept_panels where viewer_result_id = ?`).bind(resultId),
    db.prepare(`delete from group_deep_kept_peers where peer_result_id = ?`).bind(resultId),
    db.prepare(`delete from work_group_members where result_id = ?`).bind(resultId),
    ...groupIds.map((groupId) => dropViewsIfEmpty(db, groupId)),
  ];
  const results = await db.batch([...fixed, ...groupIds.map((groupId) => dropGroupIfEmpty(db, groupId))]);
  const dropped = results.slice(fixed.length);
  return { groupIds, deletedGroupIds: groupIds.filter((_, index) => (dropped[index]?.meta.changes ?? 0) > 0) };
}

/**
 * 기한이 지나 지울 결과들의 그룹 흔적을 지우는 문장이다. `removeResultInBatch` 를 결과 하나가 아니라
 * 결과 묶음에 대해 치는 꼴이라 남는 행이 같다. 결과 행을 지우기 전에 같은 batch 안에서 쳐야 한다.
 *
 * `expiredSql` 은 지울 결과 id 를 고르는 select 이고 `bind` 는 그 문장 하나에 묶을 값이다.
 * 결과 하나씩 지울 때는 멤버 행을 지운 뒤 빈 그룹을 지우지만 여기서는 어느 그룹이 비는지 알 수 없어서
 * 멤버 행을 지우기 전에 "남는 멤버가 없는 그룹"을 먼저 지운다.
 */
export function purgeExpiredGroupStatements(db: D1Database, expiredSql: string, bind: readonly unknown[]): Statement[] {
  const emptied = `select work_groups.id from work_groups
         where id in (select group_id from work_group_members where result_id in (${expiredSql}))
           and not exists (
             select 1 from work_group_members kept
             where kept.group_id = work_groups.id and kept.result_id not in (${expiredSql})
           )`;
  return [
    db
      .prepare(
        `delete from group_deep_kept_peers
         where purchase_id in (select purchase_id from group_deep_kept_panels where viewer_result_id in (${expiredSql}))`,
      )
      .bind(...bind),
    db.prepare(`delete from group_deep_kept_panels where viewer_result_id in (${expiredSql})`).bind(...bind),
    db.prepare(`delete from group_deep_kept_peers where peer_result_id in (${expiredSql})`).bind(...bind),
    deleteWeeklyViewsStatement(db, "group", emptied, [...bind, ...bind]),
    db.prepare(`delete from work_groups where id in (${emptied})`).bind(...bind, ...bind),
    db.prepare(`delete from work_group_members where result_id in (${expiredSql})`).bind(...bind),
  ];
}
