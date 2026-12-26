// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import type { D1Database } from "@/lib/db/d1";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { PortonePayment } from "@/lib/payment/verify";

import { createD1PaidWishStore } from "../d1-wish-store";
import { confirmWish, settleWishPayment, wishCustomData, wishIdOf } from "../settle";
import type { PaidWishStore } from "../wish-store";
import { NOW, OWN, READY, WISH, depsOf, fakePortone, minutes, paidPayment, startWish } from "./support";

let db: D1Database;
let store: PaidWishStore;
beforeEach(() => {
  db = sqliteD1();
  store = createD1PaidWishStore(db);
});

const purchases = async () => (await db.prepare("select * from purchases").run<Record<string, unknown>>()).results;
const HUNG = { kind: "hung", key: WISH.key };

describe("결제 확인과 걸기", () => {
  it("PC 와 웹훅과 복귀가 섞여 와도 구매는 한 행이고 건 때는 하나다", async () => {
    await startWish(store);
    const answers = await Promise.all([
      confirmWish(WISH, depsOf(store)),
      settleWishPayment(paidPayment(), depsOf(store, paidPayment(), minutes(1))),
      confirmWish(WISH, depsOf(store, paidPayment(), minutes(2))),
    ]);
    expect(answers).toEqual([HUNG, HUNG, HUNG]);
    const hungAt = (await store.findById(WISH.id))?.hungAt;
    expect(await settleWishPayment(paidPayment(), depsOf(store, paidPayment(), minutes(30)))).toEqual(HUNG);
    expect((await store.findById(WISH.id))?.hungAt).toBe(hungAt);
    expect(await purchases()).toHaveLength(1);
  });

  it("이미 걸렸으면 포트원에 다시 묻지 않는다", async () => {
    await startWish(store);
    await confirmWish(WISH, depsOf(store));
    const portone = fakePortone({});
    expect(await confirmWish(WISH, { ...depsOf(store), fetchImpl: portone.fetchImpl })).toEqual(HUNG);
    expect(portone.asked).toEqual([]);
  });

  it.each([
    ["지어 둔 문장을 펴서", READY, true, "ok", NOW.toISOString()],
    ["지어 둔 문장을 접어서", READY, false, null, NOW.toISOString()],
    ["고쳐 쓴 글을 펴서", OWN, true, "wait", null],
    ["고쳐 쓴 글을 접어서", OWN, false, null, null],
  ])("%s 걸면 읽을 차례를 알맞게 적는다", async (_, body, openWanted, review, reportCheckedAt) => {
    await startWish(store, { body, openWanted });
    await confirmWish(WISH, depsOf(store));
    expect(await store.findById(WISH.id)).toMatchObject({ review, reportCheckedAt, hungAt: NOW.toISOString() });
  });

  it.each<[string, Partial<PortonePayment>, string]>([
    ["999원", { amount: { total: 999, paid: 999, cancelled: 0 } }, "amount"],
    ["해외 가격 2,900원", { amount: { total: 2900, paid: 2900, cancelled: 0 } }, "amount"],
    ["카드 할인으로 덜 낸 것", { amount: { total: 1000, paid: 900, cancelled: 0 } }, "amount"],
    ["일부가 취소된 것", { amount: { total: 1000, paid: 1000, cancelled: 100 } }, "amount"],
    ["금액을 모르는 것", { amount: undefined }, "amount"],
    ["다른 채널 종류", { channel: { type: "LIVE", key: "channel-test" } }, "channel"],
    ["다른 채널 키", { channel: { type: "TEST", key: "other" } }, "channel"],
    ["달러", { currency: "USD" }, "currency"],
    ["리포트 결제", { customData: '{"p":"luck-deep","t":"wishid000001"}' }, "custom_data"],
    ["깨진 값", { customData: "{" }, "custom_data"],
    ["다른 번호", { customData: wishCustomData("other") }, "target"],
  ])("%s 은 받지 않고 구매도 남기지 않는다", async (_, over, code) => {
    await startWish(store);
    expect(await confirmWish(WISH, depsOf(store, paidPayment(over)))).toEqual({ kind: "refused", code });
    expect(await purchases()).toEqual([]);
    expect((await store.findById(WISH.id))?.hungAt).toBeNull();
  });

  it("줄이 지워진 뒤에 낸 돈은 구매만 남는다", async () => {
    expect(await settleWishPayment(paidPayment(), depsOf(store))).toEqual({ kind: "paid_not_hung" });
    expect(await purchases()).toMatchObject([{ product_id: "bell-wish", target_id: WISH.id, payment_id: "pay-1", amount: 1000, consented_at: null }]);
  });

  it("남의 소원지 번호를 실은 결제는 구매도 남기지 않는다", async () => {
    await startWish(store, { paymentId: "pay-real" });
    expect(await settleWishPayment(paidPayment(), depsOf(store))).toEqual({ kind: "refused", code: "target" });
    expect(await purchases()).toEqual([]);
  });

  it("customData 에는 상품과 번호만 있다", () => {
    expect(JSON.parse(wishCustomData("abc"))).toEqual({ p: "bell-wish", t: "abc" });
    expect(wishIdOf({ customData: wishCustomData("abc") })).toBe("abc");
    expect([wishIdOf({}), wishIdOf({ customData: "null" }), wishIdOf({ customData: '{"p":"match-deep","t":"a"}' })]).toEqual([null, null, null]);
  });
});
