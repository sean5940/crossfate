import { describe, expect, it, vi } from "vitest";

import type { Stem } from "@/server/fortune-calendar/calendar-math";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { keptDeepBody, resolveGroupDeepOpen } from "../group-deep-open";
import type { GroupMember, KeptPanelInput } from "../group-store";
import { createMemoryGroupStore } from "../memory-group-store";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const T = new Date("2026-10-01T00:00:00Z");
const INPUT = { groupId: "g-1", year: 2026, viewerResultId: "r-1" };

const PURCHASE: PurchaseRecord = {
  id: "p-1",
  product: "group-deep",
  subjectId: "g-1",
  periodKey: "2026",
  viewerResultId: "r-1",
  amount: 1000,
  paymentKey: "pay",
  paymentConfirmedAt: T,
  openedAt: null,
  refundedAt: null,
  refundInquiryAt: null,
  refundClaimedAt: null,
  currency: "KRW",
  payChannel: "domestic",
  settleFailure: null,
  settleCheckedAt: null,
};

const PANEL_OF_R1: KeptPanelInput = {
  panel: {
    purchaseId: "p-1",
    groupId: "g-1",
    groupCreatedAt: T,
    viewerResultId: "r-1",
    viewerMemberNo: 1,
    year: 2026,
    reason: "left",
    keptAt: T,
  },
  peers: [
    { purchaseId: "p-1", peerResultId: "r-2", peerMemberNo: 2, content: { memberNo: 2, axes: [], workTip: "굳힌-요령-2" } },
    { purchaseId: "p-1", peerResultId: "r-3", peerMemberNo: 3, content: { memberNo: 3, axes: [], workTip: "굳힌-요령-3" } },
  ],
};

function member(resultId: string, memberNo: number): GroupMember {
  return { groupId: "g-1", resultId, memberNo, joinedAt: T };
}

/** `withResult` 에 든 결과만 사람이 있고 `withAxes` 에 든 결과만 소축 값이 있다. */
function personsOf(withResult: readonly string[], withAxes: readonly string[] = withResult): PersonSource {
  return {
    person: async (id) => (withResult.includes(id) ? { birth: { year: 1990, month: 1, day: 1 }, dayMaster: 0 as Stem } : null),
    pair: async () => null,
    subAxes: async (id) => (withAxes.includes(id) ? { A1: 50 } : null),
  };
}

function setup(over: {
  memberIds: readonly string[];
  owned?: readonly string[];
  persons?: PersonSource;
  purchase?: PurchaseRecord | null;
  kept?: readonly KeptPanelInput[];
}) {
  const groups = createMemoryGroupStore({
    groups: [{ id: "g-1", creatorResultId: "r-1", createdAt: T, nextMemberNo: 10 }],
    members: over.memberIds.map((id) => member(id, Number(id.slice(2)))),
    kept: over.kept,
  });
  const purchase = over.purchase === undefined ? PURCHASE : over.purchase;
  const purchases = createMemoryPurchaseStore(purchase === null ? [] : [purchase]);
  const owned = over.owned ?? ["r-1"];
  const persons = over.persons ?? personsOf(["r-1", "r-2", "r-3"]);
  return { groups, purchases, owners: { ownedResultIds: async () => [...owned] }, persons };
}

describe("그룹 상세 열어보기 접근", () => {
  it("소유 쿠키에 보는 사람의 결과가 없으면 구매가 있어도 forbidden 이다", async () => {
    const deps = setup({ memberIds: ["r-1", "r-2"], owned: ["r-9"] });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({ access: "denied", code: "forbidden" });
  });

  it("그 멤버 기준의 그 해 구매가 없으면 not_found 이다", async () => {
    const deps = setup({ memberIds: ["r-1", "r-2"], purchase: { ...PURCHASE, periodKey: "2025" } });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({ access: "denied", code: "not_found" });
  });

  it("지금 멤버이고 결과와 소축 값이 있는 동료가 있으면 group 접근이다", async () => {
    const deps = setup({ memberIds: ["r-1", "r-2"] });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({ access: "group", purchase: PURCHASE });
  });

  it("지금 멤버인데 동료가 모두 나갔으면 not_openable 이다", async () => {
    const deps = setup({ memberIds: ["r-1"] });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({ access: "denied", code: "not_openable" });
  });

  it("지금 멤버인데 동료의 결과를 지웠으면 not_openable 이다", async () => {
    const deps = setup({ memberIds: ["r-1", "r-2"], persons: personsOf(["r-1"]) });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({ access: "denied", code: "not_openable" });
  });

  it("지금 멤버인데 동료의 소축 값이 없으면 not_openable 이다", async () => {
    const deps = setup({ memberIds: ["r-1", "r-2"], persons: personsOf(["r-1", "r-2"], ["r-1"]) });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({ access: "denied", code: "not_openable" });
  });

  it("나간 멤버에게 남은 판이 있고 결과가 있는 동료 행이 있으면 kept 접근이다", async () => {
    const deps = setup({ memberIds: ["r-2", "r-3"], kept: [PANEL_OF_R1] });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({
      access: "kept",
      purchase: PURCHASE,
      panel: PANEL_OF_R1.panel,
    });
  });

  it("나간 멤버에게 남은 판이 없으면 forbidden 이다", async () => {
    const deps = setup({ memberIds: ["r-2", "r-3"] });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({ access: "denied", code: "forbidden" });
  });

  it("남은 판의 동료 결과가 모두 지워졌으면 not_openable 이다", async () => {
    const deps = setup({ memberIds: ["r-2"], kept: [PANEL_OF_R1], persons: personsOf(["r-1"]) });

    expect(await resolveGroupDeepOpen(INPUT, null, deps)).toEqual({ access: "denied", code: "not_openable" });
  });
});

describe("남은 판 본문", () => {
  it("결과가 아직 있는 동료의 굳힌 내용만 모으고 연도는 판의 해다", async () => {
    const deps = setup({ memberIds: ["r-2"], kept: [PANEL_OF_R1], persons: personsOf(["r-1", "r-3"]) });

    const body = await keptDeepBody(PANEL_OF_R1.panel, deps);

    expect(body).toEqual({ year: 2026, members: [{ memberNo: 3, axes: [], workTip: "굳힌-요령-3" }] });
  });
});
