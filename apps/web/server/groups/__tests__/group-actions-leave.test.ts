// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const loadGroupDeepBody = vi.hoisted(() => vi.fn());
vi.mock("@/server/fortune-calendar/deep-content", () => ({ loadGroupDeepBody }));

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import {
  deleteGroup,
  freezeGroupDeepPanels,
  groupHttpStatus,
  leaveGroup,
  type GroupActionDeps,
} from "../group-actions";
import { createMemoryGroupStore } from "../memory-group-store";

const CREATED = new Date("2027-03-01T01:00:00.000Z");
const NOW = new Date("2027-04-01T01:00:00.000Z");

function owning(...ids: string[]): OwnershipReader {
  return { ownedResultIds: async () => ids };
}

function purchase(id: string, viewerResultId: string, overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return {
    id,
    product: "group-deep",
    subjectId: "g1",
    periodKey: "2027",
    viewerResultId,
    amount: 1000,
    paymentKey: "pk",
    paymentConfirmedAt: CREATED,
    openedAt: null,
    refundedAt: null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    currency: "KRW",
    payChannel: "domestic",
    settleFailure: null,
    settleCheckedAt: null,
    ...overrides,
  };
}

/** r1 이 만든 그룹 g1 에 r2, r3 이 들어와 있다. */
async function setup(purchases: PurchaseRecord[] = []) {
  const groups = createMemoryGroupStore();
  await groups.createGroup({ id: "g1", creatorResultId: "r1", requestId: "c1", now: CREATED });
  await groups.addMember({ groupId: "g1", resultId: "r2", requestId: "j2", now: CREATED });
  await groups.addMember({ groupId: "g1", resultId: "r3", requestId: "j3", now: CREATED });
  const store = createMemoryPurchaseStore(purchases);
  const deps = (...owned: string[]): GroupActionDeps => ({
    groups,
    purchases: store,
    owners: owning(...owned),
    results: { create: vi.fn(), remove: vi.fn() },
    persons: {} as GroupActionDeps["persons"],
    clock: { now: () => NOW },
    newGroupId: () => "unused",
  });
  return { groups, deps };
}

beforeEach(() => {
  loadGroupDeepBody.mockReset();
  loadGroupDeepBody.mockImplementation(async (input: { year: number }) => ({
    year: input.year,
    members: [{ memberNo: 2, axes: [], workTip: "팁" }],
  }));
});

describe("freezeGroupDeepPanels", () => {
  it("환불된 구매는 건너뛰고 결제 확인 전 구매는 굳힌다", async () => {
    const { groups, deps } = await setup([
      purchase("p-paid", "r1"),
      purchase("p-pending", "r1", { periodKey: "2028", paymentConfirmedAt: null }),
      purchase("p-refunded", "r1", { periodKey: "2029", refundedAt: NOW }),
      purchase("p-other", "r3"),
    ]);
    const viewer = (await groups.listMembers("g1"))[0]!;

    const panels = await freezeGroupDeepPanels({ groupId: "g1", viewer, reason: "left", now: NOW }, deps());

    expect(panels.map((p) => p.panel.purchaseId).sort()).toEqual(["p-paid", "p-pending"]);
    expect(panels[0]!.panel).toMatchObject({ viewerMemberNo: 1, reason: "left", keptAt: NOW, groupCreatedAt: CREATED });
    expect(panels[0]!.peers[0]).toMatchObject({ peerResultId: "r2", peerMemberNo: 2 });
  });

  it("이미 판이 있는 구매는 다시 굳히지 않는다", async () => {
    const { groups, deps } = await setup([purchase("p1", "r1")]);
    const viewer = (await groups.listMembers("g1"))[0]!;
    const first = await freezeGroupDeepPanels({ groupId: "g1", viewer, reason: "left", now: NOW }, deps());
    await groups.leaveGroup("g1", "r2", first);

    const again = await freezeGroupDeepPanels({ groupId: "g1", viewer, reason: "left", now: NOW }, deps());

    expect(first).toHaveLength(1);
    expect(again).toEqual([]);
  });

  it("같은 구매 id 가 두 번 나와도 한 번만 굳힌다", async () => {
    const { groups, deps } = await setup();
    const viewer = (await groups.listMembers("g1"))[0]!;
    const withDuplicates = deps();
    // 저장소 시드는 같은 행을 두 번 못 받으므로 목록 읽기만 같은 구매를 두 번 낸다.
    withDuplicates.purchases = {
      ...withDuplicates.purchases,
      listGroupDeepPurchases: async () => [purchase("p1", "r1"), purchase("p1", "r1")],
    };

    const panels = await freezeGroupDeepPanels({ groupId: "g1", viewer, reason: "left", now: NOW }, withDuplicates);

    expect(panels).toHaveLength(1);
  });

  it("기간 키가 해 꼴이 아닌 구매는 굳히지 않는다", async () => {
    const { groups, deps } = await setup([purchase("p1", "r1", { periodKey: "2027-W01" })]);
    const viewer = (await groups.listMembers("g1"))[0]!;
    vi.spyOn(console, "error").mockImplementation(() => {});

    const panels = await freezeGroupDeepPanels({ groupId: "g1", viewer, reason: "left", now: NOW }, deps());

    expect(panels).toEqual([]);
  });

  it("그룹이 없으면 빈 배열이다", async () => {
    const { deps } = await setup();
    const viewer = { groupId: "nope", resultId: "r1", memberNo: 1, joinedAt: CREATED };

    expect(await freezeGroupDeepPanels({ groupId: "nope", viewer, reason: "left", now: NOW }, deps())).toEqual([]);
  });
});

