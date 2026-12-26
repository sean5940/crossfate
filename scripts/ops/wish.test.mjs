// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "../../apps/web/lib/__tests__/sqliteD1";
import * as product from "../../apps/web/lib/wish/product";
import { READY, WISH, depsOf, startWish } from "../../apps/web/server/wish/__tests__/support";
import { createD1PaidWishStore } from "../../apps/web/server/wish/d1-wish-store";
import { confirmWish } from "../../apps/web/server/wish/settle";
import { sheetOf } from "../../apps/web/server/wish/view";
import { takeWishDownSql } from "./refund-adapters.mjs";
import { WISH_ERASE_AT, WISH_LINE_END, WISH_PRODUCT, main, parseWishArgs, showSql } from "./wish.mjs";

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
  expect(new Date(WISH_LINE_END)).toEqual(product.WISH_LINE_END);
});

describe("인자", () => {
  it.each([
    [["list"], "정확히 하나"],
    [["list", "--local", "--remote"], "정확히 하나"],
    [["wat", "--local"], "명령은"],
    [["show", "--local"], "인자 수"],
    [["show", "' or 1=1 --", "--local"], "12자"],
    [["no", id(1), "--local"], "인자 수"],
    ...["open", "clear", "hide"].map((command) => [[command, "k".repeat(24), "--local"], "show 만"]),
    [["down", "k".repeat(24), "1", "--local"], "show 만"],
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
    expect(notify).not.toHaveBeenCalled();
  });

  it("비밀이 없어 끝나도 알림을 띄운다", async () => {
    expect((await run("list --notify", { env: {} })).exitCode).toBe(1);
    expect(notify.mock.calls).toEqual([[expect.stringContaining("비밀값")]]);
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

  it("구매 행이 없는 결제는 이 서버의 채널에서 온 것만 보이고 채널을 찍는다", async () => {
    payments["pay-1"] = paid(1, { channel: { type: "LIVE" } });
    payments["pay-2"] = paid(2, { channel: { type: "TEST" } });
    payments["pay-3"] = paid(3);
    const lines = async (command) => section((await run(command)).lines, 1).slice(1);
    expect(await lines("list")).toEqual([expect.stringMatching(/pay-1 .*채널 LIVE$/), expect.stringMatching(/pay-3 .*채널 모름$/)]);
    expect(await lines("list --env dev")).toEqual([expect.stringMatching(/pay-2 .*채널 TEST$/), expect.stringMatching(/pay-3 /)]);
    // 우리 줄이 있는 결제는 채널이 달라도 보인다.
    await start(2);
    expect((await lines("list")).join("\n")).toMatch(/pay-2 .*통과하지 못함 \/ 채널 TEST/);
  });

  it("소원줄을 걷은 뒤에 환불이 남았으면 목록이 지워지는 날을 알린다", async () => {
    const warned = async (now) => section((await run("list", { now, listed: { kind: "ok", payments: [] } })).lines, 2).join("\n").includes("2월 28일 새벽에 이 목록이 지워진다");
    expect(await warned(product.WISH_LINE_END)).toBe(false);
    await hang(1);
    await run(`down ${id(1)} 4 --execute`);
    expect([await warned(new Date(product.WISH_LINE_END.getTime() - 1)), await warned(product.WISH_LINE_END)]).toEqual([false, true]);
  });

  it("신고된 글은 확인한 적 없는 것부터 신고된 날과 함께 보인다", async () => {
    await hang(1, { review: "ok" });
    await store.report({ id: id(1) }, ago(3 * DAY));
    await run(`clear ${id(1)} --execute`);
    await store.report({ id: id(1) }, ago(2 * DAY));
    await hang(2, { review: "ok" });
    await store.report({ id: id(2) }, ago(DAY));
    const reported = section((await run("list")).lines, 3).filter((line) => line.includes("신고 /"));
    expect(reported).toEqual([
      `   ${id(2)} / 2027-01-19T12:00:00+09:00 줄에서 신고 / 펴서 건 글`,
      `   ${id(1)} / 2027-01-18T12:00:00+09:00 줄에서 신고 / 펴서 건 글 / 확인한 적 있음`,
    ]);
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
    expect(section(lines, 5)).toEqual(["5. 걸린 소원지 3장", "   안 걸린 줄 0개"]);
    expect(text).not.toContain("아무 일 없는 접은 글");
  });

  it("150장을 넘으면 줄을 나눌 때라고 적는다", async () => {
    const d1 = { query: async (sql) => (sql.includes("count(") ? [{ hung: 151, drafts: 0 }] : []) };
    expect((await run("list", { d1 })).lines).toContain("5. 걸린 소원지 151장. 줄을 나눠 받게 고칠 때");
  });

  it("안 걸린 줄을 세고 200개를 넘으면 알림에도 적는다", async () => {
    const d1 = (drafts) => ({ query: async (sql) => (sql.includes("count(") ? [{ hung: 3, drafts }] : []) });
    expect((await run("list --notify", { d1: d1(200) })).lines.at(-1)).toBe("   안 걸린 줄 200개");
    await run("list --notify", { d1: d1(201) });
    expect(notify.mock.calls).toEqual([["이상 없음, 걸린 것 3장"], ["안 걸린 돈 0, 환불 남음 0, 신고 0, 기다리는 글 0, 안 걸린 줄 201"]]);
    await start(1);
    expect((await run("list")).lines.at(-1)).toBe("   안 걸린 줄 1개");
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

  it("알림에는 건수만 적고 화면에는 글 없이 번호만 찍는다. 볼 것이 없어도 알린다", async () => {
    await run("list --notify");
    await hang(1);
    await hang(2, { review: "ok" });
    await store.report({ id: id(2) }, NOW);
    expect((await run("list")).text).toContain(OWN);
    const { text } = await run("list --notify");
    expect([text.includes(OWN), text.includes(id(1)), text.includes(id(2))]).toEqual([false, true, true]);
    expect(notify.mock.calls).toEqual([["이상 없음, 걸린 것 0장"], ["안 걸린 돈 0, 환불 남음 0, 신고 1, 기다리는 글 1"]]);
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

  it("show 는 링크의 열쇠로도 찾고 열쇠를 읽어 오거나 찍지 않는다", async () => {
    const key = "k".repeat(24);
    await store.start({ id: id(1), key, paymentId: "pay-1", whom: 2, body: OWN, openWanted: true, now: ago(DAY), since: NOW, limit: 200 });
    const { exitCode, text } = await run(`show ${key}`);
    expect([exitCode, text.includes(`번호: ${id(1)}`), text.includes(key)]).toEqual([0, true, false]);
    expect((await query(showSql(key)))[0]).not.toHaveProperty("read_key");
    expect((await run(`show ${"x".repeat(24)}`)).exitCode).toBe(2);
  });

  it("no 를 친 줄에 신고가 남아 있으면 clear 를 이어서 치라고 알린다", async () => {
    await hang(1);
    expect((await run(`no ${id(1)} 3 --execute`)).text).not.toContain("wish.mjs clear");
    await store.report({ key: "key-1" }, NOW);
    expect((await run(`no ${id(1)} 3 --execute`)).text).toContain(`wish.mjs clear ${id(1)} --local --execute`);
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
    expect(text).toContain("취소한 뒤 show 로");
    expect(text).toContain("refund.mjs pay-1");
  });

  it("쓴 사람에게 가렸다고 알리는 때는 늘 링크로도 글을 못 읽는다", async () => {
    const acts = {
      "줄 신고": () => store.report({ id: id(1) }, NOW),
      "링크 신고": () => store.report({ key: WISH.key }, NOW),
      ...Object.fromEntries(["open", "no", "clear", "hide"].map((command) => [command, () => run(`${command} ${id(1)}${command === "no" ? " 1" : ""} --execute`)])),
    };
    const seen = new Set();
    for (const [body, openWanted] of [[READY, true], [READY, false], [OWN, true], [OWN, false]]) {
      for (const first of Object.keys(acts)) for (const second of Object.keys(acts)) for (const third of ["줄 신고", "링크 신고"]) {
        await db.prepare("delete from bell_paid_wishes").run();
        await db.prepare("delete from purchases").run();
        await startWish(store, { body, openWanted });
        await confirmWish(WISH, depsOf(store));
        for (const act of [first, second, third]) {
          await acts[act]();
          const wish = await read(1);
          const [owner, guest] = [true, false].map((mine) => sheetOf(wish, mine, NOW));
          expect([first, second, third, owner.state === "hidden"]).toEqual([first, second, third, guest.state === "hidden"]);
          seen.add(owner.state);
        }
      }
    }
    expect([...seen].sort()).toEqual(["declined", "folded", "hidden", "opened", "waiting"]);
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
