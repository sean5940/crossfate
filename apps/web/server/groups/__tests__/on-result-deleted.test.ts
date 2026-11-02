// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { createMemoryGroupStore } from "../memory-group-store";
import { onResultDeleted } from "../on-result-deleted";

const NOW = new Date("2027-03-01T01:00:00.000Z");

describe("onResultDeleted", () => {
  it("넘긴 저장소에서 그 결과의 멤버 행을 지우고 혼자 남은 그룹은 그룹째 지운다", async () => {
    const groups = createMemoryGroupStore();
    await groups.createGroup({ id: "g1", creatorResultId: "r1", requestId: "c1", now: NOW });

    await onResultDeleted("r1", { groups });

    expect(await groups.listGroupsOfResult("r1")).toEqual([]);
    expect(await groups.findGroup("g1")).toBeNull();
  });

  it("다른 멤버가 남은 그룹은 지운 결과의 행만 빠지고 그룹은 남는다", async () => {
    const groups = createMemoryGroupStore();
    await groups.createGroup({ id: "g1", creatorResultId: "r1", requestId: "c1", now: NOW });
    await groups.addMember({ groupId: "g1", resultId: "r2", requestId: "j2", now: NOW });

    await onResultDeleted("r2", { groups });

    expect((await groups.listMembers("g1")).map((m) => m.resultId)).toEqual(["r1"]);
  });
});