describe("leaveGroup", () => {
  it("멤버가 나가면 left 이고 그룹은 남는다", async () => {
    const { groups, deps } = await setup();

    const result = await leaveGroup({ groupId: "g1" }, "cookie", deps("r2"));

    expect(result).toEqual({ status: "left", groupDeleted: false });
    expect((await groups.listMembers("g1")).map((m) => m.resultId)).toEqual(["r1", "r3"]);
  });

  it("마지막 멤버가 나가면 groupDeleted 가 참이다", async () => {
    const { groups, deps } = await setup();
    await groups.leaveGroup("g1", "r2", []);
    await groups.leaveGroup("g1", "r3", []);

    const result = await leaveGroup({ groupId: "g1" }, "cookie", deps("r1"));

    expect(result).toEqual({ status: "left", groupDeleted: true });
    expect(await groups.findGroup("g1")).toBeNull();
  });

  it("없는 그룹은 no_group 이고 멤버 아닌 쿠키는 forbidden 이다", async () => {
    const { deps } = await setup();

    expect(await leaveGroup({ groupId: "nope" }, "cookie", deps("r2"))).toEqual({ status: "no_group" });
    expect(await leaveGroup({ groupId: "g1" }, "cookie", deps("r9"))).toEqual({ status: "error", code: "forbidden" });
  });

  it("나가는 멤버의 구매를 판으로 남긴다", async () => {
    const { groups, deps } = await setup([purchase("p1", "r2")]);

    await leaveGroup({ groupId: "g1" }, "cookie", deps("r2"));

    expect(await groups.findKeptPanel("p1")).toMatchObject({ viewerResultId: "r2", reason: "left" });
  });

  it("저장소가 던지면 store_failed 로 바꾼다", async () => {
    const { groups, deps } = await setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(groups, "leaveGroup").mockRejectedValueOnce(new Error("boom"));

    expect(await leaveGroup({ groupId: "g1" }, "cookie", deps("r2"))).toEqual({
      status: "error",
      code: "store_failed",
    });
  });
});

describe("deleteGroup", () => {
  it("만든 사람이 지우면 deleted 이고 멤버마다 판을 남긴다", async () => {
    const { groups, deps } = await setup([purchase("p1", "r2"), purchase("p2", "r3")]);

    const result = await deleteGroup({ groupId: "g1" }, "cookie", deps("r1"));

    expect(result).toEqual({ status: "deleted" });
    expect(await groups.findGroup("g1")).toBeNull();
    expect(await groups.findKeptPanel("p1")).toMatchObject({ reason: "deleted" });
    expect(await groups.findKeptPanel("p2")).toMatchObject({ reason: "deleted" });
  });

  it("만든 사람이 아니면 forbidden 이고 아무것도 지우지 않는다", async () => {
    const { groups, deps } = await setup();

    const result = await deleteGroup({ groupId: "g1" }, "cookie", deps("r2"));

    expect(result).toEqual({ status: "error", code: "forbidden" });
    expect(await groups.findGroup("g1")).not.toBeNull();
  });

  it("만든 사람이 이미 나갔으면 쿠키가 있어도 forbidden 이다", async () => {
    const { groups, deps } = await setup();
    await groups.leaveGroup("g1", "r1", []);

    const result = await deleteGroup({ groupId: "g1" }, "cookie", deps("r1"));

    expect(result).toEqual({ status: "error", code: "forbidden" });
  });

  it("없는 그룹은 no_group 이다", async () => {
    const { deps } = await setup();

    expect(await deleteGroup({ groupId: "nope" }, "cookie", deps("r1"))).toEqual({ status: "no_group" });
  });
});

describe("groupHttpStatus", () => {
  it("결과별 상태 코드 표를 따른다", () => {
    expect(groupHttpStatus({ status: "left", groupDeleted: false })).toBe(200);
    expect(groupHttpStatus({ status: "deleted" })).toBe(200);
    expect(groupHttpStatus({ status: "created", groupId: "g", groupPath: "", invitePath: "" })).toBe(200);
    expect(groupHttpStatus({ status: "joined", groupId: "g", resultId: "r", groupPath: "", setCookie: "" })).toBe(200);
    expect(groupHttpStatus({ status: "full" })).toBe(409);
    expect(groupHttpStatus({ status: "no_group" })).toBe(404);
    expect(groupHttpStatus({ status: "error", code: "invalid_input" })).toBe(400);
    expect(groupHttpStatus({ status: "error", code: "not_korean" })).toBe(400);
    expect(groupHttpStatus({ status: "error", code: "forbidden" })).toBe(403);
    expect(groupHttpStatus({ status: "error", code: "store_failed" })).toBe(500);
  });
});
