// @vitest-environment node
/** 실패하는 모든 길에서 로그와 실패 응답에 글과 열쇠가 없는지 본다. */
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import type { PortonePayment } from "@/lib/payment/verify";
import { wishSetCookieValue } from "@/lib/ownership";

import { createMemoryPaidWishStore } from "../memory-wish-store";
import { handleWishReturn } from "../return";
import { handlePray, handleReadLine, handleReadWish, handleReport, handleTakeDown } from "../room";
import { handleConfirmWish, handleStartWish } from "../start";
import type { PaidWishStore } from "../wish-store";
import { CONFIG, NOW, OWN, WISH, fakePortone, paidPayment, startWish } from "./support";

vi.mock("server-only", () => ({}));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => { throw new Error("Worker 밖"); } }));

const logged: string[] = [];
let store: PaidWishStore;

beforeEach(async () => {
  logged.length = 0;
  fail.mockClear();
  for (const level of ["log", "info", "warn", "error", "debug"] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      logged.push(...args.map((arg) => (arg instanceof Error ? `${arg.message} ${arg.stack}` : String(arg))));
    });
  }
  for (const [name, value] of Object.entries({
    WISH_SALES: "on",
    WISH_OWN_OPEN: "on",
    OWNER_SECRET: "owner-test",
    PORTONE_API_SECRET: "a",
    PORTONE_WEBHOOK_SECRET: "w",
    PORTONE_STORE_ID: "s",
    PORTONE_CHANNEL_KEY: "channel-test",
    PORTONE_CHANNEL_TYPE: "TEST",
  })) {
    vi.stubEnv(name, value);
  }
  store = createMemoryPaidWishStore();
  await startWish(store, { body: OWN });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const SECRETS = new RegExp(`${OWN}|${WISH.key}|비밀스러운`);
const post = (body: unknown, cookie = "") =>
  new Request(`https://crossfate.app/api/wish/${WISH.key}`, { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify(body) });

/** 글과 열쇠가 섞인 오류를 던진다. */
const fail = vi.fn(async () => Promise.reject(new TypeError(`${OWN} ${WISH.key}`)));

/** 부르는 함수마다 던지는 저장소다. `only` 를 주면 그 함수만 던진다. */
function broken(only?: keyof PaidWishStore): PaidWishStore {
  return new Proxy(store, { get: (target, name: keyof PaidWishStore) => (only === undefined || only === name ? fail : target[name]) });
}

async function everyCall(use: PaidWishStore, answer: PortonePayment | number) {
  const cookie = (await wishSetCookieValue(WISH.id, NOW))?.split(";")[0] ?? "";
  const deps = { store: use, now: NOW, config: CONFIG, fetchImpl: fakePortone({ [WISH.paymentId]: answer }).fetchImpl };
  const form = { agreed: true, whom: 2, open: true, text: OWN };
  return Promise.all([
    handleStartWish(post(form), deps),
    handleStartWish(post({ ...form, key: WISH.key }, cookie), deps),
    handleStartWish(post({ ...form, text: `${OWN} 010-1234-5678` }), deps),
    handleConfirmWish(post({}), WISH.key, deps),
    handleReadLine(deps),
    handleReadWish(post({}, cookie), WISH.key, deps),
    handleTakeDown(post({}, cookie), WISH.key, deps),
    handlePray(post({ key: WISH.key }), deps),
    handleReport(post({ key: WISH.key }), deps),
    handleWishReturn(new Request(`https://crossfate.app/r?paymentId=${WISH.paymentId}`), WISH.id, deps),
  ]);
}

const METHODS: (keyof PaidWishStore)[] = ["start", "rewrite", "findByKey", "findById", "findByPayment", "settle", "refund", "countWaiting", "line", "pray", "report", "takeDown"];

it("저장소가 모두 실패하면 응답은 500 이나 303 이고 로그에는 오류 이름만 남는다", async () => {
  const responses = await everyCall(broken(), paidPayment());
  expect(responses.map(({ status }) => status)).toEqual([500, 500, 400, 500, 500, 500, 500, 500, 500, 303]);
  for (const response of responses) expect((await response.text()) + String(response.headers.get("Location"))).not.toMatch(SECRETS);
  expect(logged).toHaveLength(9);
  for (const entry of logged) expect(entry).toMatch(/TypeError$/);
  expect(logged.join("\n")).not.toMatch(SECRETS);
});

it.each(METHODS)("%s 만 실패해도 로그에 글과 열쇠가 없다", async (method) => {
  // 환불은 취소된 결제에서만, 글 바꾸기는 내지 않은 결제에서만 부른다.
  const answer = { refund: paidPayment({ status: "CANCELLED" }), rewrite: 404 }[method as string] ?? paidPayment();
  await everyCall(broken(method), answer);
  expect(fail).toHaveBeenCalled();
  expect(logged.some((entry) => entry.endsWith("TypeError"))).toBe(true);
  expect(logged.join("\n")).not.toMatch(SECRETS);
});

it.each<[string, PortonePayment | number]>([
  ["조회 실패", 503],
  ["거절된 카드", paidPayment({ status: "FAILED", failure: { pgCode: "R001", pgMessage: "한도 초과" } })],
  ["금액 다름", paidPayment({ amount: { total: 900, paid: 900, cancelled: 0 } })],
  ["늦게 낸 돈", paidPayment({ paidAt: "2027-02-16T00:00:00+09:00" })],
])("%s 의 로그에도 글과 열쇠가 없다", async (_, answer) => {
  await everyCall(store, answer);
  expect(logged.join("\n")).not.toMatch(SECRETS);
});
