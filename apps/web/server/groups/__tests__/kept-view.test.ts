// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const loadGroupDeepBody = vi.hoisted(() => vi.fn());
vi.mock("@/server/fortune-calendar/deep-content", () => ({ loadGroupDeepBody }));

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { WORK_TIP_LINES } from "@/server/fortune-calendar/year-dictionary";

import { GROUP_AXIS_READINGS, GROUP_AXIS_TIPS, GROUP_DEEP_SECTION_TITLES, localizeStoredGroupDeep } from "../group-deep-content";
import type { GroupDeepMemberContent } from "../group-deep-content";
import type { GroupStore, KeptPanelInput } from "../group-store";
import { getKeptDeepPanels } from "../kept-view";
import { createMemoryGroupStore } from "../memory-group-store";

const CONFIRMED = new Date("2026-03-01T01:00:00.000Z");
const OPENED = new Date("2026-03-02T01:00:00.000Z");
const REFUNDED = new Date("2026-03-03T01:00:00.000Z");

function contentOf(memberNo: number): GroupDeepMemberContent {
  return { memberNo, axes: [], workTip: `동료 ${memberNo} 요령` };
}

function panelOf(purchaseId: string, year: number, groupCreatedAt: string, peerNos: number[]): KeptPanelInput {
  return {
    panel: {
      purchaseId,
      groupId: `g-${purchaseId}`,
      groupCreatedAt: new Date(groupCreatedAt),
      viewerResultId: "r1",
      viewerMemberNo: 1,
      year,
      reason: "deleted",
      keptAt: CONFIRMED,
    },
    peers: peerNos.map((no) => ({
      purchaseId,
      peerResultId: `p${no}`,
      peerMemberNo: no,
      content: contentOf(no),
    })),
  };
}

function purchaseOf(
  id: string,
  overrides: Partial<Pick<PurchaseRecord, "paymentConfirmedAt" | "openedAt" | "refundedAt">> = {},
): PurchaseRecord {
  return {
    id,
    product: "group-deep",
    subjectId: `g-${id}`,
    periodKey: "2026",
    viewerResultId: "r1",
    amount: 1900,
    paymentKey: `pk-${id}`,
    paymentConfirmedAt: CONFIRMED,
    openedAt: null,
    refundedAt: null,
    refundClaimedAt: null,
    refundInquiryAt: null,
    currency: "KRW",
    payChannel: "domestic",
    settleFailure: null,
    settleCheckedAt: null,
    ...overrides,
  };
}

/** 표에 있는 결과 id 만 살아 있는 사람이다. 나머지는 지워진 결과다. */
function personsAlive(...aliveIds: string[]): PersonSource {
  return {
    person: async (id) => (aliveIds.includes(id) ? { birth: { year: 1990, month: 5, day: 10 }, dayMaster: 0 } : null),
    pair: async () => null,
    subAxes: async () => null,
  };
}

function owning(...ids: string[]): OwnershipReader {
  return { ownedResultIds: async () => ids };
}

/** 저장소 읽기 횟수를 센다. */
function counting(groups: GroupStore) {
  const calls = { listKeptPanels: 0 };
  const wrapped: GroupStore = {
    ...groups,
    listKeptPanels: async (id) => {
      calls.listKeptPanels += 1;
      return groups.listKeptPanels(id);
    },
  };
  return { wrapped, calls };
}

async function panels(options: {
  kept: KeptPanelInput[];
  purchases: PurchaseRecord[];
  alive: string[];
  owned?: string[];
  groups?: GroupStore;
  locale?: string;
}) {
  const deps = {
    groups: options.groups ?? createMemoryGroupStore({ kept: options.kept }),
    purchases: createMemoryPurchaseStore(options.purchases),
    owners: owning(...(options.owned ?? ["r1"])),
    persons: personsAlive(...options.alive),
  };
  return getKeptDeepPanels("r1", "cookie", deps, options.locale);
}

