// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { wishSetCookieValue } from "@/lib/ownership";
import { refundWindowLastSecond } from "@/server/refund/decide-refund";

import { createD1PaidWishStore } from "../d1-wish-store";
import { handlePray, handleReadLine, handleReadWish, handleReport, handleTakeDown } from "../room";
import { confirmWish } from "../settle";
import type { PaidWishStore } from "../wish-store";
import { refundUntil } from "../view";
import { NOW, OWN, READY, WISH, depsOf, minutes, startWish } from "./support";

vi.mock("server-only", () => ({}));
const guard = vi.hoisted(() => ({ limit: vi.fn(async () => ({ success: true })) }));
const prayGuard = vi.hoisted(() => ({ limit: vi.fn<(input: { key: string }) => Promise<{ success: boolean }>>(async () => ({ success: true })) }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: { BELL_GUARD: guard, PRAY_GUARD: prayGuard } }) }));

const OVER = new Date("2027-02-22T00:00:00+09:00");
let db: D1Database;
let store: PaidWishStore;
let cookie: string;

beforeEach(async () => {
  vi.stubEnv("OWNER_SECRET", "owner-test");
  db = sqliteD1();
  store = createD1PaidWishStore(db);
  cookie = (await wishSetCookieValue(WISH.id, NOW))?.split(";")[0] ?? "";
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  guard.limit.mockReset().mockResolvedValue({ success: true });
  prayGuard.limit.mockReset().mockResolvedValue({ success: true });
});

async function hang(body: string, openWanted: boolean) {
  await startWish(store, { body, openWanted });
  await confirmWish(WISH, depsOf(store));
}
const set = (sql: string) => db.prepare(`update bell_paid_wishes set ${sql}`).run();
const T = "'2027-01-20T04:00:00.000Z'";

const read = async (who: "mine" | "guest", now = minutes(5)) =>
  (await handleReadWish(new Request("https://crossfate.app/api/wish/x", { headers: who === "mine" ? { cookie } : {} }), WISH.key, { store, now })).json();
const line = async (now = minutes(5)) => (await (await handleReadLine({ store, now })).json()).wishes as { folded: boolean; body?: string }[];
const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://crossfate.app/api/wish/x", { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "203.0.113.7", ...headers }, body: JSON.stringify(body) });
const answer = async (response: Promise<Response>) => {
  const got = await response;
  return [got.status, await got.json()];
};

interface Case {
  name: string;
  body: string;
  open: boolean;
  marks?: string;
  onLine: "folded" | "open" | "none";
  guest: [string, boolean];
  mine: [string, boolean];
  now?: Date;
}
const CASES: Case[] = [
  { name: "접어서 걺", body: OWN, open: false, onLine: "folded", guest: ["readable", true], mine: ["folded", true] },
  { name: "지어 둔 문장을 접어서 걺", body: READY, open: false, onLine: "folded", guest: ["readable", true], mine: ["folded", true] },
  { name: "펴졌다", body: READY, open: true, onLine: "open", guest: ["readable", true], mine: ["opened", true] },
  { name: "운영자가 폈다", body: OWN, open: true, marks: `review = 'ok', report_checked_at = ${T}`, onLine: "open", guest: ["readable", true], mine: ["opened", true] },
  { name: "읽기를 기다린다", body: OWN, open: true, onLine: "folded", guest: ["readable", true], mine: ["waiting", true] },
  { name: "펴지 않기로 했다", body: OWN, open: true, marks: "review = 'no', review_reason = 1", onLine: "folded", guest: ["readable", true], mine: ["declined", true] },
  { name: "펴지 않은 글의 신고를 풀었다", body: OWN, open: true, marks: `review = 'no', review_reason = 1, report_checked_at = ${T}`, onLine: "folded", guest: ["readable", true], mine: ["declined", true] },
  { name: "줄에서 신고", body: OWN, open: true, marks: `review = 'ok', reported_at = ${T}`, onLine: "folded", guest: ["readable", true], mine: ["hidden", true] },
  { name: "링크에서 신고", body: OWN, open: true, marks: `review = 'ok', link_reported_at = ${T}`, onLine: "folded", guest: ["hidden", false], mine: ["hidden", true] },
  { name: "접은 글을 링크에서 신고", body: OWN, open: false, marks: `link_reported_at = ${T}`, onLine: "folded", guest: ["hidden", false], mine: ["hidden", true] },
  { name: "지어 둔 문장을 신고", body: READY, open: true, marks: `reported_at = ${T}, link_reported_at = ${T}`, onLine: "open", guest: ["readable", true], mine: ["opened", true] },
  { name: "확인한 글을 다시 가렸다(hide)", body: READY, open: true, marks: `reported_at = ${T}, link_reported_at = ${T}, report_checked_at = null`, onLine: "folded", guest: ["hidden", false], mine: ["hidden", true] },
  { name: "쓴 사람이 내렸다", body: READY, open: true, marks: "down_by = 'owner', body = null", onLine: "none", guest: ["down", false], mine: ["taken_down", false] },
  { name: "운영자가 내렸다", body: READY, open: true, marks: "down_by = 'operator', down_reason = 4, body = null", onLine: "none", guest: ["down", false], mine: ["removed", false] },
  { name: "환불했다", body: READY, open: true, marks: "down_by = 'refund', body = null", onLine: "none", guest: ["down", false], mine: ["refunded", false] },
  { name: "소원줄을 걷었다", body: READY, open: true, onLine: "none", guest: ["over", false], mine: ["opened", true], now: OVER },
];

