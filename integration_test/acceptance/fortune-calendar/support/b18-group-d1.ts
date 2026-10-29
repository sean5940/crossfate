/**
 * 그룹 저장소를 `sqliteD1()` 위 D1 구현으로 세우는 도우미다 (TC-fortune-calendar-035).
 *
 * - `d1GroupWorld(seed)`: 0006 까지 적용된 시험 DB 에 `work_groups`·`work_group_members` 행을 직접 넣고 `createD1GroupStore` 로 감싼다.
 *   `raw` 는 감싸지 않은 시험 DB 라서 시험이 행을 직접 센다.
 * - `rowCount(raw, table, groupColumn, groupId)`: 그룹 한 곳의 행 수다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다. 런타임 import 는 시험 DB 와 D1 그룹 저장소 생성자뿐이다.
 */

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { createD1GroupStore } from "@/server/groups/d1-group-store";
import type { GroupStore } from "@/server/groups/group-store";

import type { GroupSeed } from "./b17-group-env";

export interface D1GroupWorld {
  store: GroupStore;
  raw: D1Database;
}

export async function d1GroupWorld(seed: GroupSeed): Promise<D1GroupWorld> {
  const raw = sqliteD1();
  for (const group of seed.groups) {
    await raw
      .prepare("insert into work_groups (id, creator_result_id, created_at, next_member_no) values (?, ?, ?, ?)")
      .bind(group.id, group.creatorResultId, group.createdAt.toISOString(), group.nextMemberNo)
      .run();
  }
  for (const member of seed.members) {
    await raw
      .prepare("insert into work_group_members (group_id, result_id, member_no, joined_at) values (?, ?, ?, ?)")
      .bind(member.groupId, member.resultId, member.memberNo, member.joinedAt.toISOString())
      .run();
  }
  return { store: createD1GroupStore(raw), raw };
}

export async function rowCount(raw: D1Database, table: "work_groups" | "work_group_members", groupColumn: "id" | "group_id", groupId: string): Promise<number> {
  const row = await raw.prepare(`select count(*) as n from ${table} where ${groupColumn} = ?`).bind(groupId).first<{ n: number }>();
  return Number(row?.n ?? -1);
}
