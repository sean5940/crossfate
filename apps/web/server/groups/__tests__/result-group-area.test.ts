// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";

import type { GroupMember, GroupStore, WorkGroup } from "../group-store";
import { createMemoryGroupStore } from "../memory-group-store";
import { getResultGroupArea } from "../result-group-area";

function groupOf(id: string, creatorResultId: string, createdAt: string): WorkGroup & { nextMemberNo: number } {
  return { id, creatorResultId, createdAt: new Date(createdAt), nextMemberNo: 3 };
}

function memberOf(groupId: string, resultId: string, memberNo: number): GroupMember {
  return { groupId, resultId, memberNo, joinedAt: new Date("2026-01-01T00:00:00Z") };
}

function owning(...ids: string[]): OwnershipReader {
  return { ownedResultIds: async () => ids };
}

/** 그룹 목록 읽기 횟수를 센다. */
function counting(groups: GroupStore) {
  const calls = { listGroupsOfResult: 0 };
  const wrapped: GroupStore = {
    ...groups,
    listGroupsOfResult: async (id) => {
      calls.listGroupsOfResult += 1;
      return groups.listGroupsOfResult(id);
    },
  };
  return { wrapped, calls };
}

describe("getResultGroupArea 그룹 링크 판정", () => {
  it("소유 쿠키에 그 결과가 없으면 저장소를 읽지 않고 null 이다", async () => {
    const { wrapped, calls } = counting(
      createMemoryGroupStore({ groups: [groupOf("g1", "r1", "2026-02-01T00:00:00Z")], members: [memberOf("g1", "r1", 1)] }),
    );

    const result = await getResultGroupArea("r1", "ko", "cookie", { groups: wrapped, owners: owning("r9") });

    expect(result).toBeNull();
    expect(calls.listGroupsOfResult).toBe(0);
  });

  it("쿠키에 결과가 있고 든 그룹이 없으면 빈 링크 목록이다", async () => {
    const result = await getResultGroupArea("r1", "ko", "cookie", {
      groups: createMemoryGroupStore(),
      owners: owning("r1"),
    });

    expect(result).toEqual({ links: [] });
  });

  it("그룹을 만든 결과는 creator 이고 초대받아 든 결과는 invited 다", async () => {
    const groups = createMemoryGroupStore({
      groups: [groupOf("g1", "r1", "2026-02-01T00:00:00Z")],
      members: [memberOf("g1", "r1", 1), memberOf("g1", "r2", 2)],
    });

    const creator = await getResultGroupArea("r1", "ko", "cookie", { groups, owners: owning("r1") });
    const invited = await getResultGroupArea("r2", "ko", "cookie", { groups, owners: owning("r2") });

    expect(creator?.links.map((link) => link.role)).toEqual(["creator"]);
    expect(invited?.links.map((link) => link.role)).toEqual(["invited"]);
  });

  it("만든 사람이 나간 그룹에 남은 멤버는 invited 다", async () => {
    const groups = createMemoryGroupStore({
      groups: [groupOf("g1", "r1", "2026-02-01T00:00:00Z")],
      members: [memberOf("g1", "r2", 2)],
    });

    const result = await getResultGroupArea("r2", "ko", "cookie", { groups, owners: owning("r2") });

    expect(result?.links.map((link) => link.role)).toEqual(["invited"]);
  });

  it("링크는 그룹 만든 날짜 최근 순이고 주소는 로캘이 붙은 그룹 주소다", async () => {
    const groups = createMemoryGroupStore({
      groups: [groupOf("old", "r1", "2026-01-01T00:00:00Z"), groupOf("new", "r1", "2026-03-01T00:00:00Z")],
      members: [memberOf("old", "r1", 1), memberOf("new", "r1", 1)],
    });

    const result = await getResultGroupArea("r1", "ko", "cookie", { groups, owners: owning("r1") });

    expect(result?.links.map((link) => [link.groupId, link.groupPath])).toEqual([
      ["new", "/ko/group/new"],
      ["old", "/ko/group/old"],
    ]);
  });
});