describe("보이는 규칙", () => {
  it.each(CASES)("$name", async ({ body, open, marks, onLine, guest, mine, now }) => {
    await hang(body, open);
    if (marks) await set(marks);
    const papers = await line(now);
    expect(papers.length === 0 ? "none" : papers[0]?.folded ? "folded" : "open").toBe(onLine);
    for (const [who, [state, readable]] of [["guest", guest], ["mine", mine]] as const) {
      const sheet = await read(who, now);
      expect([who, sheet.state, sheet.body]).toEqual([who, state, readable ? body : null]);
      expect(sheet.opened).toBe(onLine === "open");
      expect(sheet.over).toBe(now === OVER);
    }
  });

  it.each(CASES)("새지 않는다: $name", async ({ body, open, marks, onLine, guest, now }) => {
    await hang(body, open);
    if (marks) await set(marks);
    const papers = JSON.stringify(await line(now));
    expect(papers).not.toMatch(new RegExp(`${WISH.key}|${WISH.paymentId}|review|report|down`));
    if (onLine !== "open") expect(papers).not.toContain(body);
    const sheet = JSON.stringify(await read("guest", now));
    expect(sheet).not.toMatch(new RegExp(`${WISH.key}|${WISH.paymentId}|receipt|reason`));
    if (!guest[1]) expect(sheet).not.toContain(body);
  });

  it("쓴 사람에게만 까닭과 계약 내용을 준다", async () => {
    await hang(OWN, true);
    expect(await read("mine")).toMatchObject({ mine: true, whom: 2, prayed: 0, reason: null, receipt: { paymentId: "pay-1", paidAt: NOW.toISOString() } });
    await set("review = 'no', review_reason = 3");
    expect((await read("mine")).reason).toBe(3);
    await set("down_by = 'operator', down_reason = 6, body = null");
    expect((await read("mine")).reason).toBe(6);
    await store.refund(WISH.paymentId, minutes(9));
    expect(await read("mine")).toMatchObject({ state: "refunded", reason: 6, receipt: null });
  });

  it("쓴 사람이 메일로 환불받으면 까닭이 없다", async () => {
    await hang(OWN, true);
    await store.refund(WISH.paymentId, minutes(9));
    expect(await read("mine")).toMatchObject({ state: "refunded", reason: null });
  });

  it("환불 기한은 낸 날과 걸린 날 가운데 늦은 날부터 센다", () => {
    const until = (paidAt: string, hungAt: string | null) => refundUntil(new Date(paidAt).toISOString(), hungAt === null ? null : new Date(hungAt).toISOString());
    const same = until("2027-01-20T23:59:30+09:00", "2027-01-20T23:59:50+09:00");
    expect(same).toBe(new Date("2027-01-27T23:59:59+09:00").toISOString());
    expect(same).toBe(refundWindowLastSecond(new Date("2027-01-20T23:59:30+09:00")).toISOString());
    expect(until("2027-01-20T23:59:30+09:00", "2027-01-21T00:00:10+09:00")).toBe(new Date("2027-01-28T23:59:59+09:00").toISOString());
    expect(until("2027-01-20T00:00:00+09:00", null)).toBe(new Date("2027-01-27T23:59:59+09:00").toISOString());
  });

  it("웹훅이 환불 시각만 적었어도 내려간 것으로 본다", async () => {
    await hang(READY, true);
    await db.prepare(`update purchases set refunded_at = ${T}`).run();
    expect([(await read("guest")).state, (await read("mine")).state, await line()]).toEqual(["down", "refunded", []]);
  });

  it("아직 걸리지 않았으면 확인 중이고 남에게는 글을 주지 않는다", async () => {
    await startWish(store);
    expect(await read("guest")).toMatchObject({ state: "checking", body: null });
    expect(await read("mine")).toMatchObject({ state: "checking", receipt: null });
  });

  it("번호나 모르는 열쇠로는 한 장을 열 수 없다", async () => {
    await hang(OWN, false);
    for (const key of [WISH.id, "0".repeat(24), "가"]) {
      expect((await handleReadWish(new Request("https://crossfate.app/"), key, { store })).status).toBe(404);
    }
  });
});

