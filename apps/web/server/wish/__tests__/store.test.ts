// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { createD1PaidWishStore } from "../d1-wish-store";
import { createMemoryPaidWishStore } from "../memory-wish-store";
import type { PaidWishStore, WishSettlement } from "../wish-store";

const T0 = new Date("2027-01-10T00:00:00Z");
const later = (minutes: number) => new Date(T0.getTime() + minutes * 60_000);
const HOUR_AGO = new Date(T0.getTime() - 3_600_000);
const BODY = "저녁마다 부엌 불이 켜져 있기를";

const stores: [string, () => PaidWishStore][] = [
  ["D1", () => createD1PaidWishStore(sqliteD1())],
  ["메모리", createMemoryPaidWishStore],
];

describe.each(stores)("%s 저장소", (_name, make) => {
  let store: PaidWishStore;
  beforeEach(() => {
    store = make();
  });

  const start = (n: number | string, over: { body?: string; openWanted?: boolean; now?: Date; limit?: number } = {}) =>
    store.start({ id: `id${n}`, key: `key${n}`, paymentId: `pay${n}`, whom: 9, body: BODY, openWanted: true, now: T0, since: HOUR_AGO, limit: 200, ...over });
  const settle = (n: number | string, hang: Partial<NonNullable<WishSettlement["hang"]>> | null = {}, minutes = 1) =>
    store.settle({
      id: `id${n}`,
      paymentId: `pay${n}`,
      transactionId: `tx${n}`,
      paidAt: later(minutes).toISOString(),
      hang: hang === null ? null : { body: BODY, openWanted: true, review: "ok", checkedAt: later(minutes).toISOString(), now: later(minutes), ...hang },
    });
  const hung = async (n: number, review: "ok" | "wait" | null = "ok", minutes = n) => {
    await start(n, { openWanted: review !== null });
    await settle(n, { review, openWanted: review !== null, checkedAt: null }, minutes);
  };

  it("결제를 시작한 줄은 걸리지 않은 채로 있고 세 가지 번호로 찾는다", async () => {
    expect(await start(1)).toBe(true);
    const wish = await store.findByKey("key1");
    expect(wish).toMatchObject({ id: "id1", key: "key1", paymentId: "pay1", whom: 9, body: BODY, openWanted: true, prayed: 0, hungAt: null, purchase: null });
    expect(await store.findById("id1")).toEqual(wish);
    expect(await store.findByPayment("pay1")).toEqual(wish);
    expect(await store.findByKey("id1")).toBeNull();
    expect(await store.line(200)).toEqual([]);
  });

  it("안 걸린 줄은 한 시간에 200개까지다", async () => {
    const added: boolean[] = [];
    for (let n = 0; n < 205; n += 1) added.push(await start(n));
    expect(added.filter(Boolean)).toHaveLength(200);
    expect(await store.countDrafts()).toBe(200);
    expect(await store.start({ id: "next", key: "next", paymentId: "next", whom: 1, body: BODY, openWanted: false, now: later(61), since: later(1), limit: 200 })).toBe(true);
  });

  it("같은 결제가 또 와도 구매와 건 때가 처음 그대로다", async () => {
    await start(1);
    await settle(1);
    const first = await store.findById("id1");
    expect(first).toMatchObject({ hungAt: later(1).toISOString(), review: "ok", purchase: { paidAt: later(1).toISOString(), settled: true, refundedAt: null } });
    await settle(1, {}, 9);
    expect(await store.findById("id1")).toEqual(first);
  });

  it("환불하면 내려가고 글이 비며 같은 결제가 또 와도 걸리지 않는다", async () => {
    await hung(1);
    await store.refund("pay1", later(5));
    await store.refund("pay1", later(6));
    await settle(1, {}, 9);
    expect(await store.findById("id1")).toMatchObject({ body: null, downBy: "refund", hungAt: later(1).toISOString(), purchase: { refundedAt: later(5).toISOString() } });
    expect(await store.line(200)).toEqual([]);
  });

  it("줄이 없는 결제는 구매만 남긴다", async () => {
    await settle("gone");
    expect(await store.findByPayment("paygone")).toBeNull();
    await start("gone");
    expect((await store.findByPayment("paygone"))?.purchase).toMatchObject({ settled: true });
    expect(await store.rewrite("keygone", { whom: 1, body: "다른 글", openWanted: false }, later(2))).toBe(false);
  });

  it("취소가 먼저 오면 구매는 남고 걸리지 않는다", async () => {
    await start(1);
    await store.refund("pay1", later(1));
    await settle(1, {}, 2);
    expect(await store.findById("id1")).toMatchObject({ hungAt: null, downBy: "refund", body: null, purchase: { settled: true } });
  });

  it("판정한 뒤 펴기만 바뀌어도 걸지 않는다", async () => {
    await start(1, { openWanted: false });
    expect(await store.rewrite("key1", { whom: 9, body: BODY, openWanted: true }, later(1))).toBe(true);
    await settle(1, { openWanted: false, review: null });
    expect(await store.findById("id1")).toMatchObject({ hungAt: null, openWanted: true, purchase: { settled: true } });
    await settle(1, { openWanted: true, review: "wait", checkedAt: null }, 2);
    expect(await store.findById("id1")).toMatchObject({ hungAt: later(2).toISOString(), review: "wait" });
  });

  it("판정한 뒤 글이 바뀌었으면 걸지 않고 바뀐 글로 다시 부르면 걸린다", async () => {
    await start(1);
    expect(await store.rewrite("key1", { whom: 2, body: "새로 쓴 글", openWanted: false }, later(1))).toBe(true);
    await settle(1, {}, 2);
    expect((await store.findById("id1"))?.hungAt).toBeNull();
    expect(await store.rewrite("key1", { whom: 2, body: "또 쓴 글", openWanted: false }, later(3))).toBe(false);
    await settle(1, { body: "새로 쓴 글", openWanted: false, review: null, checkedAt: null }, 4);
    expect(await store.findById("id1")).toMatchObject({ hungAt: later(4).toISOString(), whom: 2, body: "새로 쓴 글", createdAt: later(1).toISOString() });
  });

  it("구매만 넣으라고 하면 걸지 않는다", async () => {
    await start(1);
    await settle(1, null);
    expect(await store.findById("id1")).toMatchObject({ hungAt: null, body: BODY, purchase: { settled: true } });
  });

  it("줄은 적게 빈 것부터 먼저 건 것부터이고 접힌 종이에는 글이 없다", async () => {
    await hung(3);
    await hung(1);
    await hung(2, "wait");
    expect(await store.pray({ id: "id1" })).toBe(1);
    const line = await store.line(200);
    expect(line).toEqual([
      { id: "id2", whom: 9, prayed: 0, folded: true },
      { id: "id3", whom: 9, prayed: 0, folded: false, body: BODY },
      { id: "id1", whom: 9, prayed: 1, folded: false, body: BODY },
    ]);
    expect(await store.line(1)).toHaveLength(1);
    expect(await store.countWaiting()).toBe(1);
  });

  it("같이 빌기는 살아 있는 종이에만 더한다", async () => {
    await start(1);
    expect(await store.pray({ id: "id1" })).toBeNull();
    await settle(1);
    expect([await store.pray({ id: "id1" }), await store.pray({ key: "key1" })]).toEqual([1, 2]);
    expect(await store.pray({ id: "key1" })).toBeNull();
    expect(await store.takeDown("id1")).toBe(true);
    expect(await store.takeDown("id1")).toBe(false);
    expect(await store.pray({ key: "key1" })).toBeNull();
    expect(await store.findById("id1")).toMatchObject({ body: null, downBy: "owner", prayed: 2 });
  });

  it("번호로는 펴진 글만 신고되고 링크로는 접힌 글도 신고된다", async () => {
    await hung(1, null);
    await hung(2);
    expect(await store.report({ id: "id1" }, later(9))).toBeNull();
    expect(await store.report({ key: "key1" }, later(9))).toEqual({ hidden: true });
    expect(await store.report({ id: "id2" }, later(9))).toEqual({ hidden: true });
    expect(await store.report({ id: "id2" }, later(10))).toEqual({ hidden: true });
    expect(await store.findById("id2")).toMatchObject({ reportedAt: later(9).toISOString(), linkReportedAt: null });
    expect((await store.line(200)).every(({ folded }) => folded)).toBe(true);
  });

  it("확인을 마친 글은 신고해도 가리지 않고 시각만 남긴다", async () => {
    await start(1);
    await settle(1);
    expect(await store.report({ id: "id1" }, later(9))).toEqual({ hidden: false });
    expect(await store.findById("id1")).toMatchObject({ reportedAt: later(9).toISOString() });
    expect(await store.line(200)).toMatchObject([{ folded: false }]);
  });

  it("안 걸린 줄만 지우거나 비운다", async () => {
    await start(2, { now: later(2) });
    await start(1, { now: later(1) });
    await hung(3);
    expect(await store.drafts(500)).toEqual([
      { id: "id1", paymentId: "pay1", createdAt: later(1).toISOString() },
      { id: "id2", paymentId: "pay2", createdAt: later(2).toISOString() },
    ]);
    expect(await store.drafts(1)).toHaveLength(1);
    expect(await store.dropDrafts(["id1", "id3"], later(1))).toBe(1);
    expect(await store.blankDrafts(["id2", "id3"], later(2))).toBe(1);
    expect(await store.findById("id1")).toBeNull();
    expect((await store.findById("id2"))?.body).toBeNull();
    expect((await store.findById("id3"))?.body).toBe(BODY);
  });

  it("기준보다 뒤에 다시 시작한 줄은 지우거나 비우지 않고 내려간 줄은 바로 지운다", async () => {
    await start(1, { now: later(1) });
    await store.rewrite("key1", { whom: 1, body: BODY, openWanted: true }, later(5));
    expect([await store.dropDrafts(["id1"], later(4)), await store.blankDrafts(["id1"], later(4))]).toEqual([0, 0]);
    expect((await store.findById("id1"))?.body).toBe(BODY);
    await store.refund("pay1", later(6));
    expect(await store.dropDrafts(["id1"], later(4))).toBe(1);
    expect(await store.findById("id1")).toBeNull();
  });

  it("모두 지우면 걸렸던 줄은 사라지고 안 걸린 줄은 글만 빈다", async () => {
    await hung(1);
    await start(2);
    await store.eraseAll();
    expect(await store.findById("id1")).toBeNull();
    expect(await store.findById("id2")).toMatchObject({ body: null });
  });
});

