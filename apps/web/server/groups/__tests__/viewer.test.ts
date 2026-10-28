// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";

import { createMemoryGroupStore } from "../memory-group-store";
import { isCurrentMember, resolveViewer } from "../viewer";

const NOW = new Date("2027-03-01T01:00:00.000Z");

/** r1 이 만든 그룹 g1 에 r2, r3 이 들어와 있다. */
async function groupOfThree() {
  const groups = createMemoryGroupStore();
  await groups.createGroup({ id: "g1", creatorResultId: "r1", requestId: "c1", now: NOW });
  await groups.addMember({ groupId: "g1", resultId: "r2", requestId: "j2", now: NOW });
  await groups.addMember({ groupId: "g1", resultId: "r3", requestId: "j3", now: NOW });
  return groups;
}

function owning(...ids: string[]): OwnershipReader {
  return { ownedResultIds: async () => ids };
}

describe("resolveViewer", () => {
  it("소유 쿠키의 결과 가운데 그 그룹 멤버인 결과를 낸다", async () => {
    const groups = await groupOfThree();

    const viewer = await resolveViewer("g1", "cookie", { groups, owners: owning("r9", "r2") });

    expect(viewer).toMatchObject({ groupId: "g1", resultId: "r2", memberNo: 2 });
  });

  it("멤버인 결과를 둘 이상 가졌으면 member_no 가 가장 작은 쪽을 낸다", async () => {
    const groups = await groupOfThree();

    const viewer = await resolveViewer("g1", "cookie", { groups, owners: owning("r3", "r2") });

    expect(viewer).toMatchObject({ resultId: "r2", memberNo: 2 });
  });

  it("나간 결과의 소유 쿠키만 남았으면 null 이다", async () => {
    const groups = await groupOfThree();
    await groups.leaveGroup("g1", "r2", []);

    const viewer = await resolveViewer("g1", "cookie", { groups, owners: owning("r2") });

    expect(viewer).toBeNull();
  });

  it("소유 쿠키가 하나도 없으면 null 이다", async () => {
    const groups = await groupOfThree();

    const viewer = await resolveViewer("g1", null, { groups, owners: owning() });

    expect(viewer).toBeNull();
  });

  it("서명이 틀려 읽기 포트가 뺀 결과는 멤버여도 고르지 않는다", async () => {
    const groups = await groupOfThree();
    // 읽기 포트는 서명이 틀린 r1 쿠키를 빼고 r3 만 돌려준다.
    const viewer = await resolveViewer("g1", "own_r1=위조; own_r3=서명", { groups, owners: owning("r3") });

    expect(viewer).toMatchObject({ resultId: "r3", memberNo: 3 });
  });
});

describe("isCurrentMember", () => {
  it("지금 멤버인 결과는 참이고 나간 결과는 거짓이다", async () => {
    const groups = await groupOfThree();
    await groups.leaveGroup("g1", "r3", []);

    expect(await isCurrentMember("g1", "r2", { groups })).toBe(true);
    expect(await isCurrentMember("g1", "r3", { groups })).toBe(false);
  });
});
