// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1, sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { runDailyCleanup } from "@/lib/db/daily-cleanup";
import type { PortonePayment } from "@/lib/payment/verify";

import { cleanWishes } from "../cleanup";
import { createD1PaidWishStore } from "../d1-wish-store";
import type { PaidWishStore } from "../wish-store";
import { CONFIG, NOW, OWN, READY, WISH, fakePortone, minutes, paidPayment, startWish } from "./support";

const DAY = 24 * 60;
let db: D1Database;
let store: PaidWishStore;
let logs: string[];

beforeEach(() => {
  db = sqliteD1();
  store = createD1PaidWishStore(db);
  logs = [];
  for (const level of ["log", "warn", "error"] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => void logs.push(args.map(String).join(" ")));
  }
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function clean(answer: PortonePayment | number, { now = NOW, use = store } = {}) {
  const portone = fakePortone({ [WISH.paymentId]: answer });
  await cleanWishes({ store: use, config: CONFIG, now, fetchImpl: portone.fetchImpl });
  return portone.asked;
}

const late = paidPayment({ paidAt: "2027-02-15T00:30:00+09:00" });
const wrong = paidPayment({ amount: { total: 900, paid: 900, cancelled: 0 } });

describe("안 걸린 소원지를 다시 묻기", () => {
  it.each<[string, PortonePayment | number, number, "hung" | "kept" | "gone" | "blank"]>([
    ["낸 돈이면", paidPayment(), 10, "hung"],
    ["결제가 없고 하루가 안 지났으면", 404, DAY - 1, "kept"],
    ["결제가 없고 하루가 지났으면", 404, DAY, "gone"],
    ["카드가 거절되고 하루가 지났으면", paidPayment({ status: "FAILED" }), DAY, "gone"],
    ["금액이 다르고 하루가 안 지났으면", wrong, DAY - 1, "kept"],
    ["금액이 다르고 하루가 지났으면", wrong, DAY, "blank"],
    ["늦게 냈고 하루가 안 지났으면", late, DAY - 1, "kept"],
    ["늦게 냈고 하루가 지났으면", late, DAY, "blank"],
    ["취소됐으면", paidPayment({ status: "CANCELLED" }), 10, "gone"],
    ["조회가 실패했으면 하루가 지나도", 503, DAY * 5, "kept"],
    ["기다리는 결제면 하루가 지나도", paidPayment({ status: "PAY_PENDING" }), DAY * 5, "kept"],
  ])("%s", async (_, answer, age, fate) => {
    await startWish(store, { now: minutes(-age) });
    expect(await clean(answer)).toEqual([WISH.paymentId]);
    const wish = await store.findById(WISH.id);
    const got = wish === null ? "gone" : wish.hungAt !== null ? "hung" : wish.body === null ? "blank" : "kept";
    expect(got).toBe(fate);
    expect(logs.join("\n")).not.toMatch(new RegExp(`${READY}|${WISH.key}`));
  });

  it.each<[string, PortonePayment | number]>([
    ["결제가 없다", 404],
    ["금액이 다르다", wrong],
  ])("%s는 답이 오기 전에 결제를 다시 시작한 줄은 글까지 그대로 남는다", async (_, answer) => {
    await startWish(store, { now: minutes(-DAY - 1) });
    const { fetchImpl } = fakePortone({ [WISH.paymentId]: answer });
    const slow = (async (...args: Parameters<typeof fetch>) => {
      expect(await store.rewrite(WISH.key, { whom: 3, body: OWN, openWanted: false }, NOW)).toBe(true);
      return fetchImpl(...args);
    }) as typeof fetch;
    await cleanWishes({ store, config: CONFIG, now: NOW, fetchImpl: slow });
    expect(await store.findById(WISH.id)).toMatchObject({ body: OWN, whom: 3, hungAt: null });
  });

  it("이미 걸린 소원지는 묻지 않는다", async () => {
    await startWish(store);
    await clean(paidPayment());
    expect(await clean(404)).toEqual([]);
    expect((await store.findById(WISH.id))?.body).toBe(READY);
  });

  it("501줄이면 오래된 500줄만 묻고 남은 수를 적는다", async () => {
    await db
      .prepare(
        "with recursive n(i) as (select 1 union all select i + 1 from n where i < 501) " +
          "insert into bell_paid_wishes (id, read_key, payment_id, whom, body, open_wanted, created_at) " +
          "select 'id' || i, 'key' || i, 'pay' || i, 1, '글', 0, strftime('%Y-%m-%dT%H:%M:%fZ', '2027-01-10', '+' || i || ' seconds') from n",
      )
      .run();
    const asked = await clean(404);
    expect(asked).toHaveLength(500);
    expect(asked).not.toContain("pay501");
    expect((await store.drafts(500)).map(({ id }) => id)).toEqual(["id501"]);
    expect(logs.at(-1)).toContain("남은 것 1건");
  });

  it("한 줄에서 저장소가 던져도 나머지를 묻고 로그에 글이 없다", async () => {
    await startWish(store, { id: "bad", key: "bad", paymentId: "pay-bad", now: minutes(-DAY - 1) });
    await startWish(store, { now: minutes(-DAY) });
    const flaky: PaidWishStore = {
      ...store,
      findByPayment: async (paymentId) => (paymentId === "pay-bad" ? Promise.reject(new TypeError(OWN)) : store.findByPayment(paymentId)),
    };
    await clean(404, { use: flaky });
    expect([await store.findById("bad"), await store.findById(WISH.id)]).toMatchObject([{ body: READY }, null]);
    expect(logs[0]).toBe("[wish] 새벽 확인 실패 pay-bad: TypeError");
    expect(logs.join("\n")).not.toContain(OWN);
  });

  it("결제 설정이 없으면 지우지 않고 알린다", async () => {
    await startWish(store, { now: minutes(-DAY * 3) });
    await cleanWishes({ store, config: { mode: "misconfigured", missing: ["PORTONE_API_SECRET"] }, now: NOW });
    expect((await store.findById(WISH.id))?.body).toBe(READY);
    expect(logs[0]).toContain("1건을 묻지 못했습니다");
  });
});

it("환불된 구매의 글을 비운다", async () => {
  await startWish(store);
  await clean(paidPayment());
  await db.prepare("update purchases set refunded_at = '2027-01-20T05:00:00.000Z'").run();
  await clean(404);
  expect(await store.findById(WISH.id)).toMatchObject({ body: null, downBy: "refund" });
});

describe("끝난 철의 소원지", () => {
  const ERASE = new Date("2027-02-28T00:00:00+09:00");

  async function hungAndDraft() {
    await startWish(store, { id: "hung", key: "hung", paymentId: "pay-hung" });
    await store.settle({ id: "hung", paymentId: "pay-hung", transactionId: null, paidAt: NOW.toISOString(), hang: { body: READY, openWanted: true, review: "ok", checkedAt: null, now: NOW } });
    await startWish(store, { now: minutes(-10, ERASE) });
  }

  it("2월 28일 0시 전에는 지우지 않는다", async () => {
    await hungAndDraft();
    await clean(404, { now: new Date(ERASE.getTime() - 1) });
    expect([(await store.findById("hung"))?.body, (await store.findById(WISH.id))?.body]).toEqual([READY, READY]);
  });

  it("포트원에 묻다가 실패해도 지울 글은 이미 지웠다", async () => {
    await hungAndDraft();
    const stuck: PaidWishStore = { ...store, drafts: async () => Promise.reject(new TypeError("막힘")) };
    await expect(clean(404, { now: ERASE, use: stuck })).rejects.toThrow("TypeError");
    expect([await store.findById("hung"), (await store.findById(WISH.id))?.body]).toEqual([null, null]);
  });

  it.each<[string, PortonePayment | number, boolean]>([
    ["결제가 없는 줄", 404, false],
    ["금액이 다른 줄", wrong, true],
    ["늦게 낸 줄", late, true],
    ["모르는 줄", 503, true],
  ])("0시부터 걸린 줄은 지우고 %s은 알맞게 다룬다", async (_, answer, stays) => {
    await hungAndDraft();
    await clean(answer, { now: ERASE });
    expect(await store.findById("hung")).toBeNull();
    const left = await store.findById(WISH.id);
    expect(left === null ? null : left.body === null).toBe(stays ? true : null);
    expect((await db.prepare("select count(*) as n from purchases where target_id = 'hung'").first<{ n: number }>())?.n).toBe(1);
  });
});

describe("매일 도는 정리에 붙은 소원지 청소", () => {
  const ENV = { PORTONE_API_SECRET: "a", PORTONE_WEBHOOK_SECRET: "w", PORTONE_STORE_ID: "s", PORTONE_CHANNEL_KEY: "channel-test", PORTONE_CHANNEL_TYPE: "TEST" };

  it("Worker 바인딩의 포트원 값으로 묻는다", async () => {
    vi.stubGlobal("fetch", fakePortone({ [WISH.paymentId]: paidPayment() }).fetchImpl);
    await startWish(store);
    await runDailyCleanup(db, NOW, ENV);
    expect((await store.findById(WISH.id))?.hungAt).toBe(NOW.toISOString());
  });

  it("소원지 표가 없어도 조용히 넘어가고 옛 청소가 돈다", async () => {
    const old = sqliteD1UpTo(16);
    await old.prepare("insert into readings (id, nickname, input, created_at) values ('old', null, '{}', '2020-01-01T00:00:00.000Z')").run();
    await runDailyCleanup(old, NOW, ENV);
    expect((await old.prepare("select count(*) as n from readings").first<{ n: number }>())?.n).toBe(0);
    expect(logs.join("\n")).not.toMatch(/소원지|실패/);
  });

  it("실패해도 로그에 글이 없다", async () => {
    const leaky: D1Database = { ...db, prepare: (sql) => (sql.includes("bell_paid_wishes") ? fail() : db.prepare(sql)) };
    function fail(): never {
      throw new RangeError(OWN);
    }
    await expect(runDailyCleanup(leaky, NOW, ENV)).rejects.toThrow("1건");
    expect(logs.join("\n")).toContain("소원지 정리 실패: RangeError");
    expect(logs.join("\n")).not.toContain(OWN);
  });
});

/** worker.ts 는 Next 밖에서 묶인다. 이 파일들이 `@/` 로 가져오면 배포할 때에야 깨진다. */
it.each(["cleanup", "settle", "d1-wish-store", "text-rules", "view", "wish-store"])("%s.ts 는 상대 경로로만 가져온다", (name) => {
  const source = readFileSync(fileURLToPath(new URL(`../${name}.ts`, import.meta.url)), "utf8");
  expect(source).not.toMatch(/from "@\//);
});
