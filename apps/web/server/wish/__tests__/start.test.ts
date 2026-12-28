// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sqliteD1, sqliteD1UpTo } from "@/lib/__tests__/sqliteD1";
import type { D1Database } from "@/lib/db/d1";
import { ownsWish } from "@/lib/ownership";
import type { PortonePayment } from "@/lib/payment/verify";

import { createD1PaidWishStore } from "../d1-wish-store";
import { confirmWish, wishCustomData } from "../settle";
import { handleConfirmWish, handleStartWish, type WishApiDeps } from "../start";
import type { PaidWishStore } from "../wish-store";
import { CONFIG, NOW, OWN, READY, WISH, depsOf, fakePortone, minutes, paidPayment, startWish } from "./support";

vi.mock("server-only", () => ({}));
const guard = vi.hoisted(() => ({ limit: vi.fn(async () => ({ success: true })) }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: { BELL_GUARD: guard } }) }));

let db: D1Database;
let store: PaidWishStore;

beforeEach(() => {
  db = sqliteD1();
  store = createD1PaidWishStore(db);
  vi.stubEnv("WISH_SALES", "on");
  vi.stubEnv("OWNER_SECRET", "owner-test");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  guard.limit.mockReset().mockResolvedValue({ success: true });
});

const post = (body: unknown, headers: Record<string, string> = {}, path = "") =>
  new Request(`https://crossfate.app/api/wish${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": "203.0.113.7", ...headers },
    body: JSON.stringify(body),
  });

const FORM = { agreed: true, whom: 2, open: true, text: READY };

async function start(over: Record<string, unknown> = {}, deps: WishApiDeps = {}, headers: Record<string, string> = {}) {
  const response = await handleStartWish(post({ ...FORM, ...over }, headers), { store, now: NOW, config: CONFIG, ...deps });
  return { status: response.status, cookie: response.headers.get("Set-Cookie"), cache: response.headers.get("cache-control"), body: await response.json() };
}
const rows = async () => (await db.prepare("select * from bell_paid_wishes").run<Record<string, unknown>>()).results;

describe("결제 시작", () => {
  it("줄을 만들고 결제창에 넣을 값과 소유 쿠키를 준다", async () => {
    const { status, body, cookie, cache } = await start({ text: `  ${READY}\n` });
    expect([status, cache]).toEqual([200, "no-store"]);
    const [row] = await rows();
    expect(row).toMatchObject({ read_key: body.key, whom: 2, body: READY, open_wanted: 1, hung_at: null, created_at: NOW.toISOString() });
    expect(body.key).toMatch(/^[0-9A-Za-z]{24}$/);
    expect(row?.id).toMatch(/^[0-9A-Za-z]{12}$/);
    expect(body.checkout).toEqual({
      storeId: "store-test",
      channelKey: "channel-test",
      paymentId: row?.payment_id,
      orderName: "소원지 1장 걸기",
      totalAmount: 1000,
      currency: "KRW",
      payMethod: "CARD",
      redirectUrl: `/api/payment/return/ko/bell-wish/${String(row?.id)}`,
      customData: JSON.stringify({ p: "bell-wish", t: row?.id }),
    });
    expect(JSON.stringify(body.checkout)).not.toMatch(new RegExp(`${body.key}|부엌`));
    expect(await ownsWish(String(row?.id), cookie)).toBe(true);
  });

  /** 앞서 시작한 결제를 같은 브라우저에서 다시 시작한다. 포트원은 `answer` 로 답한다. */
  const restart = async (answer: PortonePayment | number, cookie?: string | null) => {
    const first = await start();
    const { paymentId } = first.body.checkout;
    const id = String((await rows())[0]?.id);
    const payment = typeof answer === "number" ? answer : { ...answer, id: paymentId, customData: wishCustomData(id) };
    const { fetchImpl, asked } = fakePortone({ [paymentId]: payment });
    const second = await start({ key: first.body.key, whom: 9, open: false, text: OWN }, { fetchImpl }, cookie === null ? {} : { cookie: cookie ?? first.cookie ?? "" });
    return { first, second, asked };
  };

  it("내지 않은 것을 확인하고 다시 시작하면 같은 줄과 같은 결제 번호를 쓰고 글만 바뀐다", async () => {
    const { first, second, asked } = await restart(404);
    expect(asked).toEqual([first.body.checkout.paymentId]);
    expect(second.body.key).toBe(first.body.key);
    expect(second.body.checkout.paymentId).toBe(first.body.checkout.paymentId);
    expect(second.cookie).not.toBeNull();
    expect(await rows()).toMatchObject([{ whom: 9, open_wanted: 0, body: OWN }]);
  });

  it("앞선 결제창에서 이미 냈으면 글을 바꾸지 않고 그 글로 건다", async () => {
    const { first, second } = await restart(paidPayment());
    expect(second).toMatchObject({ status: 200, cookie: null, body: { key: first.body.key, state: "hung" } });
    expect(await rows()).toMatchObject([{ whom: 2, open_wanted: 1, body: READY }]);
  });

  it("냈는지 모르거나 취소됐으면 글을 바꾸지 않는다", async () => {
    expect((await restart(500)).second).toMatchObject({ status: 200, cookie: null, body: { state: "checking" } });
    expect(await rows()).toMatchObject([{ body: READY }]);
    await db.prepare("delete from bell_paid_wishes").run();
    expect((await restart(paidPayment({ status: "CANCELLED" }))).second).toMatchObject({ status: 200, cookie: null, body: { state: "down" } });
  });

  it("소유 쿠키가 없으면 묻지도 바꾸지도 않고 지금 상태만 준다", async () => {
    const { first, second, asked } = await restart(404, null);
    expect(second).toMatchObject({ status: 200, cookie: null, body: { key: first.body.key, state: "checking" } });
    expect(second.body.checkout).toBeUndefined();
    expect(asked).toEqual([]);
    expect(await rows()).toMatchObject([{ whom: 2, body: READY }]);
  });

  it("모르는 열쇠나 꼴이 틀린 열쇠를 보내면 새 줄을 만든다", async () => {
    const unknown = await start({ key: "0".repeat(24) });
    const broken = await start({ key: 7 });
    expect([unknown.status, broken.status]).toEqual([200, 200]);
    expect(unknown.body.key).not.toBe("0".repeat(24));
    expect(await rows()).toHaveLength(2);
  });

  it("낸 뒤에는 글이 바뀌지 않고 지금 상태만 준다. 소유 쿠키도 주지 않는다", async () => {
    await startWish(store);
    const again = () => start({ key: WISH.key, text: OWN, open: false });
    await store.settle({ id: WISH.id, paymentId: WISH.paymentId, transactionId: null, paidAt: NOW.toISOString(), hang: null });
    expect(await again()).toMatchObject({ status: 200, cookie: null, body: { key: WISH.key, state: "checking" } });
    await confirmWish(WISH, depsOf(store));
    expect(await again()).toMatchObject({ status: 200, cookie: null, body: { key: WISH.key, state: "hung" } });
    expect((await store.findByKey(WISH.key))?.body).toBe(READY);
    await store.takeDown(WISH.id);
    expect(await again()).toMatchObject({ cookie: null, body: { key: WISH.key, state: "down" } });
  });

  it("이름과 전화와 메일이 섞여 와도 저장하지 않는다", async () => {
    await start({ fullName: "홍길동", phoneNumber: "01012345678", email: "me@example.com", zodiac: "쥐띠" });
    expect(JSON.stringify(await rows())).not.toMatch(/홍길동|01012345678|example|쥐띠/);
  });

  it.each([
    [{ agreed: false }, 400, "not_agreed"],
    [{ agreed: "true" }, 400, "not_agreed"],
    [{ whom: 0 }, 400, "invalid_input"],
    [{ whom: 10 }, 400, "invalid_input"],
    [{ whom: "2" }, 400, "invalid_input"],
    [{ open: undefined }, 400, "invalid_input"],
    [{ text: null }, 400, "invalid_input"],
    [{ text: " " }, 400, "empty"],
    [{ text: "가".repeat(41) }, 400, "too_long"],
    [{ text: "010-1234-5678" }, 400, "contact"],
    [{ text: "이제 그만 죽고 싶다" }, 400, "care"],
    [{ text: "엄마 수술이 잘되기를" }, 400, "sick_open"],
    [{ text: OWN }, 409, "own_open_closed"],
  ])("%j 이면 %i %s 이고 아무것도 저장하지 않는다", async (over, status, code) => {
    expect(await start(over)).toMatchObject({ status, body: { code }, cookie: null });
    expect(await rows()).toEqual([]);
  });

  describe("세 문서의 새 판이 모두에게 적용되기 전", () => {
    const LAST = { now: new Date("2027-01-07T23:59:59+09:00") };
    const APPLIED = { now: new Date("2027-01-08T00:00:00+09:00") };

    it.each([[{}], [{ early: "true" }], [{ early: false }], [{ early: 1 }]])("%j 이면 400 이고 줄이 생기지 않는다", async (over) => {
      expect(await start(over, LAST)).toMatchObject({ status: 400, body: { code: "not_agreed" }, cookie: null });
      expect(await rows()).toEqual([]);
    });

    it("먼저 적용하는 데 동의했으면 받는다. 다른 확인까지 대신하지는 않는다", async () => {
      expect(await start({ early: true, agreed: false }, LAST)).toMatchObject({ status: 400, body: { code: "not_agreed" } });
      expect(await rows()).toEqual([]);
      expect((await start({ early: true }, LAST)).status).toBe(200);
      expect((await start({ early: true }, { now: new Date("2026-12-30T00:00:00+09:00") })).status).toBe(200);
      expect(await rows()).toHaveLength(2);
    });

    it("동의 없이는 앞서 쓴 소원지의 글도 바꾸지 못한다", async () => {
      const first = await start({ early: true }, LAST);
      const again = await start({ key: first.body.key, text: OWN, open: false }, LAST, { cookie: first.cookie ?? "" });
      expect(again).toMatchObject({ status: 400, body: { code: "not_agreed" } });
      expect(await rows()).toMatchObject([{ body: READY }]);
    });

    it("적용된 뒤에는 그 동의를 보지 않는다", async () => {
      for (const over of [{}, { early: false }, { early: true }]) expect((await start(over, APPLIED)).status).toBe(200);
    });
  });

  it("고쳐 쓴 글은 비밀값이 켜져 있고 기다리는 글이 서른 장보다 적을 때만 펴서 건다", async () => {
    vi.stubEnv("WISH_OWN_OPEN", "on");
    expect((await start({ text: OWN })).status).toBe(200);
    expect((await start({ text: OWN }, { store: { ...store, countWaiting: async () => 29 } })).status).toBe(200);
    const full = { store: { ...store, countWaiting: async () => 30 } };
    expect(await start({ text: OWN }, full)).toMatchObject({ status: 409, body: { code: "own_open_closed" } });
    expect((await start({ text: OWN, open: false }, full)).status).toBe(200);
    expect((await start({ text: READY }, full)).status).toBe(200);
  });

  it("201번째 줄은 429 다", async () => {
    for (let n = 0; n < 200; n += 1) await startWish(store, { id: `id${n}`, key: `key${n}`, paymentId: `pay${n}` });
    expect(await start()).toMatchObject({ status: 429, body: { code: "busy" } });
    expect((await start({}, { now: minutes(56) })).status).toBe(200);
  });

  it("같은 주소에서 너무 많이 오면 429 다", async () => {
    guard.limit.mockResolvedValue({ success: false });
    expect((await start()).status).toBe(429);
    expect(guard.limit).toHaveBeenCalledWith({ key: "wish_order:203.0.113.7" });
  });

  it("팔지 않는 때는 404 이고 다른 사이트나 JSON 이 아닌 요청은 받지 않는다", async () => {
    expect((await start({}, {}, { "sec-fetch-site": "cross-site" })).status).toBe(403);
    expect((await start({}, {}, { "content-type": "text/plain" })).status).toBe(415);
    expect((await start({}, { config: { mode: "dev" } })).status).toBe(404);
    expect((await start({}, { now: new Date("2027-02-14T23:00:00+09:00") })).status).toBe(404);
    vi.stubEnv("WISH_SALES", "off");
    expect((await start()).status).toBe(404);
    expect(await rows()).toEqual([]);
  });

  it("표가 아직 없으면 503 이다", async () => {
    expect(await start({}, { store: createD1PaidWishStore(sqliteD1UpTo(16)) })).toMatchObject({ status: 503, body: { code: "no_table" } });
  });
});

describe("PC 결제 확인", () => {
  const confirm = async (answer: Parameters<typeof depsOf>[1], key: string = WISH.key, deps: WishApiDeps = {}) => {
    const { fetchImpl } = fakePortone({ [WISH.paymentId]: answer ?? 404 });
    const response = await handleConfirmWish(post({}, {}, `/${key}/confirm`), key, { store, now: NOW, config: CONFIG, fetchImpl, ...deps });
    return [response.status, await response.json()];
  };

  it("판매를 꺼도 돌고 낸 돈이면 건다", async () => {
    vi.stubEnv("WISH_SALES", "off");
    await startWish(store);
    expect(await confirm(404)).toEqual([200, { state: "not_paid" }]);
    expect(await confirm(500)).toEqual([200, { state: "checking" }]);
    expect(await confirm(paidPayment({ currency: "USD" }))).toEqual([200, { state: "checking" }]);
    expect(await confirm(paidPayment())).toEqual([200, { state: "hung" }]);
    expect(await confirm(500)).toEqual([200, { state: "hung" }]);
  });

  it("모르는 열쇠와 번호로는 404 다", async () => {
    await startWish(store);
    for (const key of [WISH.id, "0".repeat(24), "가"]) expect((await confirm(paidPayment(), key))[0]).toBe(404);
  });

  it("결제 설정이 없으면 묻지 않고 확인 중이라고 답한다", async () => {
    await startWish(store);
    expect(await confirm(paidPayment(), WISH.key, { config: { mode: "dev" } })).toEqual([200, { state: "checking" }]);
  });
});
