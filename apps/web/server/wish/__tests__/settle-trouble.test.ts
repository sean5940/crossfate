// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { createD1PaidWishStore } from "../d1-wish-store";
import { createMemoryPaidWishStore } from "../memory-wish-store";
import { confirmWish, settleWishPayment } from "../settle";
import type { PaidWishStore } from "../wish-store";
import { OWN, READY, WISH, depsOf, minutes, paidPayment, startWish } from "./support";

const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
beforeEach(() => warned.mockClear());

const HUNG = { kind: "hung", key: WISH.key };
/** 포트원이 주는 카드 칸이다. 번호가 함께 온다. */
const CARD = { type: "PaymentMethodCard", card: { issuer: "SHINHAN_CARD", publisher: "BC_CARD", bin: "941083", number: "94108300****0000", name: "신한카드" } };
const at = (time: string) => new Date(`${time}+09:00`);

describe.each<[string, () => PaidWishStore]>([
  ["D1", () => createD1PaidWishStore(sqliteD1())],
  ["메모리", createMemoryPaidWishStore],
])("%s: 순서가 꼬이거나 실패한 때", (_name, make) => {
  let store: PaidWishStore;
  beforeEach(() => {
    store = make();
  });

  it.each([
    [404, "not_paid"],
    [500, "unknown"],
    [401, "unknown"],
    [429, "unknown"],
    [400, "unknown"],
  ])("조회가 %i 이면 %s 다", async (status, kind) => {
    await startWish(store);
    expect(await confirmWish(WISH, depsOf(store, status))).toEqual({ kind });
  });

  it("조회가 던져도 unknown 이다", async () => {
    await startWish(store);
    const fetchImpl = (async () => Promise.reject(new Error("끊김"))) as typeof fetch;
    expect(await confirmWish(WISH, { ...depsOf(store), fetchImpl })).toEqual({ kind: "unknown" });
  });

  it.each([
    ["READY", "not_paid"],
    ["FAILED", "not_paid"],
    ["PAY_PENDING", "unknown"],
    ["VIRTUAL_ACCOUNT_ISSUED", "unknown"],
  ])("포트원 상태가 %s 이면 %s 이고 아무것도 적지 않는다", async (status, kind) => {
    await startWish(store);
    expect(await confirmWish(WISH, depsOf(store, paidPayment({ status })))).toEqual({ kind });
    expect(await store.findById(WISH.id)).toMatchObject({ purchase: null, hungAt: null });
  });

  it.each<[string, Parameters<typeof depsOf>[1], string]>([
    ["카드가 거절되면 결제대행사의 코드와 글을", paidPayment({ status: "FAILED", failure: { reason: "승인 실패", pgCode: "R001", pgMessage: "한도 초과" } }), "FAILED R001 한도 초과"],
    ["결제대행사의 글이 없으면 포트원의 글을", paidPayment({ status: "FAILED", failure: { reason: "승인 실패" } }), "FAILED 승인 실패"],
    ["카드 번호는 빼고 카드 회사를", paidPayment({ status: "FAILED", method: CARD, failure: { pgCode: "00HH", pgMessage: "서브가맹점 정보 미확인" } }), "FAILED PaymentMethodCard SHINHAN_CARD 00HH 서브가맹점 정보 미확인"],
    ["발급한 곳을 모르면 낸 회사를", paidPayment({ status: "FAILED", method: { type: "PaymentMethodCard", card: { publisher: "BC_CARD" } } }), "FAILED PaymentMethodCard BC_CARD"],
    ["간편결제면 그 회사를", paidPayment({ status: "FAILED", method: { type: "PaymentMethodEasyPay", provider: "KAKAOPAY" } }), "FAILED PaymentMethodEasyPay KAKAOPAY"],
    ["까닭이 비어 있으면 상태만", paidPayment({ status: "FAILED", failure: {} }), "FAILED"],
    ["결제창만 열었으면 상태만", paidPayment({ status: "READY" }), "READY"],
    ["포트원이 모르는 결제면 그렇다고", 404, "포트원에 없는 결제"],
  ])("%s 기록에 남긴다", async (_, answer, why) => {
    await startWish(store);
    await confirmWish(WISH, depsOf(store, answer));
    expect(warned.mock.calls).toEqual([[`[wish] 결제 안 됨 pay-1: ${why}`]]);
  });

  it("결제됐거나 아직 모르면 안 됐다고 남기지 않는다", async () => {
    await startWish(store);
    await confirmWish(WISH, depsOf(store, 503));
    await confirmWish(WISH, depsOf(store, paidPayment({ status: "PAY_PENDING" })));
    await confirmWish(WISH, depsOf(store));
    expect(warned).not.toHaveBeenCalled();
  });

  it("다른 결제의 답이 오면 받지 않는다", async () => {
    await startWish(store);
    expect(await confirmWish(WISH, depsOf(store, paidPayment({ id: "pay-2" })))).toEqual({ kind: "refused", code: "payment_id" });
  });

  it("저장이 실패한 뒤 다시 부르면 걸린다", async () => {
    await startWish(store);
    const broken: PaidWishStore = { ...store, settle: async () => Promise.reject(new Error("D1 실패")) };
    await expect(confirmWish(WISH, depsOf(broken))).rejects.toThrow("D1 실패");
    expect(await confirmWish(WISH, depsOf(store))).toEqual(HUNG);
  });

  it.each(["CANCELLED", "PARTIAL_CANCELLED"])("%s 가 먼저 오면 뒤늦은 확정이 와도 걸리지 않는다", async (status) => {
    await startWish(store);
    expect(await settleWishPayment(paidPayment({ status }), depsOf(store))).toEqual({ kind: "refused", code: "cancelled" });
    expect(await settleWishPayment(paidPayment(), depsOf(store))).toEqual({ kind: "paid_not_hung" });
    expect(await store.findById(WISH.id)).toMatchObject({ hungAt: null, downBy: "refund", body: null });
  });

  it("걸린 뒤 취소되면 내려가고 글이 빈다", async () => {
    await startWish(store);
    await confirmWish(WISH, depsOf(store));
    await settleWishPayment(paidPayment({ status: "CANCELLED" }), depsOf(store, paidPayment(), minutes(3)));
    expect(await store.findById(WISH.id)).toMatchObject({ downBy: "refund", body: null, purchase: { refundedAt: minutes(3).toISOString() } });
  });

  it.each([
    ["글을 바꾸면 바뀐 글로", { body: READY, openWanted: true }, { body: OWN, openWanted: true }, "wait"],
    ["접기를 펴기로만 바꾸면 펴기로", { body: OWN, openWanted: false }, { body: OWN, openWanted: true }, "wait"],
    ["펴기를 접기로만 바꾸면 접기로", { body: OWN, openWanted: true }, { body: OWN, openWanted: false }, null],
  ])("판정과 걸기 사이에 %s 다시 판정한다", async (_, first, second, review) => {
    await startWish(store, first);
    let swapped = false;
    const racing: PaidWishStore = {
      ...store,
      async settle(input) {
        if (!swapped) {
          swapped = true;
          expect(await store.rewrite(WISH.key, { whom: 2, ...second }, minutes(0))).toBe(true);
        }
        await store.settle(input);
      },
    };
    expect(await confirmWish(WISH, depsOf(racing))).toEqual(HUNG);
    expect(await store.findById(WISH.id)).toMatchObject({ ...second, review, reportCheckedAt: null });
  });

  it("글이 비워진 줄은 걸지 않고 구매만 남긴다", async () => {
    await startWish(store);
    await store.blankDrafts([WISH.id], minutes(0));
    expect(await confirmWish(WISH, depsOf(store))).toEqual({ kind: "paid_not_hung" });
    expect(await store.findById(WISH.id)).toMatchObject({ hungAt: null, purchase: { settled: true } });
  });

  it.each([
    ["2027-02-15T00:29:59", "2027-02-15T00:31:00", "hung"],
    ["2027-02-15T00:30:00", "2027-02-15T00:31:00", "paid_not_hung"],
    ["2027-02-14T22:59:00", "2027-02-15T23:59:59", "hung"],
    ["2027-02-14T22:59:00", "2027-02-16T00:00:00", "paid_not_hung"],
  ])("%s 에 낸 것을 %s 에 확인하면 %s 다", async (paidAt, now, kind) => {
    await startWish(store);
    const payment = paidPayment({ paidAt: at(paidAt).toISOString() });
    expect((await confirmWish(WISH, depsOf(store, payment, at(now)))).kind).toBe(kind);
    expect((await store.findById(WISH.id))?.purchase).toMatchObject({ settled: true, paidAt: at(paidAt).toISOString() });
  });
});
