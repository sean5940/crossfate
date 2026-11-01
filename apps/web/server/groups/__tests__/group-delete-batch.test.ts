// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const loadGroupDeepBody = vi.hoisted(() => vi.fn());
vi.mock("@/server/fortune-calendar/deep-content", () => ({ loadGroupDeepBody }));

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { deleteGroup, type GroupActionDeps } from "../group-actions";
import { createD1GroupStore } from "../d1-group-store";

// 이 측정은 sqliteD1 이 문장을 차례로 돌린 결과다. 실제 D1 의 batch 원자성과 요청당 문장 수 한도는 흉내 내지 못하므로,
// 여기서 성공해도 운영 한도 안이라는 뜻은 아니다. 현재 규모의 문장 수를 PR 본문에 옮기려고 재는 것이다.
const MEMBER_COUNT = 10;
const CREATED = new Date("2027-03-01T01:00:00.000Z");
const NOW = new Date("2027-04-01T01:00:00.000Z");

function purchase(id: string, viewerResultId: string): PurchaseRecord {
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
  };
}

/** 호출마다 문장 수를 기록하도록 batch 만 감싼 D1 이다. */
function countingD1(inner: D1Database): { db: D1Database; batches: number[] } {
  const batches: number[] = [];
  const db: D1Database = {
    ...inner,
    prepare: inner.prepare.bind(inner),
    batch: ((statements: Parameters<D1Database["batch"]>[0]) => {
      batches.push(statements.length);
      return inner.batch(statements);
    }) as D1Database["batch"],
  };
  return { db, batches };
}

describe("멤버 열 명에 그룹 상세 구매가 있는 그룹 지우기", () => {
  it("한 batch 로 성공하고 판 열 개와 동료 행 아흔 개를 남기며 문장은 112개다", async () => {
    const { db, batches } = countingD1(sqliteD1());
    const groups = createD1GroupStore(db);
    await groups.createGroup({ id: "g1", creatorResultId: "r1", requestId: "c1", now: CREATED });
    for (let n = 2; n <= MEMBER_COUNT; n += 1) {
      await groups.addMember({ groupId: "g1", resultId: `r${n}`, requestId: `j${n}`, now: CREATED });
    }
    const purchases = createMemoryPurchaseStore(
      Array.from({ length: MEMBER_COUNT }, (_, i) => purchase(`p${i + 1}`, `r${i + 1}`)),
    );
    loadGroupDeepBody.mockImplementation(async (input: { year: number; viewerResultId: string }) => ({
      year: input.year,
      members: Array.from({ length: MEMBER_COUNT }, (_, i) => i + 1)
        .filter((memberNo) => `r${memberNo}` !== input.viewerResultId)
        .map((memberNo) => ({ memberNo, axes: [], workTip: "팁" })),
    }));
    const deps: GroupActionDeps = {
      groups,
      purchases,
      owners: { ownedResultIds: async () => ["r1"] },
      results: { create: vi.fn(), remove: vi.fn() },
      persons: {} as GroupActionDeps["persons"],
      clock: { now: () => NOW },
      newGroupId: () => "unused",
    };
    const batchesBefore = batches.length;

    const startedAt = performance.now();
    const result = await deleteGroup({ groupId: "g1" }, "cookie", deps);
    const elapsedMs = Math.round(performance.now() - startedAt);

    const statements = batches.slice(batchesBefore);
    console.info("[V4] group delete batch statements=", statements.reduce((a, b) => a + b, 0), "elapsedMs=", elapsedMs);
    expect(result).toEqual({ status: "deleted" });
    expect(statements).toEqual([112]);
    expect(await groups.findGroup("g1")).toBeNull();
    expect(await groups.listMembers("g1")).toEqual([]);
    let panelCount = 0;
    let peerCount = 0;
    for (let n = 1; n <= MEMBER_COUNT; n += 1) {
      const panel = await groups.findKeptPanel(`p${n}`);
      if (panel !== null) panelCount += 1;
      peerCount += (await groups.listKeptPeers(`p${n}`)).length;
    }
    expect(panelCount).toBe(MEMBER_COUNT);
    expect(peerCount).toBe(MEMBER_COUNT * (MEMBER_COUNT - 1));
  });
});
