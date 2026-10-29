// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import type { FortunePerson, PersonSource, SubAxisValues } from "@/server/fortune-calendar/person-source";
import { workYearLine } from "@/server/fortune-calendar/year-content";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { getGroupView } from "../group-view";
import { createMemoryGroupStore } from "../memory-group-store";

const CREATED = new Date("2026-03-01T01:00:00.000Z");
const NOW = new Date("2026-06-01T03:00:00.000Z");

const WORK_SUB_AXES = ["A1", "A2", "A3", "A4", "B3", "C2", "D2", "D4"];

function axesOf(raw: number): SubAxisValues {
  return Object.fromEntries(WORK_SUB_AXES.map((id) => [id, raw]));
}

function personOf(day: number): FortunePerson {
  return { birth: { year: 1990, month: 5, day }, dayMaster: 0 };
}

/** 결과 id 마다 소축 원값 하나로 사람을 만든다. 표에 없는 결과는 지워진 것이다. */
function personsOf(table: Record<string, number>): PersonSource {
  return {
    person: async (id) => (id in table ? personOf(10 + Number(id.slice(1))) : null),
    pair: async () => null,
    subAxes: async (id) => (id in table ? axesOf(table[id] ?? 0) : null),
  };
}

function owning(...ids: string[]): OwnershipReader {
  return { ownedResultIds: async () => ids };
}

/** r1 이 만든 그룹 g1 에 r2, r3 이 들어와 있다. */
async function groupOfThree() {
  const groups = createMemoryGroupStore();
  await groups.createGroup({ id: "g1", creatorResultId: "r1", requestId: "c1", now: CREATED });
  await groups.addMember({ groupId: "g1", resultId: "r2", requestId: "j2", now: CREATED });
  await groups.addMember({ groupId: "g1", resultId: "r3", requestId: "j3", now: CREATED });
  return groups;
}

function purchaseOf(id: string, viewerResultId: string, refundedAt: Date | null): PurchaseRecord {
  return {
    id,
    product: "group-deep",
    subjectId: "g1",
    periodKey: "2026",
    viewerResultId,
    amount: 1900,
    paymentKey: `pk-${id}`,
    paymentConfirmedAt: CREATED,
    openedAt: null,
    refundedAt,
    refundClaimedAt: null,
    refundInquiryAt: null,
  };
}

const ALL_ALIVE = { r1: 0, r2: 1, r3: -1 };

async function view(options: {
  owned: string[] | null;
  alive?: Record<string, number>;
  purchases?: PurchaseRecord[];
  groups?: ReturnType<typeof createMemoryGroupStore>;
  now?: Date;
  locale?: string;
}) {
  return getGroupView(
    { groupId: "g1", locale: options.locale ?? "ko", now: options.now ?? NOW },
    options.owned === null ? null : "cookie",
    {
      groups: options.groups ?? (await groupOfThree()),
      purchases: createMemoryPurchaseStore(options.purchases ?? []),
      owners: owning(...(options.owned ?? [])),
      persons: personsOf(options.alive ?? ALL_ALIVE),
    },
  );
}

describe("getGroupView 갈래 판정", () => {
  it("그룹 행이 없으면 no_group 이다", async () => {
    const result = await getGroupView({ groupId: "없는그룹", locale: "ko", now: NOW }, "cookie", {
      groups: createMemoryGroupStore(),
      purchases: createMemoryPurchaseStore([]),
      owners: owning("r1"),
      persons: personsOf(ALL_ALIVE),
    });

    expect(result).toEqual({ kind: "no_group" });
  });

  it("멤버 결과가 모두 지워졌으면 그룹 행이 남아 있어도 no_group 이다", async () => {
    const result = await view({ owned: ["r1"], alive: {} });

    expect(result).toEqual({ kind: "no_group" });
  });

  it("쿠키가 없으면 groupId 와 kind 두 칸뿐인 join 이다", async () => {
    const result = await view({ owned: null });

    expect(result).toEqual({ kind: "join", groupId: "g1" });
    expect(Object.keys(result).sort()).toEqual(["groupId", "kind"]);
  });

  it("쿠키의 결과 값만 못 읽는 멤버는 동료 카드 없이 멤버 화면을 본다", async () => {
    const result = await view({ owned: ["r2"], alive: { r1: 0, r3: -1 } });

    expect(result).toMatchObject({ kind: "member", selfResultId: "r2", selfMemberNo: 2, peers: [] });
  });

  it("만든 사람의 결과 값을 못 읽고 다른 멤버가 살아 있으면 동료 카드 없는 멤버 화면이고 그룹 지우기는 보이지 않는다", async () => {
    const result = await view({ owned: ["r1"], alive: { r2: 1, r3: -1 } });

    expect(result).toMatchObject({ kind: "member", selfResultId: "r1", peers: [], isCreatorMember: false });
  });

  it("쿠키의 결과가 이미 나간 멤버이면 join 이다", async () => {
    const groups = await groupOfThree();
    await groups.leaveGroup("g1", "r2", []);

    const result = await view({ owned: ["r2"], groups });

    expect(result).toEqual({ kind: "join", groupId: "g1" });
  });
});

