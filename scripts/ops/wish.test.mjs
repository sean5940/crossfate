// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "../../apps/web/lib/__tests__/sqliteD1";
import * as product from "../../apps/web/lib/wish/product";
import { createD1PaidWishStore } from "../../apps/web/server/wish/d1-wish-store";
import { takeWishDownSql } from "./refund-adapters.mjs";
import { WISH_ERASE_AT, WISH_PRODUCT, main, parseWishArgs } from "./wish.mjs";

const NOW = new Date("2027-01-20T03:00:00.000Z");
const DAY = 86_400_000;
const ago = (ms) => new Date(NOW.getTime() - ms);
const ENV = { PORTONE_API_SECRET: "test-secret" };
const OWN = "비밀스러운 내 소원";
const id = (n) => `wishid00000${n}`;

let db;
let store;
let payments;
let notify;
beforeEach(() => {
  db = sqliteD1();
  store = createD1PaidWishStore(db);
  payments = {};
  notify = vi.fn(async () => {});
});

/** wrangler 대신 메모리 SQLite 에 문장을 돌린다. `returning` 이 붙은 문장은 바뀐 줄을 돌려준다. */
const query = async (sql) => (/^\s*select/i.test(sql) ? (await db.prepare(sql).run()).results : [await db.prepare(sql).first()].filter(Boolean));

async function run(command, { now = NOW, listed, env = ENV, d1 = { query } } = {}) {
  const { exitCode, lines } = await main([...command.split(" "), "--local"], env, {
    createWranglerD1: () => d1,
    createPortoneClient: () => ({ getPayment: async (paymentId) => payments[paymentId] ?? { kind: "not_found" } }),
    createPortoneLister: () => ({ listPaidPayments: async () => listed ?? { kind: "ok", payments: Object.values(payments).flatMap((one) => (one.payment ? [one.payment] : [])) } }),
    notify,
    now: () => now,
  });
  return { exitCode, lines, text: lines.join("\n") };
}

async function start(n, { body = OWN, openWanted = true, at = ago(60 * 60_000) } = {}) {
  await store.start({ id: id(n), key: `key-${n}`, paymentId: `pay-${n}`, whom: 2, body, openWanted, now: at, since: ago(0), limit: 200 });
}
async function hang(n, { paidAt = ago(DAY), body = OWN, openWanted = true, review = openWanted ? "wait" : null } = {}) {
  await start(n, { body, openWanted, at: paidAt });
  await store.settle({ id: id(n), paymentId: `pay-${n}`, transactionId: null, paidAt: paidAt.toISOString(), hang: { body, openWanted, review, checkedAt: null, now: paidAt } });
}
const paid = (n, over = {}) => ({
  kind: "found",
  payment: { id: `pay-${n}`, status: "PAID", paidAt: ago(DAY).toISOString(), customData: JSON.stringify({ p: "bell-wish", t: id(n) }), ...over },
});
const section = (lines, n) => lines.slice(lines.findIndex((line) => line.startsWith(`${n}.`)), n === 5 ? undefined : lines.findIndex((line) => line.startsWith(`${n + 1}.`)));

it("상품 이름과 지우는 날이 웹 코드와 같다", () => {
  expect(WISH_PRODUCT).toBe(product.WISH_PRODUCT);
  expect(new Date(WISH_ERASE_AT)).toEqual(product.WISH_ERASE_AT);
});

describe("인자", () => {
  it.each([
    [["list"], "정확히 하나"],
    [["list", "--local", "--remote"], "정확히 하나"],
    [["wat", "--local"], "명령은"],
    [["show", "--local"], "인자 수"],
    [["show", "' or 1=1 --", "--local"], "12자"],
    [["no", id(1), "--local"], "인자 수"],
    [["down", id(1), "9", "--local"], "1~8"],
    [["down", id(1), "toString", "--local"], "1~8"],
    [["open", id(1), "--notify", "--local"], "list 에만"],
    [["list", "--execute", "--local"], "--execute"],
    [["list", "--env", "a;b", "--local"], "--env"],
  ])("%j 는 받지 않는다", (argv, message) => {
    expect(parseWishArgs(argv, ENV)).toMatchObject({ ok: false, message: expect.stringContaining(message) });
  });

  it("list 에만 포트원 비밀이 필요하다", async () => {
    expect((await run("list", { env: {} })).exitCode).toBe(1);
    await hang(1);
    expect((await run(`show ${id(1)}`, { env: {} })).exitCode).toBe(0);
  });
});