describe("같이 빌기와 신고와 내리기", () => {
  const now = minutes(9);

  it("번호로도 열쇠로도 빌고 줄을 걷은 뒤에는 안 된다", async () => {
    await hang(OWN, false);
    expect(await answer(handlePray(post({ id: WISH.id }), { store, now }))).toEqual([200, { prayed: 1 }]);
    expect(await answer(handlePray(post({ key: WISH.key }), { store, now }))).toEqual([200, { prayed: 2 }]);
    expect((await answer(handlePray(post({ id: "0".repeat(12) }), { store, now })))[0]).toBe(404);
    expect((await answer(handlePray(post({ id: WISH.id }), { store, now: OVER })))[0]).toBe(404);
    expect((await store.findById(WISH.id))?.prayed).toBe(2);
  });

  it("한 장에 너무 자주 빌면 받지 않고 신고는 그 수에 들지 않는다", async () => {
    await hang(READY, true);
    prayGuard.limit.mockResolvedValue({ success: false });
    expect((await handlePray(post({ id: WISH.id }), { store, now })).status).toBe(429);
    expect((await handlePray(post({ key: WISH.key }), { store, now })).status).toBe(429);
    expect((await handleReport(post({ id: WISH.id }), { store, now })).status).toBe(200);
    expect(prayGuard.limit.mock.calls).toEqual([[{ key: `pray:203.0.113.7:${WISH.id}` }], [{ key: `pray:203.0.113.7:${WISH.key}` }]]);
    expect((await store.findById(WISH.id))?.prayed).toBe(0);
  });

  it("줄에서 신고하면 줄에서만, 링크에서 신고하면 링크에서도 가린다", async () => {
    await hang(OWN, true);
    await set(`review = 'ok'`);
    expect(await answer(handleReport(post({ id: WISH.id }), { store, now }))).toEqual([200, { hidden: true }]);
    expect([(await line())[0]?.folded, (await read("guest")).state]).toEqual([true, "readable"]);
    expect(await answer(handleReport(post({ key: WISH.key }), { store, now }))).toEqual([200, { hidden: true }]);
    expect((await read("guest")).state).toBe("hidden");
  });

  it("지어 둔 문장은 신고해도 펴져 있다", async () => {
    await hang(READY, true);
    expect(await answer(handleReport(post({ key: WISH.key }), { store, now }))).toEqual([200, { hidden: false }]);
    expect((await line())[0]).toMatchObject({ folded: false, body: READY });
  });

  it("쿠키가 있는 사람만 내린다", async () => {
    await hang(READY, true);
    const down = (headers: Record<string, string> = {}) => answer(handleTakeDown(post({}, headers), WISH.key, { store, now }));
    expect(await down()).toEqual([403, { code: "not_owner" }]);
    expect(await down({ cookie: `${cookie}x` })).toEqual([403, { code: "not_owner" }]);
    expect(await down({ cookie: `own_${WISH.id}=${cookie.split("=")[1]}` })).toEqual([403, { code: "not_owner" }]);
    expect((await store.findById(WISH.id))?.body).toBe(READY);
    expect(await down({ cookie })).toMatchObject([200, { state: "taken_down", body: null }]);
    expect(await down({ cookie })).toMatchObject([200, { state: "taken_down" }]);
  });

  it("다른 사이트의 요청과 틀린 본문과 너무 잦은 요청은 받지 않는다", async () => {
    await hang(READY, true);
    for (const handle of [handlePray, handleReport]) {
      expect((await handle(post({ id: WISH.id }, { "sec-fetch-site": "cross-site" }), { store, now })).status).toBe(403);
      expect((await handle(post({ id: WISH.id }, { "content-type": "text/plain" }), { store, now })).status).toBe(415);
      for (const body of [null, {}, { id: WISH.key }, { key: WISH.id }, { id: WISH.id, key: WISH.key }]) {
        expect((await handle(post(body), { store, now })).status).toBe(400);
      }
    }
    guard.limit.mockResolvedValue({ success: false });
    expect((await handlePray(post({ id: WISH.id }), { store, now })).status).toBe(429);
    expect((await handleReport(post({ id: WISH.id }), { store, now })).status).toBe(429);
    expect((await store.findById(WISH.id))?.prayed).toBe(0);
    // 내리기는 쓴 사람의 권리라 세지 않는다. 쿠키가 있어야 해서 남이 잦게 부를 수도 없다.
    expect((await handleTakeDown(post({}, { cookie }), WISH.key, { store, now })).status).toBe(200);
  });
});