it("D1: 구매 행은 상품과 번호와 값과 확인 칸을 누른 시각을 담고 글과 열쇠는 담지 않는다", async () => {
  const db = sqliteD1();
  const store = createD1PaidWishStore(db);
  await store.start({ id: "id1", key: "key1", paymentId: "pay1", whom: 1, body: BODY, openWanted: true, now: T0, since: HOUR_AGO, limit: 200 });
  await store.settle({ id: "id1", paymentId: "pay1", transactionId: "tx1", paidAt: later(1).toISOString(), hang: null });
  const { results } = await db.prepare("select * from purchases").run<Record<string, unknown>>();
  expect(results).toHaveLength(1);
  expect(results[0]).toMatchObject({ product_id: "bell-wish", target_id: "id1", transaction_id: "tx1", settled: 1, amount: 1000, currency: "KRW", payment_id: "pay1", refunded_at: null, consented_at: T0.toISOString() });
  expect(JSON.stringify(results)).not.toMatch(/key1|부엌/);
});

it("D1: 웹훅을 놓친 환불은 blankRefunded 가 내리고 두 번째에는 바꿀 것이 없다", async () => {
  const db = sqliteD1();
  const store = createD1PaidWishStore(db);
  await store.start({ id: "id1", key: "key1", paymentId: "pay1", whom: 1, body: BODY, openWanted: true, now: T0, since: HOUR_AGO, limit: 200 });
  await store.settle({ id: "id1", paymentId: "pay1", transactionId: null, paidAt: T0.toISOString(), hang: { body: BODY, openWanted: true, review: "ok", checkedAt: null, now: T0 } });
  expect(await store.blankRefunded()).toBe(0);
  await db.prepare("update purchases set refunded_at = '2027-01-11T00:00:00.000Z'").run();
  expect([await store.blankRefunded(), await store.blankRefunded()]).toEqual([1, 0]);
  expect(await store.findById("id1")).toMatchObject({ body: null, downBy: "refund" });
});
