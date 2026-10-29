/**
 * 결제 시작·결제 확인·결제 미확인 기록 시험 사례다.
 * 메모리·D1·파일 구현의 시험 파일이 같은 사례를 등록한다.
 * 세 구현이 같은 구매에 같은 답을 내는지 보려는 것이라 기대값은 구현마다 같다.
 * 단언은 `PurchaseStore` 공개 메서드로만 한다. 구현 안쪽 상태는 보지 않는다.
 */

import { describe, expect, it } from "vitest";

import { CONFIRMED_AT, PURCHASE_ID, purchaseRecord, type SeedStore } from "./store-fixtures";

const PAID_AT = new Date("2026-11-03T01:00:00.000Z");
const CHECKED_AT = new Date("2026-11-03T02:00:00.000Z");
const PAYMENT_KEY = "pay-eximbay-1";

/** 엑심베이로 결제를 시작했고 아직 결제가 확인되지 않은 구매다. */
function pendingRecord(overrides: Parameters<typeof purchaseRecord>[0] = {}) {
  return purchaseRecord({
    paymentKey: PAYMENT_KEY,
    paymentConfirmedAt: null,
    currency: "USD",
    payChannel: "eximbay",
    amount: 199,
    ...overrides,
  });
}

export function registerSettleCases(label: string, seed: SeedStore): void {
  describe(`${label}의 findByPaymentKey`, () => {
    it("결제 키가 같은 구매를 찾아 그 구매 기록을 돌려준다", async () => {
      const store = await seed([pendingRecord()]);

      const found = await store.findByPaymentKey(PAYMENT_KEY);

      expect(found).toEqual(await store.findById(PURCHASE_ID));
      expect(found?.id).toBe(PURCHASE_ID);
    });

    it("어느 구매에도 없는 결제 키는 null 을 돌려준다", async () => {
      const store = await seed([pendingRecord()]);

      expect(await store.findByPaymentKey("없는-결제-키")).toBeNull();
    });

    it("결제 키가 빈 구매가 있어도 빈 결제 키로는 찾지 못한다", async () => {
      const store = await seed([pendingRecord({ paymentKey: "" })]);

      expect(await store.findByPaymentKey("")).toBeNull();
    });
  });

  describe(`${label}의 markSettled`, () => {
    it("결제 키가 다른 요청은 payment_mismatch 로 거절하고 구매를 바꾸지 않는다", async () => {
      const store = await seed([pendingRecord()]);
      const before = await store.findById(PURCHASE_ID);

      const result = await store.markSettled(PURCHASE_ID, "다른-결제-키", PAID_AT, "eximbay");

      expect(result).toEqual({ result: "not_settled", reason: "payment_mismatch" });
      expect(await store.findById(PURCHASE_ID)).toEqual(before);
    });

    it("이미 결제가 확인된 구매는 already_settled 로 거절하고 처음 결제 시각을 그대로 둔다", async () => {
      const store = await seed([pendingRecord({ paymentConfirmedAt: CONFIRMED_AT })]);

      const result = await store.markSettled(PURCHASE_ID, PAYMENT_KEY, PAID_AT, "eximbay");
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toEqual({ result: "not_settled", reason: "already_settled" });
      expect(stored?.paymentConfirmedAt).toEqual(CONFIRMED_AT);
    });

    it("국내 결제 구매는 결제 키가 같아도 wrong_channel 로 거절하고 구매를 바꾸지 않는다", async () => {
      const store = await seed([
        purchaseRecord({ paymentKey: PAYMENT_KEY, paymentConfirmedAt: null, currency: "KRW", payChannel: "domestic" }),
      ]);
      const before = await store.findById(PURCHASE_ID);

      const result = await store.markSettled(PURCHASE_ID, PAYMENT_KEY, PAID_AT, "eximbay");

      expect(result).toEqual({ result: "not_settled", reason: "wrong_channel" });
      expect(await store.findById(PURCHASE_ID)).toEqual(before);
    });

    it("없는 구매 id 는 not_found 로 거절한다", async () => {
      const store = await seed([pendingRecord()]);

      const result = await store.markSettled("없는-구매", PAYMENT_KEY, PAID_AT, "eximbay");

      expect(result).toEqual({ result: "not_settled", reason: "not_found" });
    });

    it("결제 키가 맞는 결제 확인 전 구매는 settled 를 돌려주고 결제 시각을 남기며 결제 미확인 표시를 지운다", async () => {
      const store = await seed([pendingRecord({ settleFailure: "amount_mismatch", settleCheckedAt: CHECKED_AT })]);

      const result = await store.markSettled(PURCHASE_ID, PAYMENT_KEY, PAID_AT, "eximbay");
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toEqual({ result: "settled", paidAt: PAID_AT });
      expect(stored?.paymentConfirmedAt).toEqual(PAID_AT);
      expect(stored?.settleFailure).toBeNull();
    });
  });

  describe(`${label}의 markSettleFailed`, () => {
    it("결제 확인 전 구매에 미확인 이유와 점검 시각만 남기고 결제 확인 시각은 비워 둔다", async () => {
      const store = await seed([pendingRecord()]);

      const result = await store.markSettleFailed(PURCHASE_ID, PAYMENT_KEY, "amount_mismatch", CHECKED_AT);
      const stored = await store.findById(PURCHASE_ID);

      expect(result).toEqual({ result: "recorded" });
      expect(stored?.settleFailure).toBe("amount_mismatch");
      expect(stored?.settleCheckedAt).toEqual(CHECKED_AT);
      expect(stored?.paymentConfirmedAt).toBeNull();
    });

    it("이미 결제가 확인된 구매는 already_settled 로 거절하고 결제 시각과 미확인 칸을 바꾸지 않는다", async () => {
      const store = await seed([pendingRecord({ paymentConfirmedAt: CONFIRMED_AT })]);
      const before = await store.findById(PURCHASE_ID);

      const result = await store.markSettleFailed(PURCHASE_ID, PAYMENT_KEY, "currency_mismatch", CHECKED_AT);

      expect(result).toEqual({ result: "not_recorded", reason: "already_settled" });
      expect(await store.findById(PURCHASE_ID)).toEqual(before);
    });

    it("결제 키가 다른 요청은 payment_mismatch 로 거절하고 미확인 칸을 남기지 않는다", async () => {
      const store = await seed([pendingRecord()]);
      const before = await store.findById(PURCHASE_ID);

      const result = await store.markSettleFailed(PURCHASE_ID, "다른-결제-키", "amount_mismatch", CHECKED_AT);

      expect(result).toEqual({ result: "not_recorded", reason: "payment_mismatch" });
      expect(await store.findById(PURCHASE_ID)).toEqual(before);
    });
  });

  describe(`${label}의 createPending`, () => {
    const input = {
      product: "luck-deep",
      subjectId: "subject-new",
      paymentKey: "pay-new",
      payChannel: "eximbay",
      currency: "USD",
      amount: 199,
    } as const;

    it("기록이 없는 대상에는 결제 확인 전 구매를 새로 만들어 같은 대상으로 다시 찾을 수 있다", async () => {
      const store = await seed([]);

      const created = await store.createPending(input, PAID_AT);
      const found = await store.findBySubject("luck-deep", "subject-new");

      expect(created.paymentConfirmedAt).toBeNull();
      expect(created).toMatchObject({ paymentKey: "pay-new", payChannel: "eximbay", currency: "USD", amount: 199 });
      expect(found).toEqual(created);
    });

    it("결제 확인 전 구매가 있는 대상에 다시 만들면 같은 id 에 결제 키·금액·통화를 새 값으로 바꾸고 미확인 표시를 지운다", async () => {
      const store = await seed([
        pendingRecord({ subjectId: "subject-new", settleFailure: "amount_mismatch", settleCheckedAt: CHECKED_AT }),
      ]);

      const created = await store.createPending({ ...input, amount: 299 }, PAID_AT);

      expect(created.id).toBe(PURCHASE_ID);
      expect(created).toMatchObject({ paymentKey: "pay-new", amount: 299, settleFailure: null, settleCheckedAt: null });
      expect(await store.findById(PURCHASE_ID)).toEqual(created);
    });

    it("이미 결제가 확인된 대상에 다시 만들면 던지고 기존 구매를 바꾸지 않는다", async () => {
      const store = await seed([pendingRecord({ subjectId: "subject-new", paymentConfirmedAt: CONFIRMED_AT })]);
      const before = await store.findById(PURCHASE_ID);

      await expect(store.createPending(input, PAID_AT)).rejects.toThrow();

      expect(await store.findById(PURCHASE_ID)).toEqual(before);
    });
  });
}