describe("getGroupView 멤버 화면", () => {
  it("멤버이면 자기를 뺀 동료를 member_no 오름차순 카드로 낸다", async () => {
    const result = await view({ owned: ["r2"] });

    expect(result).toMatchObject({ kind: "member", groupId: "g1", selfResultId: "r2", selfMemberNo: 2, invitePath: "/ko/group/g1/join" });
    expect(result.kind === "member" && result.peers.map((peer) => peer.memberNo)).toEqual([1, 3]);
  });

  it("결과가 지워진 동료는 카드에서 빠진다", async () => {
    const result = await view({ owned: ["r2"], alive: { r1: 0, r2: 1 } });

    expect(result.kind === "member" && result.peers.map((peer) => peer.memberNo)).toEqual([1]);
  });

  it("보는 사람과 소축 값이 같은 동료는 종합 100점이고 두 값이 가장 먼 동료는 50점이다", async () => {
    const same = await view({ owned: ["r1"], alive: { r1: 0, r2: 0, r3: 2 } });

    expect(same.kind === "member" && same.peers.map((peer) => peer.overallScore)).toEqual([100, 50]);
  });

  it("소유 쿠키의 결과가 둘 이상 멤버이면 member_no 가 가장 작은 쪽 기준이다", async () => {
    const result = await view({ owned: ["r3", "r2"] });

    expect(result).toMatchObject({ kind: "member", selfMemberNo: 2 });
  });

  it("동료가 없으면 isLastMember 이고 카드가 없다", async () => {
    const result = await view({ owned: ["r1"], alive: { r1: 0 } });

    expect(result).toMatchObject({ kind: "member", isLastMember: true, peers: [] });
  });

  it("동료가 있으면 isLastMember 가 거짓이다", async () => {
    const result = await view({ owned: ["r1"] });

    expect(result).toMatchObject({ kind: "member", isLastMember: false });
  });

  it("만든 사람이면 isCreatorMember 가 참이고 다른 멤버이면 거짓이다", async () => {
    const creator = await view({ owned: ["r1"] });
    const other = await view({ owned: ["r2"] });

    expect(creator).toMatchObject({ isCreatorMember: true });
    expect(other).toMatchObject({ isCreatorMember: false });
  });

  it("만든 사람이 나간 그룹은 남은 누구에게도 isCreatorMember 가 참이 아니다", async () => {
    const groups = await groupOfThree();
    await groups.leaveGroup("g1", "r1", []);

    const second = await view({ owned: ["r2"], groups });
    const third = await view({ owned: ["r3"], groups });

    expect(second).toMatchObject({ kind: "member", isCreatorMember: false });
    expect(third).toMatchObject({ kind: "member", isCreatorMember: false });
  });
});

describe("getGroupView 남길 구매 여부", () => {
  it("보는 사람의 환불 안 된 그룹 상세 구매가 있으면 참이다", async () => {
    const result = await view({ owned: ["r2"], purchases: [purchaseOf("p1", "r2", null)] });

    expect(result).toMatchObject({ viewerHasKeepablePurchase: true });
  });

  it("보는 사람의 구매가 환불됐으면 거짓이다", async () => {
    const result = await view({ owned: ["r2"], purchases: [purchaseOf("p1", "r2", CREATED)] });

    expect(result).toMatchObject({ viewerHasKeepablePurchase: false });
  });

  it("다른 멤버의 구매만 있으면 거짓이다", async () => {
    const result = await view({ owned: ["r2"], purchases: [purchaseOf("p1", "r3", null)] });

    expect(result).toMatchObject({ viewerHasKeepablePurchase: false });
  });
});

describe("getGroupView 해 경계", () => {
  const LAST_SECOND = new Date("2026-12-31T23:59:59+09:00");
  const FIRST_SECOND = new Date("2027-01-01T00:00:00+09:00");

  it("12월 31일 23시 59분 59초와 1월 1일 0시 정각은 해만 바뀌고 종합 점수는 같다", async () => {
    const before = await view({ owned: ["r1"], now: LAST_SECOND });
    const after = await view({ owned: ["r1"], now: FIRST_SECOND });

    if (before.kind !== "member" || after.kind !== "member") throw new Error("멤버 화면이 아니다");
    expect(before.peers.map((peer) => peer.year)).toEqual([2026, 2026]);
    expect(after.peers.map((peer) => peer.year)).toEqual([2027, 2027]);
    expect(after.peers.map((peer) => peer.overallScore)).toEqual(before.peers.map((peer) => peer.overallScore));
  });

  it("그해 한 줄은 보는 사람과 동료 사람 정보로 그 해의 workYearLine 을 고른다", async () => {
    const result = await view({ owned: ["r1"], now: FIRST_SECOND });

    if (result.kind !== "member") throw new Error("멤버 화면이 아니다");
    expect(result.peers[0]?.yearLine).toBe(workYearLine(personOf(11), personOf(12), 2027));
  });
});
