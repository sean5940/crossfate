import { describe, expect, it } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";
import type { PaymentCanceller } from "@/server/refund/payment-canceller";
import { exitCodeOf, formatKst, formatRefundOutcome, runRefund } from "@/server/refund/run-refund";

const CONFIRMED_AT = new Date("2026-11-02T01:00:00.000Z");
const HOUR_MS = 60 * 60 * 1000;
const INQUIRY_AT = new Date(CONFIRMED_AT.getTime() + 5 * HOUR_MS);
const NOW = new Date(CONFIRMED_AT.getTime() + 10 * HOUR_MS);

// 결제가 확인됐고 아무 표시도 없는 구매에서 시작해 필요한 칸만 바꾼다.
function purchase(overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  return {
    id: "p-1",
    product: "luck-deep",
    subjectId: "s-1",
    amount: 4900,
    paymentKey: "pay-1",
    paymentConfirmedAt: CONFIRMED_AT,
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

type CancelInput = Parameters<PaymentCanceller["cancel"]>[0];
type CancelResult = Awaited<ReturnType<PaymentCanceller["cancel"]>>;

// 메모리 저장소에 구매 하나를 넣고 취소 요청을 세는 대역을 붙인다. 시계는 늘 NOW 를 돌려준다.
// markerSeenByCancel 은 취소 요청이 나가는 순간 저장소에 서 있던 처리 중 표시다.
function setup(record: PurchaseRecord, cancel: () => Promise<CancelResult> = async () => ({ ok: true })) {
  const store = createMemoryPurchaseStore([record]);
  const cancelCalls: CancelInput[] = [];
  const markerSeenByCancel: (Date | null)[] = [];
  const canceller: PaymentCanceller = {
    cancel: async (input) => {
      cancelCalls.push(input);
      markerSeenByCancel.push(store.snapshot(record.id)?.refundClaimedAt ?? null);
      return cancel();
    },
  };
  const run = (inquiryAt: Date = INQUIRY_AT) =>
    runRefund({ purchaseId: record.id, inquiryAt }, { store, canceller, clock: { now: () => NOW } });
  return { store, cancelCalls, markerSeenByCancel, run };
}

describe("환불 실행의 저장소 실패와 처리 중 표시", () => {
  // 읽기와 선점은 취소 요청 전 단계다. 던진 오류를 오류 결과로 바꾸면 운영자가 취소가 나갔다고 오해한다.
  const failures = [
    { name: "구매를 읽다가", method: "findById" },
    { name: "처리 중 표시를 잡다가", method: "claimRefund" },
  ] as const;

  for (const { name, method } of failures) {
    it(`${name} 던지면 같은 오류로 reject 하고 취소 요청이 나가지 않으며 기록이 그대로다`, async () => {
      const { store, cancelCalls, run } = setup(purchase());
      const before = store.snapshot("p-1");
      store.failNext(method, new Error("저장소가 응답하지 않는다"));

      await expect(run()).rejects.toThrow("저장소가 응답하지 않는다");

      expect(cancelCalls).toHaveLength(0);
      expect(store.snapshot("p-1")).toEqual(before);
    });
  }

  it("처리 중 표시가 이미 있는 구매는 claim_in_progress 로 끝나고 취소 요청이 나가지 않으며 표시가 그대로다", async () => {
    const { store, cancelCalls, run } = setup(purchase({ refundClaimedAt: new Date(CONFIRMED_AT.getTime() + HOUR_MS) }));
    const before = store.snapshot("p-1");

    const result = await run();

    expect(result).toMatchObject({ outcome: "error", code: "claim_in_progress" });
    expect(cancelCalls).toHaveLength(0);
    expect(store.snapshot("p-1")).toEqual(before);
  });

  it("취소 요청이 던지면 cancel_failed 로 끝나고 처리 중 표시가 풀리며 환불 시각이 남지 않는다", async () => {
    const { store, cancelCalls, markerSeenByCancel, run } = setup(purchase(), async () => {
      throw new Error("연결이 끊겼다");
    });

    const result = await run();

    expect(result).toMatchObject({ outcome: "error", code: "cancel_failed", message: expect.stringContaining("연결이 끊겼다") });
    expect(cancelCalls).toHaveLength(1);
    // 표시를 잡은 뒤에 취소를 요청했고 그 표시가 풀렸다.
    expect(markerSeenByCancel).toEqual([NOW]);
    expect(store.snapshot("p-1")).toMatchObject({ refundClaimedAt: null, refundedAt: null, refundInquiryAt: null });
  });
});

describe("취소 요청 뒤 기록 실패와 표시 해제 실패", () => {
  // 취소가 이미 나간 뒤라 표시를 풀면 안 된다. 풀면 구매자가 환불된 결제의 리포트를 다시 열 수 있다.
  it("취소 요청이 성공한 뒤 기록을 못 쓰면 처리 중 표시가 남고 환불 시각과 문의 접수 시각은 비어 있다", async () => {
    const { store, cancelCalls, run } = setup(purchase());
    store.failNext("completeRefund", new Error("저장소 쓰기가 실패했다"));

    await run();

    expect(cancelCalls).toHaveLength(1);
    expect(store.snapshot("p-1")).toMatchObject({ refundClaimedAt: NOW, refundedAt: null, refundInquiryAt: null });
  });

  it("취소 요청이 성공한 뒤 기록을 못 쓰면 종료 코드 1 이고 출력에 구매 id 와 기록 실패 안내와 JSON 코드가 있다", async () => {
    const { store, run } = setup(purchase());
    store.failNext("completeRefund", new Error("저장소 쓰기가 실패했다\n두 번째 줄"));

    const result = await run();

    expect(exitCodeOf(result)).toBe(1);
    const lines = formatRefundOutcome(result);
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe("실행 시각: 2026-11-02T20:00:00+09:00");
    expect(lines[1]).toMatch(/^오류: 구매 p-1: 취소 요청 성공, 기록 실패 \(저장소 쓰기가 실패했다\)/);
    expect(JSON.parse(lines[lines.length - 1] ?? "")).toMatchObject({ outcome: "error", purchaseId: "p-1", code: "record_failed" });
  });

  it("취소 요청이 실패하고 처리 중 표시도 풀지 못하면 cancel_failed 메시지에 구매 id 와 표시를 풀지 못했다는 안내가 있다", async () => {
    const { store, run } = setup(purchase(), async () => ({ ok: false, message: "결제 대행사가 취소를 거절했다" }));
    store.failNext("releaseRefundClaim", new Error("저장소 쓰기가 실패했다"));

    const result = await run();

    expect(result).toMatchObject({
      outcome: "error",
      code: "cancel_failed",
      message: expect.stringMatching(/^구매 p-1: .*처리 중 표시를 풀지 못했다/),
    });
  });
});

describe("문의 접수 시각과 지금의 경계", () => {
  it("문의 접수 시각이 지금과 같으면 환불한다", async () => {
    const { store, cancelCalls, run } = setup(purchase());

    const result = await run(NOW);

    expect(result).toMatchObject({ outcome: "refunded", inquiryAt: NOW });
    expect(cancelCalls).toHaveLength(1);
    expect(store.snapshot("p-1")).toMatchObject({ refundedAt: NOW, refundInquiryAt: NOW });
  });

  it("문의 접수 시각이 지금보다 1밀리초 늦으면 inquiry_in_future 로 끝나고 아무것도 쓰지 않는다", async () => {
    const { store, cancelCalls, run } = setup(purchase());
    const before = store.snapshot("p-1");

    const result = await run(new Date(NOW.getTime() + 1));

    expect(result).toMatchObject({ outcome: "error", code: "inquiry_in_future" });
    expect(cancelCalls).toHaveLength(0);
    expect(store.snapshot("p-1")).toEqual(before);
  });
});

describe("실행 결과의 실행 시각", () => {
  // 환불·거절·오류로 끝나는 구매를 각각 한 번씩 실행한다.
  async function runThreeOutcomes() {
    const refunded = await setup(purchase()).run();
    const rejected = await setup(purchase({ openedAt: new Date(CONFIRMED_AT.getTime() + HOUR_MS) })).run();
    const failed = await setup(purchase({ refundClaimedAt: new Date(CONFIRMED_AT.getTime() + HOUR_MS) })).run();
    return [refunded, rejected, failed];
  }

  // 실행 시각은 시계가 준 지금 시각이어야 한다. 결과에 싣는 값과 출력 첫 줄에 적는 값은 다른 곳에서 정해지므로 테스트를 둘로 나눴다.
  it("환불·거절·오류 결과 모두 시계가 준 지금 시각을 실행 시각으로 싣는다", async () => {
    const results = await runThreeOutcomes();

    expect(results.map((result) => [result.outcome, result.ranAt])).toEqual([
      ["refunded", NOW],
      ["rejected", NOW],
      ["error", NOW],
    ]);
  });

  it("환불·거절·오류 결과 모두 출력 첫 줄에 시계가 준 지금 시각을 실행 시각으로 적는다", async () => {
    const results = await runThreeOutcomes();

    expect(results.map((result) => formatRefundOutcome(result)[0])).toEqual([
      `실행 시각: ${formatKst(NOW)}`,
      `실행 시각: ${formatKst(NOW)}`,
      `실행 시각: ${formatKst(NOW)}`,
    ]);
  });
});
