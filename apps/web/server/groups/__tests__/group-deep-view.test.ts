import { beforeEach, describe, expect, it, vi } from "vitest";

// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

import type { Stem } from "@/server/fortune-calendar/calendar-math";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { GROUP_DEEP_SECTION_TITLES, GROUP_TIPS_ONLY_TOC } from "../group-deep-content";
import { getGroupDeepView, getGroupTipsView } from "../group-deep-view";
import { createMemoryGroupStore } from "../memory-group-store";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const loadGroupDeepBody = vi.hoisted(() => vi.fn());
vi.mock("@/server/fortune-calendar/deep-content", () => ({ loadGroupDeepBody }));

const NOW = new Date("2026-10-01T00:00:00Z");
const JOINED = new Date("2026-09-01T00:00:00Z");

const BOUGHT_OPEN: PurchaseRecord = {
  id: "p-1",
  product: "group-deep",
  subjectId: "g-1",
  periodKey: "2025",
  viewerResultId: "r-1",
  amount: 1000,
  paymentKey: "pay",
  paymentConfirmedAt: JOINED,
  openedAt: JOINED,
  refundedAt: null,
  refundInquiryAt: null,
  refundClaimedAt: null,
  currency: "KRW",
  payChannel: "domestic",
  settleFailure: null,
  settleCheckedAt: null,
};
const BEFORE_OPEN_THIS_YEAR: PurchaseRecord = { ...BOUGHT_OPEN, id: "p-2", periodKey: "2026", openedAt: null };
const OPENED_THIS_YEAR: PurchaseRecord = { ...BOUGHT_OPEN, id: "p-3", periodKey: "2026" };

const ALL_AXES = { A1: 0, A2: 0, A3: 0, A4: 0, B3: 0, C2: 0, D2: 0, D4: 0 };

function setup(rows: readonly PurchaseRecord[]) {
  const groups = createMemoryGroupStore({
    groups: [{ id: "g-1", creatorResultId: "r-1", createdAt: JOINED, nextMemberNo: 10 }],
    members: ["r-1", "r-2", "r-3"].map((resultId) => ({ groupId: "g-1", resultId, memberNo: Number(resultId.slice(2)), joinedAt: JOINED })),
  });
  const persons: PersonSource = {
    person: async () => ({ birth: { year: 1990, month: 1, day: 1 }, dayMaster: 0 as Stem }),
    pair: async () => null,
    subAxes: async () => ALL_AXES,
  };
  return { purchases: createMemoryPurchaseStore([...rows]), groups, persons };
}

const DECK = { groupId: "g-1", viewerResultId: "r-1", now: NOW, peerCount: 2 };

beforeEach(() => {
  loadGroupDeepBody.mockReset();
  loadGroupDeepBody.mockResolvedValue({
    year: 2026,
    members: [
      { memberNo: 2, axes: [], workTip: "요령-2" },
      { memberNo: 3, axes: [], workTip: "요령-3" },
    ],
  });
});

