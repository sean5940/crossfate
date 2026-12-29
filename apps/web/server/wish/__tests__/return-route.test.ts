// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/payment/return/[locale]/[productId]/[targetId]/route";
import { ownsWish } from "@/lib/ownership";
import type { PortonePayment } from "@/lib/payment/verify";

import { createMemoryPaidWishStore } from "../memory-wish-store";
import type { PaidWishStore } from "../wish-store";
import { WISH, fakePortone, paidPayment, startWish } from "./support";

const holder = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => { throw new Error("Worker 밖"); } }));
vi.mock("../get-wish-store", () => ({ getPaidWishStore: () => holder.store }));

const logged = vi.spyOn(console, "error").mockImplementation(() => {});
const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
let store: PaidWishStore;

beforeEach(async () => {
  store = createMemoryPaidWishStore();
  holder.store = store;
  await startWish(store);
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-20T03:00:00Z") });
  for (const [name, value] of Object.entries({
    PORTONE_API_SECRET: "a",
    PORTONE_WEBHOOK_SECRET: "w",
    PORTONE_STORE_ID: "s",
    PORTONE_CHANNEL_KEY: "channel-test",
    PORTONE_CHANNEL_TYPE: "TEST",
    OWNER_SECRET: "owner-test",
    GLOBAL_LAUNCH: "on",
    ENABLED_LOCALES: "ko,en",
  })) {
    vi.stubEnv(name, value);
  }
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  logged.mockClear();
  warned.mockClear();
});

async function back({ id = WISH.id, search = `?paymentId=${WISH.paymentId}`, answer = paidPayment() as PortonePayment | number, locale = "ko" } = {}) {
  const portone = fakePortone({ [WISH.paymentId]: answer });
  vi.stubGlobal("fetch", portone.fetchImpl);
  const response = await GET(new Request(`https://crossfate.app/api/payment/return/${locale}/bell-wish/${id}${search}`), {
    params: Promise.resolve({ locale, productId: "bell-wish", targetId: id }),
  });
  return { status: response.status, to: response.headers.get("Location"), cookie: response.headers.get("Set-Cookie"), asked: portone.asked };
}

describe("소원지의 모바일 결제 복귀", () => {
  it("걸리면 소원지로 가고 지우는 날까지 남는 소유 쿠키를 준다", async () => {
    const { status, to, cookie } = await back();
    expect([status, to]).toEqual([303, `/wish/${WISH.key}`]);
    expect(cookie).toMatch(/^wish_own_wishid000001=[\w-]+; Max-Age=\d+; Path=\/; HttpOnly; Secure; SameSite=Lax$/);
    const left = (Date.parse("2027-02-28T00:00:00+09:00") - Date.now()) / 1000;
    expect(cookie).toContain(`Max-Age=${left};`);
    expect(await ownsWish(WISH.id, cookie)).toBe(true);
    expect(await ownsWish("wishid000002", cookie)).toBe(false);
  });

  it("code 가 붙어 와도 먼저 포트원에 묻는다", async () => {
    expect((await back({ search: `?paymentId=${WISH.paymentId}&code=FAILURE` })).to).toBe(`/wish/${WISH.key}`);
  });

  it.each<[string, PortonePayment | number, string, boolean]>([
    ["결제가 없으면", 404, "/bell/wish?pay=stopped", false],
    ["카드가 거절됐으면", paidPayment({ status: "FAILED" }), "/bell/wish?pay=stopped", false],
    ["조회가 실패하면", 503, `/wish/${WISH.key}?pay=checking`, true],
    ["금액이 다르면", paidPayment({ amount: { total: 900, paid: 900, cancelled: 0 } }), "/bell/wish?pay=checking", false],
    ["너무 늦게 냈으면", paidPayment({ paidAt: "2027-02-15T00:30:00+09:00" }), `/wish/${WISH.key}?pay=checking`, true],
  ])("%s 알맞은 화면으로 간다", async (_, answer, to, withCookie) => {
    const answered = await back({ answer });
    expect([answered.status, answered.to, answered.cookie !== null]).toEqual([303, to, withCookie]);
  });

  it.each([
    ["&code=FAILURE_TYPE_PG&pgCode=V801&message=%EC%A7%80%EC%96%B4%EB%82%B8+%EA%B8%80", "FAILURE_TYPE_PG V801"],
    ["&code=PAY_PROCESS_CANCELED", "PAY_PROCESS_CANCELED"],
    ["", "코드 없음"],
    ["&code=%0A%5Bwish%5D+%EA%B0%80%EC%A7%9C&pgCode=" + "9".repeat(41), "코드 없음"],
  ])("결제하지 않고 돌아오면 주소의 코드만 남기고 나머지 글은 버린다(%s)", async (extra, codes) => {
    expect((await back({ search: `?paymentId=${WISH.paymentId}${extra}`, answer: paidPayment({ status: "READY" }) })).to).toBe("/bell/wish?pay=stopped");
    expect(warned.mock.calls).toEqual([["[wish] 결제 안 됨 pay-1: READY"], [`[wish] 결제하지 않고 돌아옴 pay-1: ${codes}`]]);
  });

  it("번호만 맞고 결제 번호가 틀리면 열쇠도 쿠키도 주지 않고 묻지도 않는다", async () => {
    await startWish(store, { id: "wishid000002", key: "readkey00000000000000002", paymentId: "pay-2" });
    for (const input of [{ search: "?paymentId=pay-2" }, { search: "?paymentId=pay-none" }, { search: "" }, { search: "?paymentId=%EA%B0%80" }, { id: "wishid000002" }]) {
      expect(await back(input)).toEqual({ status: 303, to: "/bell/wish?pay=checking", cookie: null, asked: [] });
    }
  });

  it("저장소가 던져도 303 이고 로그에는 결제 번호와 오류 이름만 남는다", async () => {
    holder.store = { ...store, settle: async () => Promise.reject(new TypeError(`${WISH.key} 부엌 불`)) };
    expect(await back()).toMatchObject({ status: 303, to: `/wish/${WISH.key}?pay=checking` });
    holder.store = { ...store, findByPayment: async () => Promise.reject(new TypeError(WISH.key)) };
    expect(await back()).toMatchObject({ status: 303, to: "/bell/wish?pay=checking", cookie: null });
    expect(logged.mock.calls.flat()).toEqual(Array.from({ length: 2 }, () => "[wish] 결제 복귀 처리 실패 pay-1: TypeError"));
  });

  it("한국어가 아닌 주소는 없는 상품이다", async () => {
    expect((await back({ locale: "en" })).status).toBe(404);
  });
});
