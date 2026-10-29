/**
 * 멤버가 0명이 되는 그룹 시험(TC-fortune-calendar-085)이 쓰는 세계 도우미다.
 *
 * - `openZeroWorld(watch, kind, specs)`: 그룹 저장소 한 가지(메모리·D1·파일)에 그룹 여러 개를 새로 seed 한다.
 *   기준 시각·열린 단계·세션·사람 출처·결과 생성 대역도 함께 정한다. 경우마다 새로 부른다.
 *   D1 은 `sqliteD1()` 에 행을 직접 넣고 `raw` 로 행 수를 센다.
 *   메모리·파일은 b15 `groupWorldOf` 가 공개 메서드로 seed 한다. seed 가 서지 않으면 expect 로 실패한다.
 * - `rowsOf(world, groupId)`: D1 경우의 `work_groups`·`work_group_members` 행 수다. 다른 구현이면 null 이다.
 *
 * apps/web 의 런타임 import 는 쓰지 않는다. 나머지는 `import type` 으로만 가져온다.
 */

import type { GroupStore } from "@/server/groups/group-store";

import { groupSeed, setupGroupWorld } from "./b17-group-env";
import type { GroupSeed as EnvGroupSeed, GroupWorld } from "./b17-group-env";
import { d1GroupWorld, rowCount } from "./b18-group-d1";
import type { D1GroupWorld } from "./b18-group-d1";
import { groupWorldOf } from "./b15-groups";
import type { GroupStoreKind } from "./b15-groups";
import { GROUP_RESULTS } from "./groups";
import type { GroupMemberKey } from "./groups";
import { useGroups } from "./module-mocks";
import type { DeepReadWatch } from "./read-watch";

export interface GroupSpec {
  groupId: string;
  /** 첫 사람이 만든 사람이다. */
  members: readonly GroupMemberKey[];
}

export interface ZeroWorld {
  kind: GroupStoreKind;
  store: GroupStore;
  raw: D1GroupWorld["raw"] | null;
  env: GroupWorld;
  dispose(): void;
}

const resultIdOf = (key: GroupMemberKey): string => GROUP_RESULTS[key].resultId;

export async function openZeroWorld(watch: DeepReadWatch, kind: GroupStoreKind, specs: readonly GroupSpec[]): Promise<ZeroWorld> {
  let store: GroupStore;
  let raw: ZeroWorld["raw"] = null;
  let dispose: () => void = () => undefined;
  if (kind === "d1") {
    const seeds: EnvGroupSeed[] = specs.map((spec) => groupSeed({ groupId: spec.groupId, members: spec.members, creator: spec.members[0] }));
    const merged: EnvGroupSeed = {
      groupId: seeds[0]?.groupId ?? "",
      groups: seeds.flatMap((seed) => seed.groups),
      members: seeds.flatMap((seed) => seed.members),
    };
    const d1 = await d1GroupWorld(merged);
    store = d1.store;
    raw = d1.raw;
  } else {
    const made = await groupWorldOf(
      kind,
      specs.map((spec) => ({ groupId: spec.groupId, creator: resultIdOf(spec.members[0] ?? "A"), others: spec.members.slice(1).map(resultIdOf) })),
    );
    store = made.store;
    dispose = () => made.dispose();
  }
  const env = setupGroupWorld(watch, { members: [] });
  useGroups(store);
  return { kind, store, raw, env, dispose };
}

export async function rowsOf(world: ZeroWorld, groupId: string): Promise<{ groups: number; members: number } | null> {
  if (world.raw === null) return null;
  return {
    groups: await rowCount(world.raw, "work_groups", "id", groupId),
    members: await rowCount(world.raw, "work_group_members", "group_id", groupId),
  };
}
