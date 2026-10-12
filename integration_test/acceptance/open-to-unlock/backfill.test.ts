// @vitest-environment node
/**
 * 배포 때 열람 시각을 채우는 서비스를 메모리 저장소로 시험한다.
 * 구매 여섯 행(a·b·c·d·e·h)은 support/store-rows.ts 에 있다. SQL 조건 자체는 저장소 조건부 갱신 시험이 같은 행으로 본다.
 */

import { describe, expect, it } from "vitest";

import { backfillOpenedAt } from "@/server/open-step/backfill-opened-at";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { runRefund } from "@/server/refund/run-refund";

import { found, peek, settle, snap } from "./support/assert-helpers";
import { D, STORE_ROWS } from "./support/store-rows";
import { countingCanceller } from "./support/stubs";
import { plus } from "./support/times";

process.env.TZ = "UTC";

describe("배포 때 열람 시각 채우기", () => {
  it("TC-open-to-unlock-024 배포 때 기존 결제 확인 기록만 배포 시각으로 채워지고 채운 기록은 환불이 거절된다", async () => {
    const { a, b, c, d, e, h } = STORE_ROWS;
    const store = createMemoryPurchaseStore([a, b, c, d, e, h]);

    const first = await settle(() => backfillOpenedAt(D, { store }));
    const second = await settle(() => backfillOpenedAt(D, { store }));

    // 테스트 결제(a)와 실구매(b)를 구별하지 않고 둘 다 배포 시각으로 채운다.
    expect(first, "첫 호출").toEqual({ ok: true, value: { updated: 2 } });
    expect(snap(store, a.id)).toEqual({ ...a, openedAt: D });
    expect(snap(store, b.id)).toEqual({ ...b, openedAt: D });
    // 결제 확인 전(c)과 이미 연 구매(d)와 배포 뒤 결제(e)와 정확히 배포 시각에 결제한 구매(h)는 모든 칸이 그대로다.
    for (const untouched of [c, d, e, h]) expect(snap(store, untouched.id), untouched.id).toEqual(untouched);
    expect(second, "두 번째 호출").toEqual({ ok: true, value: { updated: 0 } });

    // 배포 뒤 문의이고 결제 확인 뒤 168시간 안이라 열람 시각 말고는 거절할 까닭이 없다.
    const before = found(peek(store, b.id), `환불 실행 전 ${b.id}`);
    const { canceller, calls } = countingCanceller();
    const refund = await settle(() =>
      runRefund({ purchaseId: b.id, inquiryAt: plus(D, { hours: 1 }) }, { store, canceller, clock: { now: () => plus(D, { hours: 2 }) } }),
    );

    expect(refund).toMatchObject({ ok: true, value: { outcome: "rejected", decision: { reason: "opened", openedAt: D } } });
    expect(calls).toHaveLength(0);
    expect(snap(store, b.id)).toEqual(before);
  });
});
