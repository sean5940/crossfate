// @vitest-environment node
/**
 * 이번 주 상세 결제 시작이 그 궁합의 이번 주를 대상으로 한 1,000원 단건 요청 하나인지 본다.
 * Key 나 메시지 상수를 쓰지 않고 함수 반환값과 저장소 행 칸만 본다(화면 명세는 UXDR-0006).
 * `startPeriodPurchase` 는 `deps` 를 받으므로 저장소·시계·소유 쿠키 읽기·결제 요청기·그룹 저장소를 직접 넘긴다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { periodKeyOf, PERIOD_PRODUCT_PRICE } from "@/server/fortune-calendar/products";
import { startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { kstAt } from "./support/dates";
import { settle } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { blockFetch, countingRequester } from "./support/stubs";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

afterEach(() => {
  vi.unstubAllGlobals();
});

const NOW = kstAt("2026-10-14");

describe("이번 주 상세 결제 시작", () => {
  it("TC-fortune-calendar-005 이번 주 상세 결제는 그 궁합의 이번 주를 대상으로 한 1,000원 단건 요청 하나다", async () => {
    const store = createMemoryPurchaseStore([]);
    const { requester, calls } = countingRequester();
    const external = blockFetch();

    const started = await settle(() =>
      startPeriodPurchase({ product: "week-deep", subjectId: PAIR_X.matchId, locale: "ko" }, null, {
        store,
        clock: { now: () => NOW },
        owners: { ownedResultIds: async () => [] },
        payments: requester,
        groups: createMemoryGroupStore({}),
      }),
    );
    const result = started.ok ? started.value : undefined;

    expect(result?.status).toBe("started");
    expect(result?.status === "started" ? result.periodKey : undefined).toBe("2026-10-12");
    expect(calls, "단건 결제 요청").toHaveLength(1);
    expect(calls[0]?.amount).toBe(1000);
    expect(calls[0]?.orderId).toBe(result?.status === "started" ? result.purchaseId : undefined);
    expect(Object.keys(requester), "결제 요청기의 메서드").toEqual(["requestSinglePayment"]);
    expect(external.urls, "전역 fetch 호출").toEqual([]);

    const rows = await settle(() => store.listPeriodPurchases({ product: "week-deep", subjectId: PAIR_X.matchId }));
    const saved = rows.ok ? rows.value : [];
    expect(saved, "저장된 행").toHaveLength(1);
    expect(saved[0]).toMatchObject({
      product: "week-deep",
      subjectId: PAIR_X.matchId,
      periodKey: "2026-10-12",
      viewerResultId: null,
      amount: 1000,
      paymentConfirmedAt: null,
    });
    expect(PERIOD_PRODUCT_PRICE).toBe(1000);
    expect(periodKeyOf("week-deep", NOW)).toBe("2026-10-12");
  });
});