describe("getKeptDeepPanels 남은 판 판정", () => {
  it("소유 쿠키에 그 결과가 없으면 저장소를 읽지 않고 빈 목록이다", async () => {
    const { wrapped, calls } = counting(createMemoryGroupStore({ kept: [panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2])] }));

    const result = await panels({
      kept: [],
      purchases: [purchaseOf("u1", { openedAt: OPENED })],
      alive: ["p2"],
      owned: ["r9"],
      groups: wrapped,
    });

    expect(result).toEqual([]);
    expect(calls.listKeptPanels).toBe(0);
  });

  it("결제 확인 전 구매의 판은 빠지고 확인된 구매의 판은 나온다", async () => {
    const result = await panels({
      kept: [panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2]), panelOf("u2", 2026, "2026-01-02T00:00:00Z", [2])],
      purchases: [purchaseOf("u1", { paymentConfirmedAt: null }), purchaseOf("u2")],
      alive: ["p2"],
    });

    expect(result.map((view) => view.purchaseId)).toEqual(["u2"]);
  });

  it("환불된 구매의 판은 열어본 적이 있어도 빠진다", async () => {
    const result = await panels({
      kept: [panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2]), panelOf("u2", 2026, "2026-01-02T00:00:00Z", [2])],
      purchases: [purchaseOf("u1", { openedAt: OPENED, refundedAt: REFUNDED }), purchaseOf("u2", { openedAt: OPENED })],
      alive: ["p2"],
    });

    expect(result.map((view) => view.purchaseId)).toEqual(["u2"]);
  });

  it("구매 행이 없는 판은 빠진다", async () => {
    const result = await panels({
      kept: [panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2])],
      purchases: [],
      alive: ["p2"],
    });

    expect(result).toEqual([]);
  });

  it("결과를 지운 동료는 열어본 판의 동료 목록에서 빠진다", async () => {
    const result = await panels({
      kept: [panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2, 3])],
      purchases: [purchaseOf("u1", { openedAt: OPENED })],
      alive: ["p2"],
    });

    expect(result[0]?.state).toEqual({ kind: "opened", members: [contentOf(2)] });
  });

  it("남은 동료가 모두 결과를 지웠으면 열기 전 구매여도 all_left 다", async () => {
    const result = await panels({
      kept: [panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2, 3])],
      purchases: [purchaseOf("u1")],
      alive: [],
    });

    expect(result[0]?.state).toEqual({ kind: "all_left" });
  });

  it("열지 않은 판은 목차 세 항목만 가진 pre_open 이다", async () => {
    const result = await panels({
      kept: [panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2])],
      purchases: [purchaseOf("u1")],
      alive: ["p2"],
    });

    expect(result[0]?.state).toEqual({ kind: "pre_open", toc: GROUP_DEEP_SECTION_TITLES });
    expect(loadGroupDeepBody).not.toHaveBeenCalled();
  });

  it("연 판은 굳혀 둔 동료 내용을 그대로 담은 opened 다", async () => {
    const result = await panels({
      kept: [panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2, 3])],
      purchases: [purchaseOf("u1", { openedAt: OPENED })],
      alive: ["p2", "p3"],
    });

    expect(result[0]?.state).toEqual({ kind: "opened", members: [contentOf(2), contentOf(3)] });
    expect(loadGroupDeepBody).not.toHaveBeenCalled();
  });

  it("판 둘은 해 최근 순이고 같은 해는 그룹 만든 날짜 최근 순이다", async () => {
    const result = await panels({
      kept: [
        panelOf("old", 2026, "2026-01-01T00:00:00Z", [2]),
        panelOf("new", 2026, "2026-02-01T00:00:00Z", [2]),
        panelOf("next-year", 2027, "2026-01-15T00:00:00Z", [2]),
      ],
      purchases: [purchaseOf("old"), purchaseOf("new"), purchaseOf("next-year")],
      alive: ["p2"],
    });

    expect(result.map((view) => view.purchaseId)).toEqual(["next-year", "new", "old"]);
  });

  it("한국어 밖에서는 연 판의 저장된 글을 그 언어로 바꾸고 열기 전 판은 뺀다", async () => {
    const opened = panelOf("u1", 2026, "2026-01-01T00:00:00Z", [2]);
    const stored: GroupDeepMemberContent = {
      memberNo: 2,
      axes: [{ id: "pace", label: "일하는 속도", score: 70, reading: GROUP_AXIS_READINGS.pace[4] ?? "" }],
      workTip: `${GROUP_AXIS_TIPS.pace} ${WORK_TIP_LINES[7]}`,
    };
    const options = {
      kept: [{ ...opened, peers: opened.peers.map((peer) => ({ ...peer, content: stored })) }, panelOf("u2", 2026, "2026-01-02T00:00:00Z", [2])],
      purchases: [purchaseOf("u1", { openedAt: OPENED }), purchaseOf("u2")],
      alive: ["p2"],
    };

    const korean = await panels(options);
    const japanese = await panels({ ...options, locale: "ja" });

    expect(korean.map((view) => view.purchaseId)).toEqual(["u2", "u1"]);
    expect(korean[1]?.state).toEqual({ kind: "opened", members: [stored] });
    expect(japanese.map((view) => view.purchaseId)).toEqual(["u1"]);
    expect(japanese[0]?.state).toEqual({ kind: "opened", members: [localizeStoredGroupDeep(stored, "ja")] });
    expect(JSON.stringify(japanese)).not.toMatch(/[가-힣]/);
  });
});