describe("list", () => {
  it("돈은 받았는데 안 걸린 것을 세 곳에서 찾고 글은 찍지 않는다", async () => {
    await start(1);
    await store.settle({ id: id(1), paymentId: "pay-1", transactionId: null, paidAt: ago(DAY).toISOString(), hang: null });
    await start(2);
    payments["pay-2"] = paid(2);
    payments["pay-3"] = paid(3);
    await start(4);
    payments["pay-4"] = { kind: "found", payment: { id: "pay-4", status: "FAILED" } };
    payments["pay-5"] = paid(5, { paidAt: ago(60_000).toISOString() });
    payments["pay-6"] = paid(6, { customData: JSON.stringify({ p: "luck-deep", t: "abc" }) });
    const { exitCode, lines } = await run("list");
    expect(exitCode).toBe(0);
    const money = section(lines, 1).join("\n");
    expect(money).toContain("안 걸린 것 3건");
    for (const n of [1, 2, 3]) expect(money).toContain(`${id(n)} / 결제 번호 pay-${n} / 2027-01-19T12:00:00+09:00`);
    expect(money).not.toMatch(new RegExp(`${OWN}|key-|pay-[456]`));
  });

  it("방금 시작한 줄은 묻지 않는다", async () => {
    await start(1, { at: ago(9 * 60_000) });
    payments["pay-1"] = paid(1, { paidAt: ago(60_000).toISOString() });
    expect((await run("list")).text).toContain("안 걸린 것 0건");
  });

  it("내렸는데 환불하지 않은 것과 신고와 기다리는 글과 장수를 보인다", async () => {
    await hang(1);
    await run(`down ${id(1)} 4 --execute`);
    await hang(2, { openWanted: false, body: "접은 글" });
    await store.report({ key: "key-2" }, NOW);
    await hang(3, { body: "기다리는 글" });
    await hang(4, { openWanted: false, body: "아무 일 없는 접은 글" });
    const { lines, text } = await run("list");
    expect(section(lines, 2).join("\n")).toMatch(/환불하지 않은 것 1건\n.*헐뜯는 말\n.*refund\.mjs pay-1/);
    expect(section(lines, 3).join("\n")).toMatch(/신고된 글 1건\n.*링크에서 신고 \/ 접어서 건 글\n\s+접은 글/);
    expect(section(lines, 4).join("\n")).toMatch(/기다리는 글 1건\n.*\n\s+기다리는 글/);
    expect(section(lines, 5)).toEqual(["5. 걸린 소원지 3장"]);
    expect(text).not.toContain("아무 일 없는 접은 글");
  });

  it("150장을 넘으면 줄을 나눌 때라고 적는다", async () => {
    const d1 = { query: async (sql) => (sql.includes("count(*)") ? [{ n: 151 }] : []) };
    expect((await run("list", { d1 })).lines.at(-1)).toBe("5. 걸린 소원지 151장. 줄을 나눠 받게 고칠 때");
  });

  it("줄을 모두 지운 뒤에는 멀쩡한 구매를 안 걸렸다고 하지 않는다", async () => {
    await hang(1);
    await start(2);
    await store.settle({ id: id(2), paymentId: "pay-2", transactionId: null, paidAt: ago(DAY).toISOString(), hang: null });
    await store.eraseAll();
    const { lines } = await run("list", { now: product.WISH_ERASE_AT, listed: { kind: "ok", payments: [] } });
    expect(section(lines, 1)).toHaveLength(2);
    expect(section(lines, 1)[1]).toContain(id(2));
  });

  it("알림에는 건수만 적고 볼 것이 없으면 띄우지 않는다", async () => {
    await run("list --notify");
    expect(notify).not.toHaveBeenCalled();
    await hang(1);
    await run("list");
    expect(notify).not.toHaveBeenCalled();
    await run("list --notify");
    expect(notify.mock.calls).toEqual([["안 걸린 돈 0, 환불 남음 0, 신고 0, 기다리는 글 1"]]);
  });

  it("포트원이나 D1 을 못 읽으면 실패로 끝나고 알림을 띄운다", async () => {
    expect(await run("list --notify", { listed: { kind: "error", message: "HTTP 500" } })).toMatchObject({ exitCode: 3 });
    await start(1);
    payments["pay-1"] = { kind: "error", message: "HTTP 503" };
    expect(await run("list --notify")).toMatchObject({ exitCode: 3 });
    expect(notify).toHaveBeenCalledTimes(2);
    expect(notify.mock.calls[0][0]).toContain("읽지 못했다");
  });
});