describe("그룹 상세 자리 판정", () => {
  it("동료가 0명이고 열기 전 구매만 있어도 all_left 다", async () => {
    const view = await getGroupDeepView({ ...DECK, peerCount: 0 }, setup([BEFORE_OPEN_THIS_YEAR]));

    expect(view).toEqual({ kind: "all_left" });
  });

  it("동료가 0명이고 산 구매가 없으면 null 이다", async () => {
    expect(await getGroupDeepView({ ...DECK, peerCount: 0 }, setup([]))).toBeNull();
  });

  it("동료가 0명이고 환불된 구매뿐이면 null 이다", async () => {
    const refunded = { ...OPENED_THIS_YEAR, refundedAt: JOINED };

    expect(await getGroupDeepView({ ...DECK, peerCount: 0 }, setup([refunded]))).toBeNull();
  });

  it("연 구매가 없고 올해 구매가 열기 전이면 목차 세 항목의 pre_open 이다", async () => {
    const view = await getGroupDeepView(DECK, setup([BEFORE_OPEN_THIS_YEAR]));

    expect(view).toEqual({ kind: "pre_open", year: 2026, toc: GROUP_DEEP_SECTION_TITLES });
  });

  it("연 구매가 없고 올해 구매도 없으면 담긴 것 세 항목의 not_bought 다", async () => {
    const view = await getGroupDeepView(DECK, setup([]));

    expect(view).toEqual({ kind: "not_bought", year: 2026, contents: GROUP_DEEP_SECTION_TITLES });
  });

  it("지난해만 연 상태에서 올해를 사지 않았으면 축 부분과 not_bought 요령이고 요령 본문은 만들지 않는다", async () => {
    const view = await getGroupDeepView(DECK, setup([BOUGHT_OPEN]));

    expect(view).toMatchObject({ kind: "axes_open", current: { kind: "not_bought", year: 2026 } });
    expect(view?.kind === "axes_open" ? view.axes.map((axis) => axis.memberNo) : []).toEqual([2, 3]);
    expect(loadGroupDeepBody).not.toHaveBeenCalled();
  });

  it("지난해를 연 상태에서 올해 구매가 열기 전이면 요령 목차 한 항목의 pre_open 이고 요령 본문은 만들지 않는다", async () => {
    const view = await getGroupDeepView(DECK, setup([BOUGHT_OPEN, BEFORE_OPEN_THIS_YEAR]));

    expect(view).toMatchObject({ kind: "axes_open", current: { kind: "pre_open", year: 2026, toc: GROUP_TIPS_ONLY_TOC } });
    expect(loadGroupDeepBody).not.toHaveBeenCalled();
  });

  it("올해 구매를 열었으면 동료 번호와 요령 문장만 담은 opened 요령이고 본문은 올해로 한 번 만든다", async () => {
    const view = await getGroupDeepView(DECK, setup([OPENED_THIS_YEAR]));

    expect(view).toMatchObject({
      kind: "axes_open",
      current: { kind: "opened", year: 2026, tips: [{ memberNo: 2, workTip: "요령-2" }, { memberNo: 3, workTip: "요령-3" }] },
    });
    expect(loadGroupDeepBody).toHaveBeenCalledTimes(1);
    expect(loadGroupDeepBody).toHaveBeenCalledWith({ groupId: "g-1", viewerResultId: "r-1", year: 2026 });
  });

  it("환불된 구매는 연 적이 있어도 연 구매로 세지 않아 not_bought 다", async () => {
    const refunded = { ...OPENED_THIS_YEAR, refundedAt: JOINED };

    const view = await getGroupDeepView(DECK, setup([refunded]));

    expect(view).toEqual({ kind: "not_bought", year: 2026, contents: GROUP_DEEP_SECTION_TITLES });
    expect(loadGroupDeepBody).not.toHaveBeenCalled();
  });

  it("다른 멤버 기준으로 산 구매는 보는 멤버의 자리에 영향을 주지 않는다", async () => {
    const view = await getGroupDeepView(DECK, setup([{ ...OPENED_THIS_YEAR, viewerResultId: "r-2" }]));

    expect(view).toEqual({ kind: "not_bought", year: 2026, contents: GROUP_DEEP_SECTION_TITLES });
  });
});

describe("고른 해의 요령 판정", () => {
  const TIPS = { groupId: "g-1", viewerResultId: "r-1", year: 2025, peerCount: 2, axesOpen: true };

  it("그 해 산 구매가 없으면 null 이다", async () => {
    expect(await getGroupTipsView(TIPS, setup([OPENED_THIS_YEAR]))).toBeNull();
  });

  it("그 해 산 구매가 있어도 동료가 0명이면 all_left 다", async () => {
    expect(await getGroupTipsView({ ...TIPS, peerCount: 0 }, setup([BOUGHT_OPEN]))).toEqual({ kind: "all_left" });
  });

  it("열기 전 구매는 연 해가 있으면 목차 한 항목이고 없으면 세 항목이다", async () => {
    const deps = setup([{ ...BOUGHT_OPEN, openedAt: null }]);

    expect(await getGroupTipsView(TIPS, deps)).toEqual({ kind: "pre_open", year: 2025, toc: GROUP_TIPS_ONLY_TOC });
    expect(await getGroupTipsView({ ...TIPS, axesOpen: false }, deps)).toEqual({
      kind: "pre_open",
      year: 2025,
      toc: GROUP_DEEP_SECTION_TITLES,
    });
    expect(loadGroupDeepBody).not.toHaveBeenCalled();
  });

  it("연 구매는 그 해로 만든 요령을 돌려준다", async () => {
    loadGroupDeepBody.mockResolvedValue({ year: 2025, members: [{ memberNo: 2, axes: [], workTip: "작년-요령-2" }] });

    const view = await getGroupTipsView(TIPS, setup([BOUGHT_OPEN]));

    expect(view).toEqual({ kind: "opened", year: 2025, tips: [{ memberNo: 2, workTip: "작년-요령-2" }] });
    expect(loadGroupDeepBody).toHaveBeenCalledWith({ groupId: "g-1", viewerResultId: "r-1", year: 2025 });
  });

  it("환불된 구매뿐이면 null 이고 요령 본문은 만들지 않는다", async () => {
    const view = await getGroupTipsView(TIPS, setup([{ ...BOUGHT_OPEN, refundedAt: JOINED }]));

    expect(view).toBeNull();
    expect(loadGroupDeepBody).not.toHaveBeenCalled();
  });
});