describe("글 하나를 다루는 명령", () => {
  const read = async (n) => store.findById(id(n));
  const onLine = async () => (await store.line(200)).map(({ folded }) => folded);

  it("--execute 가 없으면 아무것도 바꾸지 않고 글도 찍지 않는다", async () => {
    await hang(1);
    const before = await read(1);
    for (const command of [`open ${id(1)}`, `no ${id(1)} 1`, `clear ${id(1)}`, `hide ${id(1)}`, `down ${id(1)} 1`]) {
      const { exitCode, text } = await run(command);
      expect([exitCode, text.includes("dry-run"), text.includes(OWN)]).toEqual([0, true, false]);
    }
    expect(await read(1)).toEqual(before);
  });

  it("show 는 글과 상태를 읽는다", async () => {
    await hang(1);
    expect((await run(`show ${id(1)}`)).text).toContain(`글: ${OWN}`);
    expect((await run(`show ${id(9)}`)).exitCode).toBe(2);
  });

  it("open 은 기다리는 글을 펴고 새 신고에도 펴져 있다. 접어서 건 글은 펴지 못한다", async () => {
    await hang(1);
    await store.report({ key: "key-1" }, NOW);
    expect((await run(`open ${id(1)} --execute`)).exitCode).toBe(0);
    expect(await read(1)).toMatchObject({ review: "ok", reportedAt: null, linkReportedAt: null, reportCheckedAt: NOW.toISOString() });
    await store.report({ id: id(1) }, NOW);
    expect(await onLine()).toEqual([false]);
    await hang(2, { openWanted: false });
    expect((await run(`open ${id(2)} --execute`)).exitCode).toBe(2);
    expect((await read(2)).review).toBeNull();
  });

  it("no 인 글은 clear 를 해도 접혀 있다", async () => {
    await hang(1);
    expect((await run(`no ${id(1)} 3 --execute`)).text).toContain("refund.mjs pay-1");
    await store.report({ key: "key-1" }, NOW);
    await run(`clear ${id(1)} --execute`);
    expect(await read(1)).toMatchObject({ review: "no", reviewReason: 3, linkReportedAt: null, reportCheckedAt: NOW.toISOString() });
    expect(await onLine()).toEqual([true]);
  });

  it("hide 는 확인한 글도 가린다", async () => {
    await hang(1, { review: "ok" });
    await run(`clear ${id(1)} --execute`);
    expect(await onLine()).toEqual([false]);
    await run(`hide ${id(1)} --execute`);
    expect(await onLine()).toEqual([true]);
    expect(await read(1)).toMatchObject({ linkReportedAt: NOW.toISOString(), reportCheckedAt: null });
  });

  it("down 뒤에는 글이 비고 7일 안이면 환불 도구 길을 찍는다", async () => {
    await hang(1);
    const { text, exitCode } = await run(`down ${id(1)} 6 --execute`);
    expect(exitCode).toBe(0);
    expect(text).toContain('refund.mjs pay-1 --reason "소원지" --inquiry-at 2027-01-20T12:00:00+09:00 --local');
    expect(await read(1)).toMatchObject({ body: null, downBy: "operator", downReason: 6 });
    expect((await run(`down ${id(1)} 6 --execute`)).exitCode).toBe(2);
  });

  it("8일 지난 결제는 포트원 콘솔 길을 찍는다", async () => {
    await hang(1, { paidAt: ago(8 * DAY) });
    const { text } = await run(`down ${id(1)} 1 --execute`);
    expect(text).toContain("포트원 콘솔에서 결제 번호 pay-1 를 전액 취소한다");
    expect(text).not.toContain("refund.mjs");
  });

  it("환불 도구의 문장은 저장소의 환불과 같은 결과를 낸다", async () => {
    await hang(1);
    await hang(2);
    await query(takeWishDownSql("pay-1"));
    await store.refund("pay-2", NOW);
    const [byTool, byStore] = [await read(1), await read(2)];
    expect([byTool.downBy, byTool.body]).toEqual([byStore.downBy, byStore.body]);
    expect([byTool.downBy, byTool.body]).toEqual(["refund", null]);
    await hang(3);
    await run(`down ${id(3)} 1 --execute`);
    await query(takeWishDownSql("pay-3"));
    expect((await read(3)).downBy).toBe("operator");
  });
});
